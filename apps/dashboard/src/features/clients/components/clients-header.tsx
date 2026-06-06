'use client';

import { FaSearch } from 'react-icons/fa';
import { FaFileImport, FaPlus } from 'react-icons/fa6';

interface ClientsHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  onImportClick: () => void;
}

export function ClientsHeader({
  search,
  onSearchChange,
  onImportClick,
}: ClientsHeaderProps) {
  return (
    <header className="bg-dark-card border-b border-dark-border px-8 py-4 sticky top-0 z-40">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Clients</h1>
          <p className="text-sm text-dark-text-secondary">
            Liste des clients associés aux leads
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher un client..."
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              className="bg-dark-bg border border-dark-border rounded-lg px-4 py-2 pl-10 w-80 focus:outline-none focus:border-blue-500 text-sm text-white"
            />
            <FaSearch className="absolute left-3 top-3 text-dark-text-secondary" />
          </div>
          <button
            type="button"
            className="flex items-center cursor-pointer bg-dark-bg hover:bg-dark-border border border-dark-border text-dark-text-primary px-4 py-2 rounded-lg transition-all"
            onClick={onImportClick}
          >
            <FaFileImport className="mr-2 inline" />
            Import
          </button>
          <button
            type="button"
            className="flex items-center cursor-pointer bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg transition-all shadow-lg"
          >
            <FaPlus className="mr-2 inline" />
            Client
          </button>
        </div>
      </div>
    </header>
  );
}
