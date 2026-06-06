import type { Document } from '../schemas';
import { getDocumentIcon, getStatusIcon } from '../utils/icons';
import { DocumentRow } from './document-row';

interface DocumentListPanelProps {
  selectedDocumentId?: string;
  onDocumentSelect?: (documentId: string) => void;
  documents: Document[];
  isLoading?: boolean;
}

export function DocumentListPanel({
  selectedDocumentId,
  onDocumentSelect,
  documents,
  isLoading = false,
}: DocumentListPanelProps) {
  if (isLoading) {
    return (
      <div className="w-[60%] border-r border-dark-border overflow-y-auto">
        <div className="p-6">
          <div className="bg-dark-card rounded-lg border border-dark-border overflow-hidden">
            <div className="p-8 text-center text-dark-text-secondary">
              Chargement des documents...
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="w-[60%] border-r border-dark-border overflow-y-auto">
        <div className="p-6">
          <div className="bg-dark-card rounded-lg border border-dark-border overflow-hidden">
            <div className="p-8 text-center text-dark-text-secondary">
              Aucun document trouvé
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-[60%] border-r border-dark-border overflow-y-auto">
      <div className="p-6">
        <div className="bg-dark-card rounded-lg border border-dark-border overflow-hidden">
          <div className="bg-dark-bg border-b border-dark-border">
            <div className="grid grid-cols-12 gap-4 p-4 text-xs font-semibold text-dark-text-secondary uppercase">
              <div className="col-span-3">Nom Client</div>
              <div className="col-span-2">ID Lot</div>
              <div className="col-span-3">Type de Document</div>
              <div className="col-span-2">Date</div>
              <div className="col-span-2">Statut</div>
            </div>
          </div>

          {documents.map((doc) => (
            <DocumentRow
              key={doc.id}
              clientName={doc.clientName}
              clientPhone={doc.clientPhone}
              clientAvatar={doc.clientAvatar}
              lotId={doc.lotId}
              documentType={doc.documentType}
              documentIcon={getDocumentIcon(doc.documentType)}
              date={doc.date}
              status={{
                ...doc.status,
                icon: getStatusIcon(doc.status.label, doc.status.color),
              }}
              isSelected={selectedDocumentId === doc.id}
              onClick={() => onDocumentSelect?.(doc.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

