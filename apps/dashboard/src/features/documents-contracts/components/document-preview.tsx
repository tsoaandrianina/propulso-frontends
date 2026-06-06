import { FaEye, FaFilePdf } from 'react-icons/fa6';

interface DocumentPreviewProps {
  fileName: string;
  signedDate: string;
}

export function DocumentPreview({ fileName, signedDate }: DocumentPreviewProps) {
  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-dark-text-secondary uppercase mb-4 flex items-center">
        <FaFilePdf className="text-red-400 mr-2" />
        Aperçu Document
      </h3>
      <div className="bg-dark-bg rounded-lg border border-dark-border p-6 text-center">
        <div className="w-full h-64 bg-linear-to-br from-gray-700 to-gray-800 rounded-lg flex items-center justify-center mb-4">
          <div className="text-center">
            <FaFilePdf className="text-red-400 text-6xl mb-4 mx-auto" />
            <div className="text-sm text-dark-text-secondary">{fileName}</div>
            <div className="text-xs text-dark-text-secondary mt-1">Signé le {signedDate}</div>
          </div>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm transition-all w-full">
          <FaEye className="mr-2 inline" />
          Voir Document Complet
        </button>
      </div>
    </div>
  );
}

