import { parseISO } from 'date-fns';
import { usePrograms } from '../context/programs-context';
import type { Program, ProgramForm } from '../schemas';
import { ProgramsActionDialog } from './programs-action-dialog';
import { ProgramsDeleteDialog } from './programs-delete-dialog';
import { ProgramsInviteDialog } from './programs-invite-dialog';

export function ProgramsDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = usePrograms();

  const programStatuses = ['PRE_LAUNCH', 'MARKETING', 'UNDER_CONSTRUCTION'] as const;
  const constructionPhases = [
    'PERMIT',
    'FOUNDATIONS',
    'STRUCTURE',
    'FINISHING',
    'DELIVERY',
  ] as const;
  const normalizeKey = (value: string) =>
    value
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ');

  const programStatusLabels: Record<string, ProgramForm['status']> = {
    'pre lancement': 'PRE_LAUNCH',
    commercialisation: 'MARKETING',
    'en construction': 'UNDER_CONSTRUCTION',
  };
  const constructionPhaseLabels: Record<string, ProgramForm['constructionPhase']> = {
    permis: 'PERMIT',
    fondations: 'FOUNDATIONS',
    structure: 'STRUCTURE',
    finitions: 'FINISHING',
    livraison: 'DELIVERY',
  };

  const parseDeliveryDate = (delivery?: string | null) => {
    if (!delivery) {
      return undefined;
    }
    // Handle dd/MM/yyyy format from API
    const ddmmyyyy = delivery.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    const normalized = ddmmyyyy
      ? `${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`
      : delivery.length === 7
        ? `${delivery}-01`
        : delivery;
    const parsed = parseISO(normalized);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
  };

  const toProgramStatus = (
    value?: string | null
  ): ProgramForm['status'] =>
    value
      ? programStatusLabels[normalizeKey(value)] ??
        (programStatuses.includes(value as (typeof programStatuses)[number])
          ? (value as (typeof programStatuses)[number])
          : undefined)
      : undefined;

  const toConstructionPhase = (
    value?: string | null
  ): ProgramForm['constructionPhase'] =>
    value
      ? constructionPhaseLabels[normalizeKey(value)] ??
        (constructionPhases.includes(value as (typeof constructionPhases)[number])
          ? (value as (typeof constructionPhases)[number])
          : undefined)
      : undefined;

  const convertProgramToProgramForm = (program: Program): ProgramForm => {
    return {
      id: program.id,
      name: program.name,
      slug: program.slug,
      video: program.video,
      brochure: program.brochure,
      description: program.description ?? undefined,
      panorama: program.panorama ?? undefined,
      city: program.city ?? undefined,
      country: program.country ?? undefined,
      latitude: program.latitude ?? undefined,
      longitude: program.longitude ?? undefined,
      delivery: parseDeliveryDate(program.delivery),
      status: toProgramStatus(program.status),
      constructionPhase: toConstructionPhase(program.constructionPhase),
      coverImage: program.coverImage ?? undefined,
      isEdit: true,
    };
  };

  return (
    <>
      <ProgramsActionDialog
        key="program-add"
        open={open === 'add'}
        onOpenChange={() => setOpen('add')}
      />

      <ProgramsInviteDialog
        key="program-invite"
        open={open === 'invite'}
        onOpenChange={() => setOpen('invite')}
      />

      {currentRow && (
        <>
          <ProgramsActionDialog
            key={`program-edit-${currentRow.id}`}
            open={open === 'edit'}
            onOpenChange={() => {
              setOpen('edit');
              setTimeout(() => {
                setCurrentRow(null);
              }, 500);
            }}
            currentRow={convertProgramToProgramForm(currentRow)}
          />

          <ProgramsDeleteDialog
            key={`program-delete-${currentRow.id}`}
            open={open === 'delete'}
            onOpenChange={() => {
              setOpen('delete');
              setTimeout(() => {
                setCurrentRow(null);
              }, 500);
            }}
            currentRow={currentRow}
          />
        </>
      )}
    </>
  );
}
