import UnitDetail from '@/features/apartments/detail';
import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

export const Route = createFileRoute('/_authenticated/units/$id')({
  params: {
    parse: (params) => ({
      id: z.string().parse(params.id),
    }),
    stringify: (params) => ({ id: String(params.id) }),
  },
  component: UnitDetail,
});
