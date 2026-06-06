import { createFileRoute } from '@tanstack/react-router';
import DocumentsContracts from '@/features/documents-contracts';

export const Route = createFileRoute('/_authenticated/documents-contracts/')({
  component: RouteComponent,
});

function RouteComponent() {
  return <DocumentsContracts />;
}
