import type React from 'react';
import { FaEdit } from 'react-icons/fa';
import {
  FaCheck,
  FaClock,
  FaComment,
  FaCopy,
  FaCube,
  FaDownload,
  FaExclamation,
  FaPlus,
  FaShare,
  FaUpload,
  FaUsers,
} from 'react-icons/fa6';
import {
  FILTER_OPTIONS,
  PROJECTS,
  type Project,
  type ProjectStatus,
  type TeamMember,
  type WorkflowStage,
} from '../data/production-tracking';

const TeamAvatars: React.FC<{ members: TeamMember[] }> = ({ members }) => (
  <div className="ml-2 flex -space-x-2">
    {members.map((member, index) => (
      <img
        key={index}
        src={member.avatar}
        className="w-6 h-6 rounded-full border-2 border-dark-card"
        title={member.name}
        alt={member.name}
      />
    ))}
  </div>
);

const StatusBadge: React.FC<{
  status: ProjectStatus;
  hasWarning?: boolean;
}> = ({ status, hasWarning }) => {
  const colorClasses = {
    orange: 'bg-orange-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
  };

  return (
    <div className="flex items-center space-x-2">
      <span
        className={`${colorClasses[status.color]} text-white px-3 py-1 rounded-full text-xs font-medium shadow-lg`}
      >
        {status.label}
      </span>
      {hasWarning && (
        <div
          className="bg-yellow-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs"
          title="Pending Approval"
        >
          <FaClock />
        </div>
      )}
    </div>
  );
};

const WorkflowProgress: React.FC<{ workflow: WorkflowStage[] }> = ({
  workflow,
}) => {
  const getStageColor = (status: string) => {
    switch (status) {
      case 'complete':
        return 'bg-green-500';
      case 'active':
        return 'bg-orange-500';
      default:
        return 'bg-dark-border';
    }
  };

  return (
    <div className="mb-4">
      <div className="flex justify-between text-xs text-dark-text-secondary mb-2">
        {workflow.map((stage, index) => (
          <span
            key={index}
            className={
              stage.status === 'active'
                ? 'text-orange-400 font-medium'
                : stage.status === 'complete'
                  ? 'text-green-400 font-medium'
                  : ''
            }
          >
            {stage.name}
          </span>
        ))}
      </div>
      <div className="flex space-x-1">
        {workflow.map((stage, index) => (
          <div
            key={index}
            className={`flex-1 h-1 ${getStageColor(stage.status)} ${index === 0 ? 'rounded-l' : ''} ${index === workflow.length - 1 ? 'rounded-r' : ''}`}
          ></div>
        ))}
      </div>
    </div>
  );
};

