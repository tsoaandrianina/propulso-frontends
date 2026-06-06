'use client';

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from '@workspace/ui/components/dialog';
import {
  FaCheckCircle,
  FaChevronDown,
  FaEye,
  FaFileContract,
  FaFileSignature,
  FaGavel,
  FaHandshake,
  FaInfoCircle,
  FaPrint,
  FaSave,
  FaSignature,
  FaTimes,
} from 'react-icons/fa';
import { useEffect } from 'react';
import { formatEuros } from '@/utils/format-money';
import type { Apartment } from '../schemas';
import { PaymentStep } from './unit-detail-payment-step';
import { FaFilePdf } from 'react-icons/fa6';

interface UnitDetailEditDialogProps {
  apartment: Apartment;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UnitDetailEditDialog({
  apartment,
  open,
  onOpenChange,
}: UnitDetailEditDialogProps) {
  const basePrice = apartment.price || 385000;
  const parkingPrice = 15000;
  const storagePrice = 8000;
  const totalPrice = basePrice + parkingPrice + storagePrice;

  useEffect(() => {
    if (open) {
      const updateOverlay = () => {
        const overlay = document.querySelector('[data-slot="dialog-overlay"]');
        if (overlay) {
          (overlay as HTMLElement).style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
          (overlay as HTMLElement).style.backdropFilter = 'blur(4px)';
        }
      };
      
      // Try immediately
      updateOverlay();
      
      // Also try after a short delay in case overlay is created asynchronously
      const timeout = setTimeout(updateOverlay, 10);
      
      return () => clearTimeout(timeout);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-dark-card rounded-2xl border border-dark-border w-full max-w-6xl! max-h-[90vh] overflow-hidden shadow-2xl p-0 gap-0! [&>button]:hidden">
        <div className="bg-linear-to-r from-blue-600 to-purple-600 px-8 py-6 flex items-center justify-between">
          <div>
            <DialogTitle className="text-2xl font-bold text-white mb-1">
              Nouveau Contrat de Réservation
            </DialogTitle>
            <p className="text-blue-100 text-sm">
              Unité {apartment.ref} • {apartment.program.name} • {apartment.floor.name}
            </p>
          </div>
          <DialogClose className="text-white hover:bg-white/20 w-10 h-10 rounded-lg transition-all flex items-center justify-center">
            <FaTimes className="text-xl" />
          </DialogClose>
        </div>

        <div className="grid grid-cols-2 divide-x divide-dark-border max-h-[calc(90vh-120px)] overflow-y-auto no-scrollbar">
          <div className="p-8 space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <FaHandshake className="text-blue-400 mr-2" />
                Résumé de la Transaction
              </h3>
            </div>

            <div className="bg-dark-bg border border-dark-border rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-dark-text-secondary uppercase tracking-wider">
                  Acheteur
                </span>
                <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded text-xs font-medium flex items-center">
                  <FaCheckCircle className="mr-1" />
                  KYC Validé
                </span>
              </div>
              <div className="flex items-center space-x-4">
                <img
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg"
                  className="w-14 h-14 rounded-full border-2 border-blue-500"
                  alt="Acheteur"
                />
                <div>
                  <div className="font-semibold text-lg">Martin Dubois</div>
                  <div className="text-sm text-dark-text-secondary">
                    martin.dubois@email.com
                  </div>
                  <div className="text-xs text-dark-text-secondary mt-1">
                    +33 6 12 34 56 78
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-dark-bg border border-dark-border rounded-xl p-5">
              <h4 className="text-sm font-semibold text-dark-text-secondary uppercase tracking-wider mb-4">
                Détail Financier
              </h4>

              <div className="space-y-3">
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm text-dark-text-secondary">
                    Prix de Base Unité
                  </span>
                  <span className="font-semibold">
                    {formatEuros(basePrice)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm text-dark-text-secondary">
                    Parking P-12 (Sous-sol)
                  </span>
                  <span className="font-semibold text-green-400">
                    +{formatEuros(parkingPrice)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm text-dark-text-secondary">
                    Cellier S-08 (5m²)
                  </span>
                  <span className="font-semibold text-green-400">
                    +{formatEuros(storagePrice)}
                  </span>
                </div>

                <div className="border-t border-dark-border pt-3 mt-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Valeur Totale du Contrat</span>
                    <span className="text-2xl font-bold bg-linear-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                      {formatEuros(totalPrice)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-dark-bg border border-dark-border rounded-xl p-5">
              <h4 className="text-sm font-semibold text-dark-text-secondary uppercase tracking-wider mb-4">
                Échéancier de Paiement
              </h4>

              <div className="space-y-4">
                <PaymentStep
                  color="bg-blue-500"
                  title="Dépôt"
                  amount="20 400 €"
                  description="5% • À la signature"
                />
                <PaymentStep
                  color="bg-purple-500"
                  title="Fondations"
                  amount="122 400 €"
                  description="30% • Est. T3 2024"
                />
                <PaymentStep
                  color="bg-purple-500"
                  title="Travaux de Structure"
                  amount="122 400 €"
                  description="30% • Est. T1 2025"
                />
                <PaymentStep
                  color="bg-green-500"
                  title="Livraison"
                  amount="142 800 €"
                  description="35% • Est. T3 2025"
                  isLast
                />
              </div>
            </div>
          </div>

          <div className="p-8 space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <FaGavel className="text-purple-400 mr-2" />
                Détails Juridiques & Actions
              </h3>
            </div>

            <div>
              <label className="text-sm font-medium text-dark-text-secondary mb-2 block">
                Conditions Particulières
              </label>
              <textarea
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 text-sm resize-none"
                rows={4}
                placeholder="Ajouter des clauses personnalisées ou conditions particulières...&#10;Exemple : Bon cuisine de 5 000 € inclus"
              ></textarea>
              <div className="text-xs text-dark-text-secondary mt-2">
                <FaInfoCircle className="mr-1 inline" />
                Seront ajoutées au modèle de contrat
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-dark-text-secondary mb-2 block">
                Notaire de l&apos;Acheteur
              </label>
              <div className="relative">
                <select className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-3 pr-10 focus:outline-none focus:border-blue-500 text-sm appearance-none text-dark-text-primary" aria-label="Sélectionner un office notarial">
                  <option>Sélectionner un office notarial...</option>
                  <option>Maître Jean Lefebvre - Paris 8ème</option>
                  <option>Maître Sophie Martin - Paris 16ème</option>
                  <option>Maître Pierre Durand - Neuilly-sur-Seine</option>
                  <option>Autre (préciser ultérieurement)</option>
                </select>
                <FaChevronDown className="absolute right-4 top-3.5 text-dark-text-secondary pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-dark-text-secondary mb-2 block">
                Type de Contrat
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button className="bg-blue-600 border-2 border-blue-500 rounded-lg p-4 text-left transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <FaFileSignature className="text-blue-300 text-lg" />
                    <FaCheckCircle className="text-blue-300" />
                  </div>
                  <div className="font-semibold text-sm mb-1">Réservation</div>
                  <div className="text-xs text-blue-200">VEFA Standard</div>
                </button>
                <button className="bg-dark-bg border-2 border-dark-border hover:border-purple-500 rounded-lg p-4 text-left transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <FaFileContract className="text-dark-text-secondary text-lg" />
                  </div>
                  <div className="font-semibold text-sm mb-1 text-dark-text-secondary">
                    Acte Définitif
                  </div>
                  <div className="text-xs text-dark-text-secondary">Vente directe</div>
                </button>
              </div>
            </div>

            <div className="bg-linear-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-xl p-5">
              <div className="flex items-start space-x-3 mb-3">
                <div className="bg-orange-500/20 p-2 rounded-lg">
                  <FaFilePdf className="text-orange-400 text-lg" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold mb-1">Aperçu du Contrat Provisoire</h4>
                  <p className="text-xs text-dark-text-secondary">
                    Consulter le document généré avant envoi
                  </p>
                </div>
              </div>
              <button className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-lg text-sm font-medium transition-all">
                <FaEye className="mr-2 inline" />
                Prévisualiser le Document PDF
              </button>
            </div>

            <div className="pt-4 border-t border-dark-border">
              <button className="w-full bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-5 rounded-xl font-bold text-base transition-all shadow-2xl shadow-blue-500/20 relative overflow-hidden group">
                <span className="relative z-10 flex items-center justify-center">
                  <FaSignature className="mr-3 text-lg" />
                  Envoyer pour Signature Électronique (DocuSign)
                </span>
                <div className="absolute inset-0 bg-linear-to-r from-purple-600 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </button>

              <div className="mt-3 text-center">
                <p className="text-xs text-dark-text-secondary">
                  <FaInfoCircle className="mr-1 inline" />
                  Ceci enverra un email à{' '}
                  <span className="text-blue-400 font-medium">Martin Dubois</span> et
                  bloquera l&apos;unité pendant{' '}
                  <span className="text-orange-400 font-medium">48 heures</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button className="bg-dark-bg hover:bg-dark-border border border-dark-border text-dark-text-primary py-3 rounded-lg text-sm transition-all">
                <FaSave className="mr-2 inline" />
                Sauvegarder comme Brouillon
              </button>
              <button className="bg-dark-bg hover:bg-dark-border border border-dark-border text-dark-text-primary py-3 rounded-lg text-sm transition-all">
                <FaPrint className="mr-2 inline" />
                Imprimer une Copie
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
