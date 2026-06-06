export interface TeamMember {
  avatar: string;
  name: string;
}

export interface WorkflowStage {
  name: string;
  status: 'complete' | 'active' | 'pending';
}

export interface ProjectStatus {
  label: string;
  color: 'orange' | 'green' | 'red';
}

export interface Project {
  id: string;
  title: string;
  team: TeamMember[];
  status: ProjectStatus;
  workflow: WorkflowStage[];
  progress: number;
  eta?: string;
  priority: string;
  schedule: {
    status: string;
    color: string;
  };
  startedDays: number;
  additionalInfo?: string;
  hasWarning?: boolean;
}

// Constants
const AVATAR_BASE_URL =
  'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars';

export const PROJECTS: Project[] = [
  {
    id: '1',
    title: 'Skyline Towers - Orbital',
    team: [
      {
        avatar: `${AVATAR_BASE_URL}/avatar-8.jpg`,
        name: 'Lead: Marcus Johnson',
      },
      {
        avatar: `${AVATAR_BASE_URL}/avatar-5.jpg`,
        name: 'Designer: Maria Santos',
      },
    ],
    status: { label: 'Rendu', color: 'orange' },
    workflow: [
      { name: 'Brief', status: 'complete' },
      { name: 'Modélisation', status: 'complete' },
      { name: 'Rendu', status: 'active' },
      { name: 'Validation', status: 'pending' },
    ],
    progress: 75,
    eta: '3 jours',
    priority: 'Haute',
    schedule: { status: 'Dans les délais', color: 'text-green-400' },
    startedDays: 5,
  },
  {
    id: '2',
    title: 'Garden Residences - Rendus',
    team: [
      { avatar: `${AVATAR_BASE_URL}/avatar-9.jpg`, name: 'Lead: David Kim' },
    ],
    status: { label: 'Livré', color: 'green' },
    workflow: [
      { name: 'Brief', status: 'complete' },
      { name: 'Modélisation', status: 'complete' },
      { name: 'Rendu', status: 'complete' },
      { name: 'Validation', status: 'complete' },
    ],
    progress: 100,
    priority: 'Haute',
    schedule: { status: '✓ Approved', color: 'text-green-400' },
    startedDays: 7,
    additionalInfo: 'Livré aujourd\'hui • 2 jours d\'avance',
  },
  {
    id: '3',
    title: 'Marina Heights - Brochure',
    team: [
      {
        avatar: `${AVATAR_BASE_URL}/avatar-4.jpg`,
        name: 'Lead: Alex Rodriguez',
      },
      {
        avatar: `${AVATAR_BASE_URL}/avatar-6.jpg`,
        name: 'Designer: Sarah Chen',
      },
    ],
    status: { label: 'En Retard', color: 'red' },
    workflow: [
      { name: 'Brief', status: 'complete' },
      { name: 'Modélisation', status: 'active' },
      { name: 'Rendu', status: 'pending' },
      { name: 'Validation', status: 'pending' },
    ],
    progress: 35,
    priority: 'Priorité critique',
    schedule: { status: '⚠ Retardé', color: 'text-red-400' },
    startedDays: 10,
    additionalInfo: '3 jours de retard • Priorité critique',
    hasWarning: true,
  },
];

export const FILTER_OPTIONS = [
  'Tous Projets',
  'En Cours',
  'En Attente de Validation',
  'Terminés',
  'En Retard',
];
