import React, { ReactNode } from 'react';

interface FilterPillsProps<T extends string> {
  label: string;
  options: { value: NoInfer<T>; label: ReactNode }[];
  value: T;
  onChange: (value: NoInfer<T>) => void;
}

const FilterPills = <T extends string>({ label, options, value, onChange }: FilterPillsProps<T>) => (
  <div role="group" aria-label={label} className="inline-flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={value === option.value}
        onClick={() => onChange(option.value)}
        className={`press flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
          value === option.value ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

export default FilterPills;
