import { Cross2Icon } from '@radix-ui/react-icons';
import { type Table } from '@tanstack/react-table';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { DataTableViewOptions } from './data-table-view-options';
import { useDebounce } from 'use-debounce';
import { useEffect, useMemo, useState } from 'react';

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
  search: string | undefined;
  setSearch: (val: string | undefined) => void;
}

export function DataTableToolbar<TData>({
  table,
  search,
  setSearch,
}: DataTableToolbarProps<TData>) {
  const [inputValue, setInputValue] = useState(search ?? '');
  const [debouncedSearch] = useDebounce(inputValue, 300, {
    leading: false,
  });

  // Update the actual search when debounced value changes
  useEffect(() => {
    setSearch(debouncedSearch === '' ? undefined : debouncedSearch);
  }, [debouncedSearch, setSearch]);

  useEffect(() => {
    setInputValue(search ?? '');
  }, [search]);

  const isFiltered = useMemo(() => {
    return Boolean(search?.trim());
  }, [search]);

  const handleReset = () => {
    setInputValue('');
    setSearch(undefined);
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-1 flex-col-reverse items-start gap-y-2 sm:flex-row sm:items-center sm:space-x-2">
        <Input
          placeholder="Rechercher par prénom ou nom..."
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          className="h-8 w-[150px] lg:w-[250px]"
        />
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={handleReset}
            className="h-8 px-2 lg:px-3"
          >
            Restaurer
            <Cross2Icon className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
      <DataTableViewOptions table={table} />
    </div>
  );
}
