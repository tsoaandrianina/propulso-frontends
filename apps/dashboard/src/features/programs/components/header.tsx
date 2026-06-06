'use client';

import { Header } from '@/components/layout/header';
import { EUROPEAN_COUNTRIES } from '@/constants';
import { Button } from '@workspace/ui/components/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@workspace/ui/components/tooltip';
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
} from '@workspace/ui/components/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@workspace/ui/components/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select';
import { ChevronDown, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FaExclamationTriangle, FaSearch } from 'react-icons/fa';
import { FaCalendar, FaFilter, FaGrip, FaList, FaPlus } from 'react-icons/fa6';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useDebounce } from 'use-debounce';
import { ProgramsActionDialog } from './programs-action-dialog';
import type { SelectOption } from '../hooks/use-program-filters';
import { useFinancialStatus } from '../hooks/use-financial-status';

type ViewMode = 'grid' | 'list';

interface ProgramHeaderProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  search: string;
  onSearchChange: (value: string) => void;
  selectedCity: string | null;
  onCityChange: (value: string | null) => void;
  selectedYearRange: string;
  onYearRangeChange: (value: string) => void;
  selectedStatus: string;
  onStatusChange: (value: string) => void;
  yearOptions: SelectOption[];
  statusOptions: SelectOption[];
  showDeleted: boolean;
  onToggleDeleted: () => void;
}

