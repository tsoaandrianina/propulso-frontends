import {
  FaCalendar,
  FaClock,
  FaEnvelope,
  FaFileSignature,
  FaInfoCircle,
  FaLightbulb,
  FaSearch,
} from 'react-icons/fa';
import type { Apartment } from '../schemas';
import { ActivityHistorySection } from './unit-detail-activity-history';

interface TransactionHubSectionProps {
  apartment: Apartment;
  onGenerateContract: () => void;
}

export function TransactionHubSection({
  onGenerateContract,
}: TransactionHubSectionProps) {
  return (
    <section className="col-span-3 space-y-6">
      <div className="bg-dark-card rounded-xl border border-dark-border p-6">
        <h3 className="font-semibold text-lg mb-6">Centre de Transaction</h3>

        <div className="space-y-4">
          <div className="bg-linear-to-br from-green-500/20 to-green-600/20 border border-green-500/30 rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="bg-green-500 w-3 h-3 rounded-full animate-pulse"></div>
              <span className="font-semibold">Statut : Disponible</span>
            </div>
            <div className="text-xs text-dark-text-secondary">
              Prêt pour réservation immédiate
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-dark-text-secondary mb-2 block">
              Associer à un Lead
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher par nom ou ID..."
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-3 pl-10 focus:outline-none focus:border-blue-500 text-sm"
              />
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-text-secondary" />
            </div>
            <div className="mt-2 text-xs text-dark-text-secondary">
              <FaInfoCircle className="mr-1 inline" />
              Associer cette unité à un client
            </div>
          </div>

          <div className="border-t border-dark-border pt-4 space-y-3">
            <button
              onClick={onGenerateContract}
              className="w-full bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-4 rounded-lg font-semibold text-sm transition-all shadow-lg"
            >
              <FaFileSignature className="mr-2 inline" />
              Générer Contrat de Réservation
            </button>

            <button className="w-full bg-transparent border-2 border-blue-500 hover:bg-blue-500/10 text-blue-400 py-4 rounded-lg font-semibold text-sm transition-all">
              <FaClock className="mr-2 inline" />
              Créer Option / Bloquer l&apos;Unité
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button className="bg-dark-bg hover:bg-dark-border border border-dark-border text-dark-text-primary py-3 rounded-lg text-sm transition-all">
                <FaEnvelope className="mr-2 inline" />
                Envoyer au Client
              </button>
              <button className="bg-dark-bg hover:bg-dark-border border border-dark-border text-dark-text-primary py-3 rounded-lg text-sm transition-all">
                <FaCalendar className="mr-2 inline" />
                Planifier Visite
              </button>
            </div>
          </div>
        </div>
      </div>

      <ActivityHistorySection />

      <div className="bg-linear-to-br from-blue-600/10 to-purple-600/10 border border-blue-500/20 rounded-xl p-6">
        <div className="flex items-start space-x-3 mb-4">
          <div className="bg-blue-500 p-2 rounded-lg">
            <FaLightbulb className="text-white" />
          </div>
          <div>
            <h4 className="font-semibold mb-1">Suggestion IA</h4>
            <p className="text-sm text-dark-text-secondary">
              Cette unité correspond aux critères de 3 leads actifs. Pensez à les
              contacter.
            </p>
          </div>
        </div>
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium transition-all">
          Voir les Leads Correspondants
        </button>
      </div>
    </section>
  );
}

