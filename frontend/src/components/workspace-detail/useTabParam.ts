import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

/** Keeps the open tab in the URL (?tab=), so refresh, back and shared links land on it. The first name is the default. */
export const useTabParam = (names: readonly string[]) => {
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab')?.toLowerCase();
  const activeTab = names.find((name) => name === requested) ?? names[0];
  // A new object drops the other tab's parameters, such as ?page=.
  const setActiveTab = useCallback(
    (name: string) => {
      if (name !== activeTab) setParams({ tab: name });
    },
    [activeTab, setParams]
  );
  return { activeTab, setActiveTab, params };
};