const ProgramHeader = ({
  viewMode,
  onViewModeChange,
  search,
  onSearchChange,
  selectedCity,
  onCityChange,
  selectedYearRange,
  onYearRangeChange,
  selectedStatus,
  onStatusChange,
  yearOptions,
  statusOptions,
  showDeleted,
  onToggleDeleted,
}: ProgramHeaderProps) => {
  const { showFinancialStatus, toggleFinancialStatus, canToggleFinancialStatus } = useFinancialStatus();
  const [openProgramDialog, setOpenProgramDialog] = useState(false);
  const [openCityFilter, setOpenCityFilter] = useState(false);
  const [cityFilterSearch, setCityFilterSearch] = useState('');
  const [searchValue, setSearchValue] = useState(search);
  const [debouncedSearch] = useDebounce(searchValue, 300, { leading: false });
  const allCities = useMemo(
    () => Array.from(new Set(Object.values(EUROPEAN_COUNTRIES).flat())),
    [],
  );
  const filteredCities = allCities.filter((city) =>
    city.toLowerCase().includes(cityFilterSearch.toLowerCase()),
  );

  useEffect(() => {
    onSearchChange(debouncedSearch);
  }, [debouncedSearch, onSearchChange]);

  useEffect(() => {
    setSearchValue(search);
  }, [search]);

  return (
    <Header className="bg-dark-card border-b border-dark-border px-8 py-4 h-auto sticky top-0 z-50">
      <div className="flex items-center justify-between w-full">
        <div>
          <h1 className="text-2xl font-bold">Programmes</h1>
          <p className="text-sm text-dark-text-secondary">
            Gérez vos projets de développement immobilier
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher des programmes..."
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              className="bg-dark-bg border border-dark-border rounded-lg px-4 py-2 pl-10 w-64 focus:outline-none focus:border-blue-500 text-dark-text-primary"
            />
            <FaSearch className="inline absolute left-3 top-1/2 -translate-y-1/2 text-dark-text-secondary" />
          </div>
          <div className="flex items-center space-x-2 bg-dark-bg border border-dark-border rounded-lg px-4 py-2">
            <FaFilter className="inline text-blue-400" />
            <Popover open={openCityFilter} onOpenChange={setOpenCityFilter}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  role="combobox"
                  aria-expanded={openCityFilter}
                  className="h-auto w-40 min-w-0 justify-between px-0 py-0 text-sm text-dark-text-primary hover:bg-transparent"
                >
                  <span className="truncate">{selectedCity || 'Toutes villes'}</span>
                  <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0 w-48" align="start">
                <Command shouldFilter={false}>
                  <CommandInput
                    placeholder="Rechercher une ville..."
                    value={cityFilterSearch}
                    onValueChange={setCityFilterSearch}
                  />
                  <CommandList>
                    <CommandItem
                      value="__all__"
                      onSelect={() => {
                        onCityChange(null);
                        setOpenCityFilter(false);
                        setCityFilterSearch('');
                      }}
                    >
                      Toutes villes
                    </CommandItem>
                    {filteredCities.map((city) => (
                      <CommandItem
                        key={city}
                        value={city}
                        onSelect={() => {
                          onCityChange(city);
                          setOpenCityFilter(false);
                          setCityFilterSearch('');
                        }}
                      >
                        {city}
                      </CommandItem>
                    ))}
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
          <div className="flex items-center space-x-2 bg-dark-bg border border-dark-border rounded-lg px-4 py-2">
            <FaCalendar className="inline text-purple-400" />
            <Select value={selectedYearRange} onValueChange={onYearRangeChange}>
              <SelectTrigger className="h-auto! w-28 min-w-0 border-none bg-dark-card! px-0 py-0 text-sm text-dark-text-primary shadow-none hover:bg-transparent focus:ring-0">
                <SelectValue placeholder="Now" className="truncate" />
              </SelectTrigger>
              <SelectContent className="bg-dark-bg border-dark-border">
                {yearOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center space-x-2 bg-dark-bg border border-dark-border rounded-lg px-4 py-2">
            <FaExclamationTriangle className="inline text-orange-400" />
            <Select value={selectedStatus} onValueChange={onStatusChange}>
              <SelectTrigger className="h-auto! w-28 min-w-0 border-none bg-dark-card! px-0 py-0 text-sm text-dark-text-primary shadow-none hover:bg-transparent focus:ring-0">
                <SelectValue placeholder="Tous Statuts" className="truncate" />
              </SelectTrigger>
              <SelectContent className="bg-dark-bg border-dark-border">
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center bg-dark-bg border border-dark-border rounded-lg overflow-hidden">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  id="view-grid-btn"
                  onClick={() => onViewModeChange('grid')}
                  className={`px-4 py-2 transition-all ${viewMode === 'grid'
                    ? 'bg-blue-600 text-white'
                    : 'bg-transparent text-dark-text-secondary hover:text-white'
                    }`}
                  aria-label="Afficher en grille"
                >
                  <FaGrip className="inline text-sm" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Afficher en grille</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  id="view-list-btn"
                  onClick={() => onViewModeChange('list')}
                  className={`px-4 py-2 transition-all ${viewMode === 'list'
                    ? 'bg-blue-600 text-white'
                    : 'bg-transparent text-dark-text-secondary hover:text-white'
                    }`}
                  aria-label="Afficher en liste"
                >
                  <FaList className="inline text-sm" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Afficher en liste</TooltipContent>
            </Tooltip>
          </div>
          {canToggleFinancialStatus && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={toggleFinancialStatus}
                  className="flex items-center justify-center bg-dark-bg border border-dark-border rounded-lg w-10 h-10 text-dark-text-secondary hover:text-white transition-colors"
                  aria-label={
                    showFinancialStatus
                      ? "Masquer le chiffre d'affaires et les marges"
                      : "Afficher le chiffre d'affaires et les marges"
                  }
                >
                  {showFinancialStatus ? (
                    <FaEye className="text-sm" />
                  ) : (
                    <FaEyeSlash className="text-sm" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                {showFinancialStatus
                  ? "Masquer le chiffre d'affaires et les marges"
                  : "Afficher le chiffre d'affaires et les marges"}
              </TooltipContent>
            </Tooltip>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onToggleDeleted}
                className={`flex items-center justify-center border rounded-lg w-10 h-10 transition-colors ${
                  showDeleted
                    ? 'bg-red-600 border-red-600 text-white'
                    : 'bg-dark-bg border-dark-border text-dark-text-secondary hover:text-white'
                }`}
                aria-label={showDeleted ? 'Voir les programmes actifs' : 'Voir les programmes supprimés'}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {showDeleted ? 'Programmes actifs' : 'Programmes supprimés'}
            </TooltipContent>
          </Tooltip>
          <button
            className="flex items-center no-wrap gap-2 bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-lg transition-all shadow-lg"
            onClick={() => setOpenProgramDialog(true)}
          >
            <FaPlus className="inline" />
            <span className="whitespace-nowrap">Programme</span>
          </button>
        </div>
      </div>
      <ProgramsActionDialog
        open={openProgramDialog}
        onOpenChange={setOpenProgramDialog}
      />
    </Header>
  );
};

export default ProgramHeader;
