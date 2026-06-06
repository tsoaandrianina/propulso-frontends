import type { Document } from './index';

/**
 * Mock data to simulate API calls
 */
export const MOCK_DOCUMENTS: Document[] = [
  {
    id: '1',
    clientName: 'Martin Dubois',
    clientPhone: '+33 6 12 34 56 78',
    clientAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg',
    lotId: 'A-302',
    documentType: 'Contrat de Réservation',
    date: '1 Déc 2024',
    status: {
      label: 'Signé (DocuSign)',
      color: 'green',
    },
    clientEmail: 'martin.dubois@email.com',
    programName: 'Skyline Towers',
    contractValue: '408 000 €',
    documentFileName: 'Contrat_Reservation_A302.pdf',
    documentSignedDate: '1 Déc 2024',
  },
  {
    id: '2',
    clientName: 'Sophie Laurent',
    clientPhone: '+33 6 23 45 67 89',
    clientAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg',
    lotId: 'B-105',
    documentType: 'Offre de Prêt',
    date: '28 Nov 2024',
    status: {
      label: 'En Attente Notaire',
      color: 'orange',
    },
    clientEmail: 'sophie.laurent@email.com',
    programName: 'Résidence Les Jardins',
    contractValue: '285 000 €',
    documentFileName: 'Offre_Pret_B105.pdf',
    documentSignedDate: '28 Nov 2024',
  },
  {
    id: '3',
    clientName: 'Thomas Bernard',
    clientPhone: '+33 6 34 56 78 90',
    clientAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-4.jpg',
    lotId: 'C-201',
    documentType: 'Acte Définitif',
    date: '15 Oct 2024',
    status: {
      label: 'RETARD > 45 Jours',
      color: 'red',
    },
    clientEmail: 'thomas.bernard@email.com',
    programName: 'Les Terrasses',
    contractValue: '520 000 €',
    documentFileName: 'Acte_Definitif_C201.pdf',
    documentSignedDate: '15 Oct 2024',
  },
  {
    id: '4',
    clientName: 'Emma Wilson',
    clientPhone: '+33 6 45 67 89 01',
    clientAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-6.jpg',
    lotId: 'A-405',
    documentType: 'Contrat de Réservation',
    date: '5 Déc 2024',
    status: {
      label: 'Signé (DocuSign)',
      color: 'green',
    },
    clientEmail: 'emma.wilson@email.com',
    programName: 'Skyline Towers',
    contractValue: '395 000 €',
    documentFileName: 'Contrat_Reservation_A405.pdf',
    documentSignedDate: '5 Déc 2024',
  },
  {
    id: '5',
    clientName: 'Olivia Chen',
    clientPhone: '+33 6 56 78 90 12',
    clientAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-7.jpg',
    lotId: 'D-102',
    documentType: 'Offre de Prêt',
    date: '3 Déc 2024',
    status: {
      label: 'En Attente Notaire',
      color: 'orange',
    },
    clientEmail: 'olivia.chen@email.com',
    programName: 'Le Panorama',
    contractValue: '310 000 €',
    documentFileName: 'Offre_Pret_D102.pdf',
    documentSignedDate: '3 Déc 2024',
  },
  {
    id: '6',
    clientName: 'Lucas Martinez',
    clientPhone: '+33 6 67 89 01 23',
    clientAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-8.jpg',
    lotId: 'B-308',
    documentType: 'Acte Définitif',
    date: '20 Nov 2024',
    status: {
      label: 'En Cours',
      color: 'orange',
    },
    clientEmail: 'lucas.martinez@email.com',
    programName: 'Résidence Les Jardins',
    contractValue: '450 000 €',
    documentFileName: 'Acte_Definitif_B308.pdf',
    documentSignedDate: '20 Nov 2024',
  },
  {
    id: '7',
    clientName: 'James Anderson',
    clientPhone: '+33 6 78 90 12 34',
    clientAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-9.jpg',
    lotId: 'A-501',
    documentType: 'Contrat de Réservation',
    date: '6 Déc 2024',
    status: {
      label: 'Signé (DocuSign)',
      color: 'green',
    },
    clientEmail: 'james.anderson@email.com',
    programName: 'Skyline Towers',
    contractValue: '425 000 €',
    documentFileName: 'Contrat_Reservation_A501.pdf',
    documentSignedDate: '6 Déc 2024',
  },
  {
    id: '8',
    clientName: 'Sarah Connor',
    clientPhone: '+33 6 89 01 23 45',
    clientAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg',
    lotId: 'C-305',
    documentType: 'Offre de Prêt',
    date: '2 Déc 2024',
    status: {
      label: 'En Attente Notaire',
      color: 'orange',
    },
    clientEmail: 'sarah.connor@email.com',
    programName: 'Les Terrasses',
    contractValue: '380 000 €',
    documentFileName: 'Offre_Pret_C305.pdf',
    documentSignedDate: '2 Déc 2024',
  },
];

/**
 * Simulates an API call delay
 */
export const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Filters documents according to search criteria
 */
export const filterDocuments = (
  documents: Document[],
  search: string | null,
  status: string | null,
): Document[] => {
  let filtered = [...documents];

  if (search) {
    const searchLower = search.toLowerCase();
    filtered = filtered.filter(
      (doc) =>
        doc.clientName.toLowerCase().includes(searchLower) ||
        doc.lotId.toLowerCase().includes(searchLower) ||
        doc.documentType.toLowerCase().includes(searchLower),
    );
  }

  if (status) {
    filtered = filtered.filter((doc) => {
      const statusLower = status.toLowerCase();
      return (
        doc.status.label.toLowerCase().includes(statusLower) ||
        doc.status.color === statusLower
      );
    });
  }

  return filtered;
};

/**
 * Paginates documents
 */
export const paginateDocuments = (
  documents: Document[],
  page: number,
  size: number,
): { data: Document[]; total: number; page: number; size: number } => {
  const start = page * size;
  const end = start + size;
  const paginated = documents.slice(start, end);

  return {
    data: paginated,
    total: documents.length,
    page,
    size,
  };
};

