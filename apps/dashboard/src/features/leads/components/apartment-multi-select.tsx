'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useInView } from 'react-intersection-observer';
import { useDebounce } from 'use-debounce';
import { ChevronsUpDown, Check, X } from 'lucide-react';
import { cn } from '@workspace/ui/lib/utils';
import { Button } from '@workspace/ui/components/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@workspace/ui/components/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@workspace/ui/components/command';
import { ScrollArea } from '@workspace/ui/components/scroll-area';
import { Badge } from '@workspace/ui/components/badge';
import { useInfiniteApartmentsQuery } from '@/hooks/api/query/use-apartments';
import { formatEuros } from '@/utils/format-money';
import type { Apartment } from '@/features/apartments/schemas';
import type { Status } from '@workspace/ui/constants/status';

type ApartmentListItem =
  Pick<Apartment, 'id' | 'ref' | 'typology' | 'price'> & {
    program?: Apartment['program'] | null;
  };

const PAGE_SIZE = 20;
const DEBOUNCE_DELAY = 300;

interface ApartmentMultiSelectProps {
  value?: Apartment[];
  onChange?: (apartments: Apartment[]) => void;
  selectedIds?: number[];
  onChangeIds?: (ids: number[]) => void;
  typologies?: string[] | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  status?: string | null;
  statusFilter?: Status[];
  placeholder?: string;
  className?: string;
}

