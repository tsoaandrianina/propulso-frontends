import {
  FaBuilding,
  FaCube,
  FaHouse,
  FaUser,
  FaUsers
} from 'react-icons/fa6';
import { LayoutDashboard } from 'lucide-react';
import { type SidebarData } from '../types';

export const sidebarData: SidebarData = {
  user: {
    name: 'satnaing',
    email: 'satnaingdev@gmail.com',
    avatar: '/avatars/shadcn.jpg',
  },
  team: {
    name: 'Propulso',
    logo: <FaCube className='text-white text-xl'/>,
    description: 'CRM Immobilier',
  },
  navGroups: [
    {
      title: 'General',
      items: [
        {
          title: 'Tableau de bord',
          url: '/',
          icon: LayoutDashboard,
        },
        {
          title: 'Programmes',
          url: '/programs',
          icon: FaBuilding,
        },
        {
          title: 'Lots & Appartements',
          url: '/units',
          icon: FaHouse,
        },
        {
          title: 'Prospects',
          url: '/leads',
          icon: FaUser,
        },
        {
          title: 'Clients',
          url: '/clients',
          icon: FaUsers,
        },
        {
          title: 'Tâches',
          url: '/tasks',
          icon: FaCube,
        },
        {
          title: 'Utilisateurs',
          url: '/users',
          icon: FaUsers,
        },
      ],
    },
  ],
};
