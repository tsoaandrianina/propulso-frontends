import { Cross2Icon } from '@radix-ui/react-icons';
import { type Table } from '@tanstack/react-table';
import { Button } from '@workspace/ui/components/button';
// import { Input } from '@workspace/ui/components/input';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@workspace/ui/components/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@workspace/ui/components/popover';
import { ScrollArea } from '@workspace/ui/components/scroll-area';
import { cn } from '@workspace/ui/lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import { DataTableViewOptions } from './data-table-view-options';
import { useDebounce } from 'use-debounce';
import { useEffect, useRef, useState } from 'react';
import { useInfiniteProgramsQuery } from '@/hooks/api/query/use-programs';
import { useInView } from 'react-intersection-observer';
import { Input } from '@workspace/ui/components/input';

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
  search: string | null;
  setSearch: (val: string | null) => void;
  programId?: number;
  setProgramId: (val: number | undefined) => void;
}

export function DataTableToolbar<TData>({
  table,
  search,
  setSearch,
  programId,
  setProgramId,
}: DataTableToolbarProps<TData>) {
  const [inputValue, setInputValue] = useState(search ?? '');
  const [debouncedSearch] = useDebounce(inputValue, 300, { leading: false });

  // Program combobox state
  const [openProgram, setOpenProgram] = useState(false);
  const [programSearchValue, setProgramSearchValue] = useState('');
  const [debouncedProgramSearch] = useDebounce(programSearchValue, 300);
  const programScrollRef = useRef<HTMLDivElement>(null);

  const {
    programs,
    setSearch: setProgramSearch,
    fetchNextPage,
    hasNextPage,
    isFetching: isFetchingPrograms,
  } = useInfiniteProgramsQuery({ pageSize: 10 });

  const [programInViewRef, programInView] = useInView({
    threshold: 0,
    root: programScrollRef.current,
    rootMargin: '100px',
  });

  // Sync debounced text search
  useEffect(() => {
    setSearch(debouncedSearch === '' ? null : debouncedSearch);
  }, [debouncedSearch, setSearch]);

  useEffect(() => {
    setInputValue(search ?? '');
  }, [search]);

  // Sync program search
  useEffect(() => {
    setProgramSearch(debouncedProgramSearch || undefined);
  }, [debouncedProgramSearch, setProgramSearch]);

  // Infinite scroll for programs
  useEffect(() => {
    if (openProgram && programInView && !isFetchingPrograms && hasNextPage) {
      fetchNextPage();
    }
  }, [openProgram, programInView, isFetchingPrograms, hasNextPage, fetchNextPage]);

  const selectedProgram = programs.find((p) => p.id === programId);

  const isFiltered =
    (search !== null && search.trim() !== '') || programId !== undefined;

  const handleReset = () => {
    setInputValue('');
    setSearch(null);
    setProgramId(undefined);
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-1 flex-col-reverse items-start gap-y-2 sm:flex-row sm:items-center sm:space-x-2">
        {/* Programme combobox */}
        <Popover open={openProgram} onOpenChange={setOpenProgram} modal>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={openProgram}
              className="h-8 w-[200px] justify-between"
            >
              <span className="truncate">
                {selectedProgram ? selectedProgram.name : 'Filtrer par programme'}
              </span>
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="p-0 w-[260px]">
            <Command shouldFilter={false}>
              <CommandInput
                value={programSearchValue}
                placeholder="Rechercher un programme..."
                onValueChange={setProgramSearchValue}
              />
              <ScrollArea className="h-64" ref={programScrollRef}>
                <CommandList>
                  <CommandEmpty>
                    {isFetchingPrograms
                      ? 'Recherche en cours...'
                      : 'Aucun programme trouvé.'}
                  </CommandEmpty>
                  <CommandGroup>
                    {/* Option "Tous les programmes" */}
                    <CommandItem
                      value="all"
                      onSelect={() => {
                        setProgramId(undefined);
                        setOpenProgram(false);
                      }}
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4',
                          programId === undefined ? 'opacity-100' : 'opacity-0',
                        )}
                      />
                      Tous les programmes
                    </CommandItem>

                    {programs.map((program) => (
                      <CommandItem
                        key={program.id}
                        value={String(program.id)}
                        onSelect={() => {
                          if (program.id) {
                            setProgramId(program.id);
                            setOpenProgram(false);
                          }
                        }}
                      >
                        <Check
                          className={cn(
                            'mr-2 h-4 w-4',
                            programId === program.id ? 'opacity-100' : 'opacity-0',
                          )}
                        />
                        {program.name}
                      </CommandItem>
                    ))}
                    {hasNextPage && (
                      <div ref={programInViewRef} className="h-1" />
                    )}
                  </CommandGroup>
                </CommandList>
              </ScrollArea>
            </Command>
          </PopoverContent>
        </Popover>
        <Input
          placeholder="Filtrer des appartements..."
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          className="h-8 w-[150px] lg:w-[250px]"
        />
        {/* Reset button */}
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