const ProjectCard: React.FC<{ project: Project }> = ({ project }) => {
  const cardColors = {
    orange:
      'from-orange-500/10 to-orange-600/10 border-orange-500/20 hover:from-orange-500/20 hover:to-orange-600/20',
    green:
      'from-green-500/10 to-green-600/10 border-green-500/20 hover:from-green-500/20 hover:to-green-600/20',
    red: 'from-red-500/10 to-red-600/10 border-red-500/20 hover:from-red-500/20 hover:to-red-600/20',
  };

  const progressColors = {
    orange: 'text-orange-400',
    green: 'text-green-400',
    red: 'text-red-400',
  };

  return (
    <div
      className={`bg-linear-to-br ${cardColors[project.status.color]} border rounded-lg p-5 transition-all group`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <span className="font-semibold">{project.title}</span>
          <TeamAvatars members={project.team} />
        </div>
        <StatusBadge status={project.status} hasWarning={project.hasWarning} />
      </div>

      <WorkflowProgress workflow={project.workflow} />

      <div className="flex justify-between items-center mb-4">
        <div>
          <div
            className={`text-sm font-medium ${progressColors[project.status.color]}`}
          >
            {project.progress}% Terminé
          </div>
          <div
            className={`text-xs ${project.status.color === 'red' ? 'text-red-400' : project.status.color === 'green' ? 'text-green-400' : 'text-dark-text-secondary'}`}
          >
            {project.additionalInfo ||
              `Livraison: ${project.eta} • Priorité: ${project.priority}`}
          </div>
        </div>
        <div className="text-right">
          <div className={`text-xs ${project.schedule.color}`}>
            {project.schedule.status}
          </div>
          <div className="text-xs text-dark-text-secondary">
            {project.status.color === 'green'
              ? 'Satisfaction client : 5/5'
              : project.status.color === 'red'
                ? 'Conflit ressources'
                : `Démarré il y a ${project.startedDays} jours`}
          </div>
        </div>
      </div>

      {project.status.color === 'orange' && (
        <>
          <div className="flex space-x-2 mb-3">
            <button className="flex items-center justify-center flex-1 bg-orange-500/20 text-orange-400 hover:bg-orange-500/30 px-3 py-2 rounded-lg text-xs font-medium transition-all">
              <FaComment className="mr-1" /> Commenter
            </button>
            <button className="flex items-center justify-center flex-1 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 px-3 py-2 rounded-lg text-xs font-medium transition-all">
              <FaEdit className="mr-1" /> Modifications
            </button>
          </div>
          <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-all">
            <button className="flex items-center justify-center flex-1 bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded text-xs font-medium transition-all">
              <FaUpload className="mr-1" /> Téléverser
            </button>
            <button className="flex items-center justify-center flex-1 bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-xs font-medium transition-all">
              <FaCheck className="mr-1" /> Approuver
            </button>
          </div>
        </>
      )}

      {project.status.color === 'green' && (
        <>
          <div className="flex space-x-2 mb-3">
            <button className="flex items-center justify-center flex-1 bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-lg text-xs font-medium transition-all">
              <FaDownload className="mr-1" /> Télécharger
            </button>
            <button className="flex items-center justify-center flex-1 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 px-3 py-2 rounded-lg text-xs font-medium transition-all">
              <FaPlus className="mr-1" /> Nouvelle Version
            </button>
          </div>
          <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-all">
            <button className="flex items-center justify-center flex-1 bg-cyan-500 hover:bg-cyan-600 text-white px-3 py-1 rounded text-xs font-medium transition-all">
              <FaShare className="mr-1" /> Partager
            </button>
            <button className="flex items-center justify-center flex-1 bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1 rounded text-xs font-medium transition-all">
              <FaCopy className="mr-1" /> Archiver
            </button>
          </div>
        </>
      )}

      {project.status.color === 'red' && (
        <>
          <div className="flex space-x-2 mb-3">
            <button className="flex items-center justify-center flex-1 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg text-xs font-medium transition-all">
              <FaExclamation className="mr-1" /> Escalader
            </button>
            <button className="flex items-center justify-center flex-1 bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-2 rounded-lg text-xs font-medium transition-all">
              <FaUsers className="mr-1" /> Réassigner
            </button>
          </div>
          <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-all">
            <button className="flex items-center justify-center flex-1 bg-orange-500 hover:bg-orange-600 text-white px-3 py-1 rounded text-xs font-medium transition-all">
              <FaUpload className="mr-1" /> Téléverser
            </button>
            <button className="flex items-center justify-center flex-1 bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded text-xs font-medium transition-all">
              <FaCheck className="mr-1" /> Approuver
            </button>
          </div>
        </>
      )}
    </div>
  );
};

const ProductionTracking: React.FC = () => {
  return (
    <section className="bg-dark-card rounded-xl p-6 border border-dark-border">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="bg-linear-to-r from-purple-500 to-indigo-500 p-3 rounded-xl mr-3 shadow-lg">
            <FaCube className="text-white text-lg" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">
              Suivi Production 3D
            </h3>
            <p className="text-xs text-gray-400">
              Surveillez les rendus, modèles orbitaux et assets avec workflow
              d&apos;équipe
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1 text-xs text-white focus:border-blue-500 focus:outline-none">
            {FILTER_OPTIONS.map((option, index) => (
              <option key={index}>{option}</option>
            ))}
          </select>
          <button className="flex items-center bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-lg">
            <FaPlus className="mr-2" /> Nouvelle Demande
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
};

export default ProductionTracking;
