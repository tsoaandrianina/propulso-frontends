'use client';

import { Header } from '@/components/layout/header';
import { Cross2Icon } from '@radix-ui/react-icons';
import { Button } from '@workspace/ui/components/button';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select';
import { STATUS_LABELS, type Status } from '@workspace/ui/constants/status';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@workspace/ui/components/tooltip';
import { cn } from '@workspace/ui/lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FaExclamationTriangle, FaFilter, FaSearch } from 'react-icons/fa';
import { useDebounce } from 'use-debounce';
import { useInView } from 'react-intersection-observer';
import { useInfiniteProgramsQuery } from '@/hooks/api/query/use-programs';
import { ApartmentsPrimaryButtons } from './apartments-primary-buttons';

interface ApartmentsHeaderProps {
  search: string | null;
  setSearch: (val: string | null) => void;
  programId?: number;
  setProgramId: (val: number | undefined) => void;
  status?: Status | null;
  setStatus: (val: Status | null) => void;
}

export function ApartmentsHeader({
  search,
  setSearch,
  programId,
  setProgramId,
  status,
  setStatus,
}: ApartmentsHeaderProps) {
  const [searchValue, setSearchValue] = useState(search ?? '');
  const [debouncedSearch] = useDebounce(searchValue, 300, { leading: false });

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

  useEffect(() => {
    setSearch(debouncedSearch === '' ? null : debouncedSearch);
  }, [debouncedSearch, setSearch]);

  useEffect(() => {
    setSearchValue(search ?? '');
  }, [search]);

  useEffect(() => {
    setProgramSearch(debouncedProgramSearch || undefined);
  }, [debouncedProgramSearch, setProgramSearch]);

  useEffect(() => {
    if (openProgram && programInView && !isFetchingPrograms && hasNextPage) {
      fetchNextPage();
    }
  }, [openProgram, programInView, isFetchingPrograms, hasNextPage, fetchNextPage]);

  const selectedProgram = programs.find((p) => p.id === programId);
  const isFiltered =
    (search !== null && search.trim() !== '') ||
    programId !== undefined ||
    status != null;
  const statusOptions = Object.entries(STATUS_LABELS) as [Status, string][];

  const handleReset = () => {
    setSearchValue('');
    setSearch(null);
    setProgramId(undefined);
    setStatus(null);
    setProgramSearchValue('');
  };

  return (
    <Header className="bg-dark-card border-b border-dark-border px-8 py-4 h-auto sticky top-0 z-50">
      <div className="flex items-center justify-between w-full gap-6">
        <div>
          <h1 className="text-2xl font-bold">Liste des appartements</h1>
          <p className="text-sm text-dark-text-secondary">
            Gérer vos appartements ici.
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher des appartements..."
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              className="bg-dark-bg border border-dark-border rounded-lg px-4 py-2 pl-10 w-80 focus:outline-none focus:border-blue-500 text-dark-text-primary"
            />
            <FaSearch className="inline absolute left-3 top-1/2 -translate-y-1/2 text-dark-text-secondary" />
          </div>
          <div className="flex items-center space-x-2 bg-dark-bg border border-dark-border rounded-lg px-4 py-2">
            <FaFilter className="inline text-blue-400" />
            <Popover open={openProgram} onOpenChange={setOpenProgram} modal>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  role="combobox"
                  aria-expanded={openProgram}
                  className="h-auto w-56 min-w-0 justify-between px-0 py-0 text-sm text-dark-text-primary hover:bg-transparent"
                >
                  <span className="truncate">
                    {selectedProgram
                      ? selectedProgram.name
                      : 'Filtrer par programme'}
                  </span>
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0 w-64" align="start">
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
                              programId === undefined
                                ? 'opacity-100'
                                : 'opacity-0',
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
                                programId === program.id
                                  ? 'opacity-100'
                                  : 'opacity-0',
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
          </div>
          <div className="flex items-center space-x-2 bg-dark-bg border border-dark-border rounded-lg px-4 py-2">
            <FaExclamationTriangle className="inline text-orange-400" />
            <Select
              value={status ?? 'all'}
              onValueChange={(value) =>
                setStatus(value === 'all' ? null : (value as Status))
              }
            >
              <SelectTrigger className="h-auto! w-36 min-w-0 border-none bg-dark-card! px-0 py-0 text-sm text-dark-text-primary shadow-none hover:bg-transparent focus:ring-0">
                <SelectValue placeholder="Tous statuts" className="truncate" />
              </SelectTrigger>
              <SelectContent className="bg-dark-bg border-dark-border">
                <SelectItem value="all">Tous statuts</SelectItem>
                {statusOptions.map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {isFiltered && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  onClick={handleReset}
                  className="h-10 w-10 p-0"
                  aria-label="Restaurer"
                >
                  <Cross2Icon className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Restaurer</TooltipContent>
            </Tooltip>
          )}
          <ApartmentsPrimaryButtons />
        </div>
      </div>
    </Header>
  );
}
