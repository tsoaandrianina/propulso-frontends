import {
  FaCube,
  FaEye,
  FaFileCode,
  FaFileLines,
  FaFilePdf,
  FaImages,
  FaVectorSquare,
} from 'react-icons/fa6';
import type { Apartment } from '../schemas';
import { DownloadButton } from './unit-detail-download-button';

interface VisualAssetsSectionProps {
  activeView: '2d' | '3d' | 'view';
  onViewChange: (view: '2d' | '3d' | 'view') => void;
  apartment: Apartment;
}

export function VisualAssetsSection({
  activeView,
  onViewChange,
  apartment,
}: VisualAssetsSectionProps) {
  return (
    <section className="col-span-4 space-y-6">
      <div className="bg-dark-card rounded-xl border border-dark-border overflow-hidden">
        <div className="p-4 border-b border-dark-border">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-lg">Ressources Visuelles</h3>
            <div className="flex items-center space-x-2 bg-dark-bg rounded-lg p-1">
              <button
                onClick={() => onViewChange('2d')}
                className={`view-toggle-btn px-3 py-1.5 rounded text-xs font-medium transition-all ${
                  activeView === '2d'
                    ? 'active bg-linear-to-r from-blue-600 to-purple-600 text-white'
                    : 'text-dark-text-secondary hover:text-white'
                }`}
              >
                <FaVectorSquare className="mr-1 inline" />
                Plan 2D
              </button>
              <button
                onClick={() => onViewChange('3d')}
                className={`view-toggle-btn px-3 py-1.5 rounded text-xs font-medium transition-all ${
                  activeView === '3d'
                    ? 'active bg-linear-to-r from-blue-600 to-purple-600 text-white'
                    : 'text-dark-text-secondary hover:text-white'
                }`}
              >
                <FaCube className="mr-1 inline" />
                Modèle 3D
              </button>
              <button
                onClick={() => onViewChange('view')}
                className={`view-toggle-btn px-3 py-1.5 rounded text-xs font-medium transition-all ${
                  activeView === 'view'
                    ? 'active bg-linear-to-r from-blue-600 to-purple-600 text-white'
                    : 'text-dark-text-secondary hover:text-white'
                }`}
              >
                <FaEye className="mr-1 inline" />
                Vue
              </button>
            </div>
          </div>
        </div>
        <div className="p-6">
          <div className="bg-dark-bg rounded-lg aspect-square flex items-center justify-center border border-dark-border">
            {apartment.floorPlans && apartment.floorPlans.length > 0 ? (
              <img
                className="w-full h-full object-contain rounded-lg"
                src={apartment.floorPlans[0].filePath}
                alt={`Plan ${apartment.ref}`}
              />
            ) : (
              <div className="text-dark-text-secondary">Aucun plan disponible</div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-dark-card rounded-xl border border-dark-border p-6">
        <h3 className="font-semibold text-lg mb-4">Télécharger les Ressources</h3>
        <div className="space-y-3">
          <DownloadButton
            icon={<FaFilePdf className="text-red-400 text-lg" />}
            iconBg="bg-red-500/20"
            title="PDF Haute Résolution"
            description="Plan avec dimensions"
          />
          <DownloadButton
            icon={<FaFileCode className="text-blue-400 text-lg" />}
            iconBg="bg-blue-500/20"
            title="Fichier DWG"
            description="Format AutoCAD"
          />
          <DownloadButton
            icon={<FaFileLines className="text-purple-400 text-lg" />}
            iconBg="bg-purple-500/20"
            title="Notice Technique"
            description="Spécifications & finitions"
          />
          <DownloadButton
            icon={<FaImages className="text-green-400 text-lg" />}
            iconBg="bg-green-500/20"
            title="Pack Rendus 3D"
            description="8 images haute qualité"
          />
        </div>
      </div>
    </section>
  );
}

