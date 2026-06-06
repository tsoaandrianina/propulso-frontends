import { useEffect } from 'react';
import { useRouterState } from '@tanstack/react-router';

const DEFAULT_TITLE = 'Tableau de bord';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Tableau de bord',
  '/programs/': 'Programmes',
  '/units/': 'Lots & Appartements',
  '/leads/': 'Prospects',
  '/clients/': 'Clients',
  '/floors/': 'Étages',
  '/orbital-360/': 'Modèle Orbital 360°',
  '/tasks/': 'Tâches',
  '/analysis-reporting/': 'Analyse & Rapports',
  '/users/': 'Utilisateurs',
  '/documents-contracts/': 'Documents & Contrats',
  '/ai-assistant/': 'Assistant IA',
  '/apps/': 'Applications',
  '/help-center/': "Centre d'aide",
  '/settings/': 'Paramètres',
  '/settings/account': 'Paramètres - Compte',
  '/settings/appearance': 'Paramètres - Apparence',
  '/settings/display': 'Paramètres - Affichage',
  '/settings/notifications': 'Paramètres - Notifications',
  '/sign-in': 'Connexion',
  '/sign-in-2': 'Connexion',
  '/sign-up': 'Inscription',
  '/forgot-password': 'Mot de passe oublié',
  '/reset-password': 'Réinitialiser le mot de passe',
  '/otp': 'Vérification',
  '/401': 'Accès refusé',
  '/403': 'Accès interdit',
  '/404': 'Page introuvable',
  '/500': 'Erreur serveur',
  '/503': 'Service indisponible',
};

const getDynamicTitle = (pathname: string) => {
  const normalizedPath = pathname.replace(/\/$/, '');

  const programMatch = normalizedPath.match(/^\/programs\/([^/]+)$/);
  if (programMatch) {
    return `Programme #${programMatch[1]}`;
  }

  const programProblemsMatch = normalizedPath.match(/^\/programs\/([^/]+)\/problems$/);
  if (programProblemsMatch) {
    return `Programme #${programProblemsMatch[1]} - Problèmes`;
  }

  const unitMatch = normalizedPath.match(/^\/units\/([^/]+)$/);
  if (unitMatch) {
    return `Lot #${unitMatch[1]}`;
  }

  return undefined;
};

export const useDocumentTitle = () => {
  const state = useRouterState();
  const pathname = state.location.pathname;

  useEffect(() => {
    const normalizedPath =
      pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
    const pageTitle =
      ROUTE_TITLES[pathname] ??
      ROUTE_TITLES[`${pathname}/`] ??
      ROUTE_TITLES[normalizedPath] ??
      getDynamicTitle(pathname) ??
      DEFAULT_TITLE;

    document.title = pageTitle ?? DEFAULT_TITLE;
  }, [pathname]);
};
