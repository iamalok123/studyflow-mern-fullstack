import { Model } from "mongoose";
import { vi } from "vitest";

/**
 * Replaces a model's driver collection with an in-memory array, so tests run
 * Mongoose's own casting, projection building and population without a database.
 * It implements only the operators this codebase uses and throws on any other.
 */

type Doc = Record<string, any>;

const get = (doc: any, path: string): any =>
  path.split(".").reduce((value, key) => (value == null ? undefined : value[key]), doc);

// BSON order for the types used here: missing < null < numbers < strings < ObjectId < booleans < dates
const rank = (value: any): number => {
  if (value === undefined) return 0;
  if (value === null) return 1;
  if (typeof value === "number") return 2;
  if (typeof value === "string") return 3;
  if (typeof value === "boolean") return 5;
  if (value instanceof Date) return 6;
  return 4;
};

const compare = (a: any, b: any): number => {
  if (rank(a) !== rank(b)) return rank(a) - rank(b);
  if (a == null) return 0;
  const [x, y] = rank(a) === 4 ? [String(a), String(b)] : [a.valueOf(), b.valueOf()];
  return x < y ? -1 : x > y ? 1 : 0;
};

const evaluate = (expr: any, doc: Doc, vars: Doc = {}): any => {
  if (typeof expr === "string" && expr.startsWith("$$")) return get(vars, expr.slice(2));
  if (typeof expr === "string" && expr.startsWith("$")) return get(doc, expr.slice(1));
  if (expr === null || typeof expr !== "object" || expr instanceof Date) return expr;
  if (Array.isArray(expr)) return expr.map((item) => evaluate(item, doc, vars));

  const [operator, arg] = Object.entries<any>(expr)[0];
  const args = () => evaluate(arg, doc, vars);
  switch (operator) {
    case "$gt": return compare(...(args() as [any, any])) > 0;
    case "$gte": return compare(...(args() as [any, any])) >= 0;
    case "$lte": return compare(...(args() as [any, any])) <= 0;
    case "$eq": return compare(...(args() as [any, any])) === 0;
    case "$ifNull": { const [value, fallback] = args(); return value ?? fallback; }
    case "$cond": { const [test, yes, no] = args(); return test ? yes : no; }
    case "$size": return args().length;
    case "$filter":
      return evaluate(arg.input, doc, vars).filter((item: any) =>
        evaluate(arg.cond, doc, { ...vars, [arg.as]: item })
      );
    case "$dateToString": {
      if (arg.format !== "%Y-%m-%d") throw new Error(`Unsupported date format ${arg.format}`);
      const date = evaluate(arg.date, doc, vars);
      return date == null ? null : date.toISOString().slice(0, 10);
    }
    default: throw new Error(`Unsupported expression ${operator}`);
  }
};

const isOperatorObject = (value: any) =>
  value && Object.getPrototypeOf(value) === Object.prototype && Object.keys(value)[0]?.startsWith("$");

const matches = (doc: Doc, filter: Doc): boolean =>
  Object.entries(filter).every(([path, condition]) => {
    if (path === "$expr") return evaluate(condition, doc);
    if (path === "$or") return condition.some((option: Doc) => matches(doc, option));
    const value = get(doc, path);
    const equals = (other: any) => compare(value ?? null, other ?? null) === 0;
    if (!isOperatorObject(condition)) return equals(condition);
    return Object.entries<any>(condition).every(([operator, operand]) => {
      switch (operator) {
        case "$ne": return !equals(operand);
        case "$in": return operand.some(equals);
        case "$gt": return typeof value === typeof operand && compare(value, operand) > 0;
        case "$regex": return typeof value === "string" && new RegExp(operand).test(value);
        default: throw new Error(`Unsupported query operator ${operator}`);
      }
    });
  });

