import { FaCube, FaUser, FaFolder, FaFileContract } from 'react-icons/fa6';
import { type SidebarData } from '../types';

export const sidebarData: SidebarData = {
  team: {
    name: 'Propulso',
    logo: <FaCube className="text-white text-xl" />,
    description: 'Espace Client',
  },
  navGroups: [
    {
      title: 'General',
      items: [
        {
          title: 'Mes Offres',
          url: '/offers',
          icon: FaFileContract,
        },
        {
          title: 'Mon Dossier',
          url: '/files',
          icon: FaFolder,
        },
        {
          title: 'Mon Profil',
          url: '/profile',
          icon: FaUser,
        },
      ],
    },
  ],
};
