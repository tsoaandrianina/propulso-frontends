/** Type du champ `type` dans postMessage (popup → onglet principal). */
export const MAILBOX_OAUTH_POST_MESSAGE_TYPE = 'propulso:mailbox-oauth' as const;

/**
 * Après OAuth réussi + refetch du statut : ouvre la messagerie du lead si le drawer est ouvert.
 * Écouteur : `lead-sidebar-drawer-content.tsx`.
 */
export const MAILBOX_OAUTH_LINKED_EVENT = 'propulso:mailbox-oauth-linked' as const;
