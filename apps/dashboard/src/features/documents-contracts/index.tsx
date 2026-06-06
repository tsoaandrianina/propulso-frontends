import { useDocument, useDocuments } from '@/hooks/api/query/use-documents';
import { useEffect, useState } from 'react';
import { ActionPanel } from './components/action-panel';
import { DocumentListPanel } from './components/document-list-panel';
import { DocumentsHeader } from './components/documents-header';

export default function DocumentsContracts() {
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);

  // Use React Query hook to fetch documents
  const { documents, isLoading: isLoadingDocuments } = useDocuments({ pageSize: 20 });

  // Use React Query hook to fetch selected document details
  const {
    document: selectedDocument,
    isLoading: isLoadingDocument,
  } = useDocument(selectedDocumentId);

  // Automatically select the first document on load
  useEffect(() => {
    if (!selectedDocumentId && documents.length > 0) {
      setSelectedDocumentId(documents[0].id);
    }
  }, [documents, selectedDocumentId]);

  // Select the first document by default if none is selected
  const documentToDisplay = selectedDocument || (documents.length > 0 ? documents[0] : null);

  const handleDocumentSelect = (id: string) => {
    setSelectedDocumentId(id);
  };

  return (
    <div>
      <DocumentsHeader />

      <main className="flex h-[calc(100vh-140px)]">
        <DocumentListPanel
          selectedDocumentId={selectedDocumentId || undefined}
          onDocumentSelect={handleDocumentSelect}
          documents={documents}
          isLoading={isLoadingDocuments}
        />
        {documentToDisplay && !isLoadingDocument && (
          <ActionPanel
            clientName={documentToDisplay.clientName}
            clientPhone={documentToDisplay.clientPhone}
            clientEmail={documentToDisplay.clientEmail || ''}
            clientAvatar={documentToDisplay.clientAvatar}
            lotId={documentToDisplay.lotId}
            programName={documentToDisplay.programName || ''}
            contractValue={documentToDisplay.contractValue || ''}
            documentFileName={documentToDisplay.documentFileName || ''}
            documentSignedDate={documentToDisplay.documentSignedDate || ''}
          />
        )}
      </main>
    </div>
  );
}

