import ComingSoon from '@/components/coming-soon';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/orbital-360/')({
  component: ComingSoon,
});
