import { mutate } from '../../lib/resource';

/** Take an item out of a cached list at once, and put it back where it was if the request fails. */
export const optimisticRemove = async <T extends { _id: string }>(key: string, item: T, request: () => Promise<unknown>) => {
  let index = 0;
  mutate<T[]>(key, (list) => {
    index = Math.max(0, list.findIndex((entry) => entry._id === item._id));
    return list.filter((entry) => entry._id !== item._id);
  });
  try {
    await request();
  } catch (error) {
    mutate<T[]>(key, (list) =>
      list.some((entry) => entry._id === item._id) ? list : [...list.slice(0, index), item, ...list.slice(index)]
    );
    throw error;
  }
};