const sortDocs = (docs: Doc[], sort: Doc = {}): Doc[] =>
  [...docs].sort((a, b) => {
    for (const [path, direction] of Object.entries(sort)) {
      const order = compare(get(a, path) ?? null, get(b, path) ?? null) * direction;
      if (order !== 0) return order;
    }
    return 0;
  });

const aggregate = (docs: Doc[], pipeline: Doc[]): Doc[] =>
  pipeline.reduce((rows: Doc[], stage) => {
    const [operator, spec] = Object.entries<any>(stage)[0];
    switch (operator) {
      case "$match": return rows.filter((row) => matches(row, spec));
      case "$sort": return sortDocs(rows, spec);
      case "$limit": return rows.slice(0, spec);
      case "$count": return rows.length ? [{ [spec]: rows.length }] : [];
      case "$unwind": {
        const path = spec.slice(1);
        return rows.flatMap((row) => (row[path] ?? []).map((item: any) => ({ ...row, [path]: item })));
      }
      case "$addFields":
        return rows.map((row) => ({ ...row, ...evaluateFields(spec, row) }));
      case "$project":
        return rows.map((row) => ({ _id: row._id, ...evaluateFields(spec, row) }));
      case "$facet":
        return [Object.fromEntries(Object.entries<any>(spec).map(([key, sub]) => [key, aggregate(rows, sub)]))];
      case "$group": {
        const groups = new Map<string, Doc>();
        for (const row of rows) {
          const id = evaluate(spec._id, row) ?? null;
          const group = groups.get(String(id)) ?? { _id: id };
          for (const [key, accumulator] of Object.entries<any>(spec)) {
            if (key !== "_id") group[key] = (group[key] ?? 0) + (evaluate(accumulator.$sum, row) ?? 0);
          }
          groups.set(String(id), group);
        }
        return [...groups.values()];
      }
      default: throw new Error(`Unsupported stage ${operator}`);
    }
  }, docs);

const evaluateFields = (spec: Doc, row: Doc): Doc => {
  const fields: Doc = {};
  for (const [key, expr] of Object.entries(spec)) {
    const value = expr === 1 ? row[key] : evaluate(expr, row);
    if (value !== undefined) fields[key] = value;
  }
  return fields;
};

const project = (doc: Doc, projection: Doc = {}): Doc => {
  const entries = Object.entries(projection);
  const included = entries.filter(([, value]) => value === 1).map(([key]) => key);
  const result: Doc = included.length
    ? Object.fromEntries(["_id", ...included].filter((key) => key in doc).map((key) => [key, doc[key]]))
    : { ...doc };
  for (const [key, value] of entries) {
    if (value === 0) delete result[key];
    if (value?.$slice) result[key] = (doc[key] ?? []).slice(value.$slice);
  }
  return result;
};

export const fakeCollection = (model: Model<any>, docs: Doc[] = []) => {
  const collection = model.collection as any;
  const find = (filter: Doc, options: Doc = {}) =>
    sortDocs(docs.filter((doc) => matches(doc, filter)), options.sort)
      .slice(0, options.limit || undefined)
      .map((doc) => project(doc, options.projection));

  return {
    aggregate: vi.spyOn(collection, "aggregate").mockImplementation(((pipeline: Doc[]) => ({
      toArray: async () => aggregate(docs, pipeline),
    })) as any),
    find: vi.spyOn(collection, "find").mockImplementation(((filter: Doc, options: Doc) => ({
      toArray: async () => find(filter, options),
    })) as any),
    findOne: vi.spyOn(collection, "findOne").mockImplementation((async (filter: Doc, options: Doc) =>
      find(filter, options)[0] ?? null) as any),
    countDocuments: vi.spyOn(collection, "countDocuments").mockImplementation((async (filter: Doc) =>
      find(filter).length) as any),
    updateOne: vi.spyOn(collection, "updateOne").mockResolvedValue({ matchedCount: 1 } as any),
    insertOne: vi.spyOn(collection, "insertOne").mockResolvedValue({ acknowledged: true } as any),
  };
};
