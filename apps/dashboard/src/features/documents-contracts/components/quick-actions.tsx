import { FaArchive } from 'react-icons/fa';
import {
  FaBolt,
  FaComment,
  FaPaperPlane,
  FaUpload,
} from 'react-icons/fa6';

export function QuickActions() {
  return (
    <div>
      <h3 className="text-sm font-semibold text-dark-text-secondary uppercase mb-4 flex items-center">
        <FaBolt className="text-yellow-400 mr-2" />
        Actions Rapides
      </h3>
      <div className="space-y-3">
        <button className="w-full bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg transition-all shadow-lg flex items-center justify-center">
          <FaUpload className="mr-2" />
          Importer Offre de Prêt
        </button>
        <button className="w-full bg-dark-bg hover:bg-orange-600/20 border border-orange-500/50 text-orange-400 px-6 py-3 rounded-lg transition-all flex items-center justify-center">
          <FaPaperPlane className="mr-2" />
          Relancer Notaire (Email)
        </button>
        <button className="w-full bg-dark-bg hover:bg-dark-border border border-dark-border text-dark-text-primary px-6 py-3 rounded-lg transition-all flex items-center justify-center">
          <FaComment className="mr-2" />
          Ajouter Commentaire
        </button>
        <button className="w-full bg-dark-bg hover:bg-red-600/20 border border-red-500/50 text-red-400 px-6 py-3 rounded-lg transition-all flex items-center justify-center">
          <FaArchive className="mr-2" />
          Archiver Dossier
        </button>
      </div>
    </div>
  );
}
