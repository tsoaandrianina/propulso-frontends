import { Link } from '@tanstack/react-router';
import { ChevronLeft } from 'lucide-react';

export function BackLink() {
  return (
    <Link
      to="/files"
      className="inline-flex items-center gap-2 text-sm text-dark-text-secondary hover:text-white transition-colors"
    >
      <ChevronLeft className="size-4" />
      Toutes les offres
    </Link>
  );
}

