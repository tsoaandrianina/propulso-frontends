import { FaCheckCircle, FaExclamationTriangle, FaUniversity } from 'react-icons/fa';
import { FaClock, FaFileSignature, FaGavel, FaHourglassHalf } from 'react-icons/fa6';

export type DocumentType = 'Contrat de Réservation' | 'Offre de Prêt' | 'Acte Définitif';
export type StatusColor = 'green' | 'orange' | 'red';
export type StatusLabel =
  | 'Signé (DocuSign)'
  | 'En Attente Notaire'
  | 'RETARD > 45 Jours'
  | 'En Cours';

/**
 * Returns the appropriate icon based on document type
 */
export function getDocumentIcon(documentType: string) {
  const type = documentType.toLowerCase();

  if (type.includes('réservation') || type.includes('reservation')) {
    return <FaFileSignature className="text-purple-400" />;
  }

  if (type.includes('prêt') || type.includes('pret')) {
    return <FaUniversity className="text-orange-400" />;
  }

  if (type.includes('acte') || type.includes('définitif') || type.includes('definitif')) {
    return <FaGavel className="text-teal-400" />;
  }

  // Default icon
  return <FaFileSignature className="text-gray-400" />;
}

/**
 * Returns the appropriate icon based on status
 */
export function getStatusIcon(statusLabel: string, statusColor: StatusColor) {
  const label = statusLabel.toLowerCase();

  if (label.includes('signé') || label.includes('signe') || statusColor === 'green') {
    return <FaCheckCircle className="mr-1" />;
  }

  if (label.includes('retard') || statusColor === 'red') {
    return <FaExclamationTriangle className="mr-1" />;
  }

  if (label.includes('en cours') || label.includes('en attente')) {
    if (label.includes('attente')) {
      return <FaClock className="mr-1" />;
    }
    return <FaHourglassHalf className="mr-1" />;
  }

  // Default icon for orange statuses
  if (statusColor === 'orange') {
    return <FaClock className="mr-1" />;
  }

  // Default icon
  return <FaClock className="mr-1" />;
}

