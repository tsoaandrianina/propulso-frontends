import FileDetails from '@/features/files-details';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/files/$offerId/')({
  component: FileDetails,
});

