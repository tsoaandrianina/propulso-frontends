import { FaArrowLeft, FaEdit, FaPrint } from 'react-icons/fa';
import { FaShareNodes } from 'react-icons/fa6';
import type { Apartment } from '../schemas';

interface UnitDetailHeaderProps {
  apartment: Apartment;
  onEditClick: () => void;
}

export function UnitDetailHeader({
  apartment,
  onEditClick,
}: UnitDetailHeaderProps) {
  return (
    <header className="bg-dark-card border-b border-dark-border p-0 px-8 py-4 sticky top-0 z-40">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button className="text-dark-text-secondary hover:text-white transition-colors">
            <FaArrowLeft />
          </button>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-bold">Unité {apartment.ref}</h1>
              <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-medium">
                Disponible
              </span>
            </div>
            <p className="text-sm text-dark-text-secondary">
              {apartment.program.name} · {apartment.floor.name} · Sud-Ouest
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center bg-dark-bg hover:bg-dark-border text-dark-text-primary px-4 py-2 rounded-lg transition-all">
            <FaShareNodes className="mr-2 inline" />
            Partager
          </button>
          <button className="flex items-center bg-dark-bg hover:bg-dark-border text-dark-text-primary px-4 py-2 rounded-lg transition-all">
            <FaPrint className="mr-2 inline" />
            Imprimer
          </button>
          <button
            onClick={onEditClick}
            className="flex items-center bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-lg transition-all shadow-lg"
          >
            <FaEdit className="mr-2 inline" />
            Modifier l&apos;Unité
          </button>
        </div>
      </div>
    </header>
  );
}