export function ApartmentMultiSelect({
  value = [],
  onChange,
  selectedIds,
  onChangeIds,
  typologies,
  minPrice,
  maxPrice,
  status,
  statusFilter,
  placeholder = 'Sélectionnez des appartements...',
  className,
}: ApartmentMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [debouncedSearch] = useDebounce(searchValue, DEBOUNCE_DELAY);
  const scrollRef = useRef<HTMLDivElement>(null);

  const {
    apartments,
    setSearch,
    fetchNextPage,
    hasNextPage,
    isFetching,
  } = useInfiniteApartmentsQuery({ pageSize: PAGE_SIZE, typologies, minPrice, maxPrice, status });

  const [inViewRef, inView] = useInView({
    threshold: 0,
    root: scrollRef.current,
    rootMargin: '100px',
  });

  // Update search when debounced value changes
  useEffect(() => {
    setSearch(debouncedSearch || null);
  }, [debouncedSearch, setSearch]);

  // Infinite scroll effect
  useEffect(() => {
    if (open && inView && !isFetching && hasNextPage) {
      fetchNextPage();
    }
  }, [open, inView, isFetching, hasNextPage, fetchNextPage]);

  const selectedIdList = useMemo(() => {
    return selectedIds ?? value.map((apt) => apt.id).filter((id): id is number => id != null);
  }, [selectedIds, value]);

  const filteredApartments = useMemo(() => {
    if (!statusFilter || statusFilter.length === 0) return apartments;
    return apartments.filter((apartment) => statusFilter.includes(apartment.status));
  }, [apartments, statusFilter]);

  const selectedIdSet = useMemo(() => new Set(selectedIdList), [selectedIdList]);

  const handleSelect = useCallback(
    (apartment: Apartment) => {
      if (!apartment.id) return;
      const isSelected = selectedIdSet.has(apartment.id);
      if (onChangeIds) {
        const nextIds = isSelected
          ? selectedIdList.filter((id) => id !== apartment.id)
          : [...selectedIdList, apartment.id];
        onChangeIds(nextIds);
        return;
      }
      if (onChange) {
        if (isSelected) {
          onChange(value.filter((apt) => apt.id !== apartment.id));
        } else {
          onChange([...value, apartment]);
        }
      }
    },
    [onChange, onChangeIds, selectedIdList, selectedIdSet, value],
  );

  const handleRemove = useCallback(
    (apartmentId: number | null) => {
      if (apartmentId == null) return;
      if (onChangeIds) {
        onChangeIds(selectedIdList.filter((id) => id !== apartmentId));
        return;
      }
      if (onChange) {
        onChange(value.filter((apt) => apt.id !== apartmentId));
      }
    },
    [onChange, onChangeIds, selectedIdList, value],
  );

  const selectedApartments: ApartmentListItem[] = useMemo(() => {
    const toListItem = (
      apartment: Apartment | undefined,
      fallbackId?: number
    ): ApartmentListItem => ({
      id: apartment?.id ?? fallbackId ?? null,
      ref: apartment?.ref ?? (fallbackId != null ? `#${fallbackId}` : ''),
      typology: apartment?.typology ?? '',
      price: apartment?.price ?? undefined,
      program: apartment?.program ?? null,
    });

    if (selectedIds) {
      const byId = new Map(apartments.map((apt) => [apt.id, apt]));
      return selectedIdList.map((id) => toListItem(byId.get(id), id));
    }

    return value.map((apartment) => toListItem(apartment));
  }, [apartments, selectedIdList, selectedIds, value]);

  const formatApartmentLabel = useCallback((apartment: ApartmentListItem) => {
    const programName = apartment.program?.name?.trim();
    return programName ? `${apartment.ref} - ${programName}` : apartment.ref;
  }, []);

  const displayText = useMemo(() => {
    if (selectedIdList.length === 0) return placeholder;
    return `${selectedIdList.length} appartement${selectedIdList.length > 1 ? 's' : ''} sélectionné${selectedIdList.length > 1 ? 's' : ''}`;
  }, [selectedIdList.length, placeholder]);

  return (
    <div className={cn('space-y-2', className)}>
      <Popover open={open} onOpenChange={setOpen} modal>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between bg-dark-bg border-dark-border text-white hover:bg-dark-bg/80"
          >
            <span className="truncate">{displayText}</span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0 w-full" align="start">
          <Command shouldFilter={false} className="bg-dark-card">
            <CommandInput
              value={searchValue}
              placeholder="Rechercher un appartement (ref, typologie)..."
              onValueChange={setSearchValue}
              className="text-white"
            />
            <ScrollArea className="h-60" ref={scrollRef}>
              <CommandList>
                <CommandEmpty>
                  {isFetching
                    ? 'Recherche en cours...'
                    : 'Aucun appartement trouvé.'}
                </CommandEmpty>
                <CommandGroup>
                  {filteredApartments.map((apartment) => {
                    const isSelected = apartment.id != null && selectedIdSet.has(apartment.id);
                    return (
                      <CommandItem
                        key={apartment.id}
                        value={String(apartment.id)}
                        onSelect={() => handleSelect(apartment)}
                        className="cursor-pointer text-white hover:bg-dark-bg"
                      >
                        <Check
                          className={cn(
                            'mr-2 h-4 w-4',
                            isSelected ? 'opacity-100' : 'opacity-0',
                          )}
                        />
                        <div className="flex flex-col flex-1">
                          <span className="font-medium">
                            {formatApartmentLabel(apartment)}
                          </span>
                          {(apartment.typology || apartment.price != null) && (
                            <span className="text-xs text-dark-text-secondary">
                              {apartment.typology && <span>{apartment.typology}</span>}
                              {apartment.typology && apartment.price != null && ' • '}
                              {apartment.price != null &&
                                formatEuros(apartment.price)}
                            </span>
                          )}
                        </div>
                      </CommandItem>
                    );
                  })}
                  {hasNextPage && (
                    <div ref={inViewRef} className="h-1" />
                  )}
                </CommandGroup>
              </CommandList>
            </ScrollArea>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Selected apartments badges */}
      {selectedApartments.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedApartments.map((apartment) => (
            <Badge
              key={apartment.id}
              variant="secondary"
              className="bg-dark-bg border-dark-border text-white hover:bg-dark-bg/80"
            >
              {formatApartmentLabel(apartment)}
              {apartment.typology && ` (${apartment.typology})`}
              <button
                type="button"
                aria-label="Retirer"
                onClick={() => handleRemove(apartment.id)}
                className="ml-2 rounded-full hover:bg-dark-card"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleRemove(apartment.id);
                  }
                }}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

