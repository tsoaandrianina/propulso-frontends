import { FaEllipsisV } from 'react-icons/fa';
import { FaFolderOpen } from 'react-icons/fa6';
import { DocumentPreview } from './document-preview';
import { LegalTracking } from './legal-tracking';
import { QuickActions } from './quick-actions';

interface ActionPanelProps {
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  clientAvatar: string;
  lotId: string;
  programName: string;
  contractValue: string;
  documentFileName: string;
  documentSignedDate: string;
}

const mockTrackingSteps = [
  {
    title: 'Notification SRU',
    status: 'completed' as const,
    date: '1 Déc 2024 à 10h30',
    description: 'Envoyé le 1 Déc 2024 à 10h30',
    details: 'Confirmation reçue des autorités',
  },
  {
    title: 'Financement',
    status: 'completed' as const,
    date: '3 Déc 2024',
    description: 'Offre de prêt reçue le 3 Déc 2024',
    details: 'Banque : Crédit Agricole · Montant : 326 400 € (80%)',
  },
  {
    title: "Projet d'Acte Notarié",
    status: 'pending' as const,
    date: '15 Déc 2024',
    description: 'En attente de préparation par le notaire',
    details: 'Prévu : 15 Déc 2024',
  },
  {
    title: 'Signature Définitive',
    status: 'upcoming' as const,
    date: '20 Déc 2024',
    description: "Signature de l'acte chez le notaire",
    details: 'Prévu : 20 Déc 2024',
  },
];

export function ActionPanel({
  clientName,
  clientPhone,
  clientEmail,
  clientAvatar,
  lotId,
  programName,
  contractValue,
  documentFileName,
  documentSignedDate,
}: ActionPanelProps) {
  return (
    <div className="w-[40%] bg-dark-card overflow-y-auto">
      <div className="p-6">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold flex items-center">
                <FaFolderOpen className="text-blue-400 mr-3" />
                Dossier : {clientName}
              </h2>
              <p className="text-sm text-dark-text-secondary mt-1">
                Lot {lotId} · {programName}
              </p>
            </div>
            <button className="text-dark-text-secondary hover:text-white transition-colors" title="Plus d'options">
              <FaEllipsisV />
            </button>
          </div>

          <div className="bg-dark-bg rounded-lg border border-dark-border p-4 mb-6">
            <div className="flex items-center space-x-4">
              <img src={clientAvatar} alt={clientName} className="w-16 h-16 rounded-full" />
              <div className="flex-1">
                <div className="font-semibold text-lg">{clientName}</div>
                <div className="text-sm text-dark-text-secondary">{clientPhone}</div>
                <div className="text-sm text-dark-text-secondary">{clientEmail}</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-400">{contractValue}</div>
                <div className="text-xs text-dark-text-secondary">Valeur Contrat</div>
              </div>
            </div>
          </div>
        </div>

        <DocumentPreview fileName={documentFileName} signedDate={documentSignedDate} />

        <LegalTracking steps={mockTrackingSteps} />

        <QuickActions />
      </div>
    </div>
  );
}

