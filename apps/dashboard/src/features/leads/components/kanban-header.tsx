import { FaSearch } from 'react-icons/fa';
import { FaPlus, FaSliders, FaGrip, FaList } from 'react-icons/fa6';
import { useKanbanStore } from '../stores/kanban-store';
import { useUiPreferencesStore } from '@/stores/ui-preferences-store';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@workspace/ui/components/popover';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@workspace/ui/components/tooltip';
import { Checkbox } from '@workspace/ui/components/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select';

export function KanbanHeader() {
  const {
    filters,
    setFilters,
    setCreateLeadDrawerOpen,
    setCreateLeadPipelineStage,
  } = useKanbanStore();
  const viewMode = useUiPreferencesStore((state) => state.leadsViewMode);
  const setViewMode = useUiPreferencesStore((state) => state.setLeadsViewMode);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({ searchQuery: e.target.value });
  };

  const hasActiveFilters = Boolean(
    filters.myLeadsOnly || filters.urgentOnly || filters.source,
  );
  const sourceValue = filters.source ?? 'all';

  return (
    <header className="bg-dark-card border-b border-dark-border px-8 py-4 sticky top-0 z-40">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Prospects</h1>
          <p className="text-sm text-dark-text-secondary">
            Pipeline Commercial · {viewMode === 'kanban' ? 'Vue Kanban' : 'Vue Liste'}
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher un prospect..."
              value={filters.searchQuery}
              onChange={handleSearchChange}
              className="bg-dark-bg border border-dark-border rounded-lg px-4 py-2 pl-10 w-80 focus:outline-none focus:border-blue-500 text-sm text-white"
            />
            <FaSearch className="absolute left-3 top-3 text-dark-text-secondary" />
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <button className="bg-dark-bg hover:bg-dark-border border border-dark-border text-dark-text-primary px-4 py-2 rounded-lg transition-all">
                <FaSliders className="mr-2 inline" />
                Filtres
                {hasActiveFilters && (
                  <span className="ml-2 rounded-full bg-blue-500/20 px-2 py-0.5 text-xs text-blue-300">
                    Actifs
                  </span>
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80">
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wide text-dark-text-secondary">
                    Options
                  </p>
                  <label className="flex items-center gap-2 text-sm text-dark-text-primary">
                    <Checkbox
                      checked={filters.myLeadsOnly}
                      onCheckedChange={(checked) =>
                        setFilters({ myLeadsOnly: Boolean(checked) })
                      }
                    />
                    Mes prospects
                  </label>
                  <label className="flex items-center gap-2 text-sm text-dark-text-primary">
                    <Checkbox
                      checked={filters.urgentOnly}
                      onCheckedChange={(checked) =>
                        setFilters({ urgentOnly: Boolean(checked) })
                      }
                    />
                    Tâches urgentes
                  </label>
                </div>
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wide text-dark-text-secondary">
                    Source
                  </p>
                  <Select
                    value={sourceValue}
                    onValueChange={(value) =>
                      setFilters({ source: value === 'all' ? null : value })
                    }
                  >
                    <SelectTrigger className="bg-dark-bg border-dark-border text-dark-text-primary">
                      <SelectValue placeholder="Toutes sources" />
                    </SelectTrigger>
                    <SelectContent className="bg-dark-bg border-dark-border">
                      <SelectItem value="all">Toutes sources</SelectItem>
                      <SelectItem value="Site web">Site web</SelectItem>
                      <SelectItem value="Visite">Visite</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </PopoverContent>
          </Popover>
          <div className="flex items-center bg-dark-bg border border-dark-border rounded-lg overflow-hidden">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setViewMode('kanban')}
                  className={`px-4 py-2 transition-all ${
                    viewMode === 'kanban'
                      ? 'bg-blue-600 text-white'
                      : 'bg-transparent text-dark-text-secondary hover:text-white'
                  }`}
                >
                  <FaGrip />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Vue Kanban</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-4 py-2 transition-all ${
                    viewMode === 'list'
                      ? 'bg-blue-600 text-white'
                      : 'bg-transparent text-dark-text-secondary hover:text-white'
                  }`}
                >
                  <FaList />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Vue Liste</TooltipContent>
            </Tooltip>
          </div>
          <button
            type="button"
            onClick={() => {
              setCreateLeadPipelineStage('Nouveaux prospects');
              setCreateLeadDrawerOpen(true);
            }}
            className="flex items-center cursor-pointer bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg transition-all shadow-lg"
          >
            <FaPlus className="mr-2 inline" />
            Prospect
          </button>
        </div>
      </div>
    </header>
  );
}
