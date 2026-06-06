import {
  FaCheckCircle,
  FaDownload,
  FaExclamationTriangle,
  FaFilter,
  FaSearch,
  FaUniversity,
  FaUpload,
} from 'react-icons/fa';
import { FaGavel } from 'react-icons/fa6';

export function DocumentsHeader() {
  return (
    <header className="bg-dark-card border-b border-dark-border px-8 py-4 sticky top-0 z-40">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Documents & Contrats</h1>
          <p className="text-sm text-dark-text-secondary">
            Cockpit Juridique · Suivi de la Signature à l&apos;Acte Notarié
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher fichiers, clients..."
              className="bg-dark-bg border border-dark-border rounded-lg px-4 py-2 pl-10 w-80 focus:outline-none focus:border-blue-500 text-sm"
            />
            <FaSearch className="absolute left-3 top-3 text-dark-text-secondary" />
          </div>
          <button className="bg-dark-bg hover:bg-dark-border border border-dark-border text-dark-text-primary px-4 py-2 rounded-lg transition-all">
            <FaFilter className="mr-2 inline" />
            Filtres
          </button>
          <button className="bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-lg transition-all shadow-lg">
            <FaUpload className="mr-2 inline" />
            Importer Document
          </button>
        </div>
      </div>
      <div className="flex items-center space-x-3 mt-4">
        <button className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <FaExclamationTriangle className="mr-2 inline" />
          Documents Manquants
        </button>
        <button className="bg-dark-bg hover:bg-dark-border border border-dark-border text-dark-text-primary px-4 py-2 rounded-lg text-sm transition-all">
          <FaUniversity className="mr-2 text-orange-400 inline" />
          Prêt en Attente
        </button>
        <button className="bg-dark-bg hover:bg-dark-border border border-dark-border text-dark-text-primary px-4 py-2 rounded-lg text-sm transition-all">
          <FaGavel className="mr-2 text-yellow-400 inline" />
          Retard Notaire
        </button>
        <button className="bg-dark-bg hover:bg-dark-border border border-dark-border text-dark-text-primary px-4 py-2 rounded-lg text-sm transition-all">
          <FaCheckCircle className="mr-2 text-green-400 inline" />
          Terminé
        </button>
        <div className="flex-1"></div>
        <button className="text-dark-text-secondary hover:text-white transition-colors text-sm">
          <FaDownload className="mr-2 inline" />
          Exporter Rapport
        </button>
      </div>
    </header>
  );
}
