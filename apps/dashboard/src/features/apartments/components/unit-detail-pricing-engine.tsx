import { FaBox, FaPlus, FaSquareParking, FaSun } from 'react-icons/fa6';
import { formatEuros, formatEurosPerSqm } from '@/utils/format-money';
import type { Apartment } from '../schemas';
import { getOrientationLabel } from '../constants/orientation';

interface PricingEngineSectionProps {
  apartment: Apartment;
}

export function PricingEngineSection({ apartment }: PricingEngineSectionProps) {
  const basePrice = apartment.price || 385000;
  const parkingPrice = 15000;
  const storagePrice = 8000;
  const totalPrice = basePrice + parkingPrice + storagePrice;

  return (
    <section className="col-span-3 space-y-6">
      <div className="bg-dark-card rounded-xl border border-dark-border p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-lg">Détails de l&apos;Unité</h3>
          <span className="bg-purple-500/20 text-purple-400 px-3 py-1.5 rounded-full text-sm font-bold">
            {apartment.typology}
          </span>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex items-center justify-between text-sm">
            <span className="text-dark-text-secondary">Orientation</span>
            <div className="flex items-center space-x-2">
              <FaSun className="text-orange-400" />
              <span className="font-medium">
                {getOrientationLabel(apartment.orientation)}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-dark-text-secondary">Étage</span>
            <span className="font-medium">{apartment.floor.name}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-dark-text-secondary">Bâtiment</span>
            <span className="font-medium">{apartment.program.name}</span>
          </div>
        </div>

        <div className="border-t border-dark-border pt-6">
          <h4 className="text-sm font-semibold mb-4 text-dark-text-secondary uppercase tracking-wider">
            Répartition des Surfaces
          </h4>
          <div className="space-y-3">
            <div className="bg-dark-bg rounded-lg p-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-dark-text-secondary">
                  Surface Habitable
                </span>
                <span className="font-bold text-lg">{apartment.livingArea} m²</span>
              </div>
              <div className="text-xs text-dark-text-secondary">
                Typologie {apartment.typology}, séjour, cuisine
              </div>
            </div>

            <div className="bg-dark-bg rounded-lg p-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-dark-text-secondary">
                  Espace Extérieur
                </span>
                <span className="font-bold text-lg text-green-400">
                  {apartment.outdoorArea || 0} m²
                </span>
              </div>
              <div className="text-xs text-dark-text-secondary">
                {apartment.outdoorArea ? 'Terrasse privée' : 'Aucun espace extérieur'}
              </div>
            </div>

            <div className="bg-linear-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-lg p-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium">Surface Pondérée</span>
                <span className="font-bold text-xl text-blue-400">
                  {Math.round((apartment.livingArea + (apartment.outdoorArea || 0) * 0.5) * 1.1)} m²
                </span>
              </div>
              <div className="text-xs text-dark-text-secondary">
                Pour calcul du prix
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-dark-card rounded-xl border border-dark-border p-6">
        <h3 className="font-semibold text-lg mb-6">Calculateur de Prix</h3>

        <div className="space-y-4">
          <div className="bg-dark-bg rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-dark-text-secondary">Prix de Base</span>
              <span className="text-2xl font-bold">
                {formatEuros(basePrice)}
              </span>
            </div>
            <div className="text-xs text-dark-text-secondary">
              {formatEurosPerSqm(Math.round(basePrice / apartment.livingArea))}
              pondéré
            </div>
          </div>

          <div className="border-t border-dark-border pt-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-dark-text-secondary uppercase tracking-wider">
                Options
              </h4>
              <button className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors">
                <FaPlus className="mr-1 inline" />
                Ajouter
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between bg-dark-bg rounded-lg p-3 text-sm">
                <div className="flex items-center space-x-2 flex-1">
                  <FaSquareParking className="text-blue-400" />
                  <select className="bg-transparent border-none focus:outline-none text-sm flex-1">
                    <option>Sélectionner un parking...</option>
                    <option>Parking P-12 - Sous-sol</option>
                    <option>Parking P-24 - Rez-de-chaussée</option>
                    <option>Parking P-35 - Sous-sol</option>
                  </select>
                </div>
                <span className="font-medium text-green-400">
                  +{formatEuros(parkingPrice)}
                </span>
              </div>

              <div className="flex items-center justify-between bg-dark-bg rounded-lg p-3 text-sm">
                <div className="flex items-center space-x-2 flex-1">
                  <FaBox className="text-purple-400" />
                  <select className="bg-transparent border-none focus:outline-none text-sm flex-1">
                    <option>Sélectionner un cellier...</option>
                    <option>Cellier S-08 - 5m²</option>
                    <option>Cellier S-15 - 8m²</option>
                    <option>Cellier S-22 - 6m²</option>
                  </select>
                </div>
                <span className="font-medium text-green-400">
                  +{formatEuros(storagePrice)}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-dark-border pt-4">
            <div className="bg-linear-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-center">
              <div className="text-sm text-blue-100 mb-2">Prix Total</div>
              <div className="text-4xl font-bold mb-1">
                {formatEuros(totalPrice)}
              </div>
              <div className="text-sm text-blue-200">
                Parking & cellier inclus
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

