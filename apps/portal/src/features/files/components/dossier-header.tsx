type Props = {
  title?: string;
  subtitle?: string;
};

export function DossierHeader({
  title = 'Mon Dossier',
  subtitle = 'Sélectionnez une offre pour accéder à son dossier.',
}: Props) {
  return (
    <header className="space-y-1">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="text-sm text-dark-text-secondary">{subtitle}</p>
    </header>
  );
}

