import { useMemo, useState } from 'react';
import type { ProgramsQueryFilters } from '@/features/programs/services';

export interface SelectOption {
  value: string;
  label: string;
}

export interface ProgramFiltersState {
  search: string;
  setSearch: (value: string) => void;
  selectedCity: string | null;
  setSelectedCity: (value: string | null) => void;
  selectedYearRange: string;
  setSelectedYearRange: (value: string) => void;
  selectedStatus: string;
  setSelectedStatus: (value: string) => void;
  yearOptions: SelectOption[];
  statusOptions: SelectOption[];
  filters: ProgramsQueryFilters;
}

export function useProgramFilters(): ProgramFiltersState {
  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedYearRange, setSelectedYearRange] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const currentYear = new Date().getFullYear();
  const yearOptions = useMemo<SelectOption[]>(
    () => [
      { value: 'all', label: 'Année de livraison' },
      { value: 'before_range', label: `${currentYear - 3}-` },
      { value: `${currentYear - 2}`, label: `${currentYear - 2}` },
      { value: `${currentYear - 1}`, label: `${currentYear - 1}` },
      { value: `${currentYear}`, label: `${currentYear}` },
      { value: `${currentYear + 1}`, label: `${currentYear + 1}` },
      { value: `${currentYear + 2}`, label: `${currentYear + 2}` },
      { value: 'after_range', label: `${currentYear + 3}+` },
    ],
    [currentYear],
  );
  const statusOptions = useMemo<SelectOption[]>(
    () => [
      { value: 'all', label: 'Tous Statuts' },
      { value: 'healthy', label: 'Sain' },
      { value: 'warning', label: 'À Risque' },
      { value: 'critical', label: 'Critique' },
    ],
    [],
  );

  const filters = useMemo<ProgramsQueryFilters>(() => {
    const trimmedSearch = search.trim();
    const trimmedCity = selectedCity?.trim();
    const statusValue = selectedStatus !== 'all' ? selectedStatus : undefined;
    const nextFilters: ProgramsQueryFilters = {
      name: trimmedSearch ? trimmedSearch : undefined,
      city: trimmedCity ? trimmedCity : undefined,
      status: statusValue,
    };

    if (selectedYearRange === 'before_range') {
      nextFilters.yearLte = currentYear - 3;
    } else if (selectedYearRange === 'after_range') {
      nextFilters.yearGte = currentYear + 3;
    } else if (selectedYearRange !== 'all') {
      const parsedYear = Number(selectedYearRange);
      if (!Number.isNaN(parsedYear)) {
        nextFilters.year = parsedYear;
      }
    }

    return nextFilters;
  }, [currentYear, search, selectedCity, selectedStatus, selectedYearRange]);

  return {
    search,
    setSearch,
    selectedCity,
    setSelectedCity,
    selectedYearRange,
    setSelectedYearRange,
    selectedStatus,
    setSelectedStatus,
    yearOptions,
    statusOptions,
    filters,
  };
}
