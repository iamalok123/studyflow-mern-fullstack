import React, { ReactNode } from 'react';
import { ArrowUpDown, Search } from 'lucide-react';

interface ListToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  placeholder: string;
  sort: string;
  onSortChange: (value: string) => void;
  sortOptions: { value: string; label: string }[];
  children?: ReactNode;
}

/** Search, sort and optional filters above a list of cards. */
const ListToolbar: React.FC<ListToolbarProps> = ({ query, onQueryChange, placeholder, sort, onSortChange, sortOptions, children }) => (
  <div className='mb-6 flex flex-col gap-3 lg:flex-row lg:items-center'>
    <div className='flex flex-1 gap-3'>
      <div className='relative min-w-0 flex-1 lg:max-w-md'>
        <Search className='pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500' aria-hidden='true' />
        <input
          type='search'
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className='app-input h-11 rounded-full bg-white pl-11 pr-4 placeholder:text-slate-500'
        />
      </div>
      <label className='relative shrink-0'>
        <span className='sr-only'>Sort by</span>
        <ArrowUpDown className='pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500' aria-hidden='true' />
        <select
          value={sort}
          onChange={(event) => onSortChange(event.target.value)}
          className='app-input h-11 max-w-36 cursor-pointer rounded-full bg-white pl-10 pr-3 font-semibold sm:max-w-none'
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>
    </div>
    {children}
  </div>
);

export default ListToolbar;
