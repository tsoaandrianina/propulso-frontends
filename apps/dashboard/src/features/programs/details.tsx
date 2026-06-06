import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { BASE_API_URL } from '@/constants';
import { useApartmentsQuery } from '@/hooks/api/query/use-apartments';
import { useProgramQuery } from '@/hooks/api/query/use-programs';
import api from '@/lib/axios';
import { Badge } from '@workspace/ui/components/badge';
import { Button } from '@workspace/ui/components/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu';
import { Skeleton } from '@workspace/ui/components/skeleton';
import { StatusBadge } from '@workspace/ui/components/status-badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@workspace/ui/components/tooltip';
import { useParams } from '@tanstack/react-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { FaEllipsisV } from 'react-icons/fa';
import {
  FaDownload,
  FaFilePdf,
  FaLocationDot,
  FaPencil,
  FaPlay,
  FaPlus,
  FaTrash,
  FaUpload,
} from 'react-icons/fa6';
import { toast } from 'sonner';
import { ProgramsDialogs } from './components/programs-dialogs';
import ProgramsProvider, { usePrograms } from './context/programs-context';
import { useDvfBenchmarkQuery } from '@/hooks/api/query/use-programs';
import { useProgramImage, useProgramImages } from './services/media';
import { buildProgramFormData } from './utils/form-data';
import { formatCurrency } from './utils/format';
import { formatEuros, formatEurosPerSqm } from '@/utils/format-money';

const PROGRAM_STATUS_LABELS: Record<string, string> = {
  PRE_LAUNCH: 'Pré-lancement',
  MARKETING: 'Commercialisation',
  UNDER_CONSTRUCTION: 'En construction',
};

const normalizeMediaPath = (value?: string | null) => {
  if (!value) return '';
  return value.replace(/^\/+/, '');
};

const buildMediaUrl = (value?: string | null) => {
  const normalized = normalizeMediaPath(value);
  if (!normalized) return '';
  return `${BASE_API_URL}/api/programs/media?path=${encodeURIComponent(normalized)}`;
};

const formatLocation = (city?: string | null, country?: string | null) => {
  if (city && country) return `${city}, ${country}`;
  return city || country || '—';
};

const formatSurface = (value?: number | null) => {
  if (!value && value !== 0) return '—';
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(value)} m²`;
};

const getFileName = (path?: string | null) => {
  if (!path) return '';
  const normalized = path.replace(/^\/+/, '');
  return normalized.split('/').pop() ?? '';
};

const ProgramDetails = () => {
  const { id } = useParams({
    from: '/_authenticated/programs/$id/',
  });
  const { setCurrentRow, setOpen } = usePrograms();
  const { program, refetch } = useProgramQuery(id);
  const {
    apartments,
    total: apartmentsTotal,
    page: apartmentsPage,
    totalPages: apartmentsTotalPages,
    canGoNext: apartmentsCanGoNext,
    canGoPrev: apartmentsCanGoPrev,
    next: apartmentsNext,
    prev: apartmentsPrev,
    isLoading: apartmentsLoading,
  } = useApartmentsQuery({
    program: id,
    pageSize: 6,
  });
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingBrochure, setIsUploadingBrochure] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [isUploadingCoverImage, setIsUploadingCoverImage] = useState(false);
  const [isDownloadingBrochure, setIsDownloadingBrochure] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [descriptionDraft, setDescriptionDraft] = useState('');
  const [isSavingDescription, setIsSavingDescription] = useState(false);
  const [isEditingPanorama, setIsEditingPanorama] = useState(false);
  const [panoramaDraft, setPanoramaDraft] = useState('');
  const [isSavingPanorama, setIsSavingPanorama] = useState(false);
  const [isReplacingPerspective, setIsReplacingPerspective] = useState(false);
  const [activePerspectiveId, setActivePerspectiveId] = useState<number | null>(null);
  const [deletingPerspectiveId, setDeletingPerspectiveId] = useState<number | null>(
    null,
  );
  const [isDeletePerspectiveOpen, setIsDeletePerspectiveOpen] = useState(false);
  const [pendingDeletePerspectiveId, setPendingDeletePerspectiveId] = useState<
    number | null
  >(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const descriptionSectionRef = useRef<HTMLElement | null>(null);

  const coverImage = useProgramImage(program?.coverImage);
  const perspectives = useMemo(() => program?.perspectives ?? [], [program?.perspectives]);
  const perspectivePaths = useMemo(
    () => perspectives.map((perspective) => perspective.image),
    [perspectives],
  );
  const perspectiveImages = useProgramImages(perspectivePaths);
  const galleryPerspectives = useMemo(() => {
    return perspectives
      .map((perspective, index) => ({
        perspective,
        image: perspectiveImages[index],
      }))
      .filter((item) => Boolean(item.image));
  }, [perspectives, perspectiveImages]);
  const hasDescriptionChanges = useMemo(() => {
    const original = (program?.description ?? '').trim();
    const draft = descriptionDraft.trim();
    return original !== draft;
  }, [descriptionDraft, program?.description]);
  const hasPanoramaChanges = useMemo(() => {
    const original = (program?.panorama ?? '').trim();
    const draft = panoramaDraft.trim();
    return original !== draft;
  }, [panoramaDraft, program?.panorama]);

  useEffect(() => {
    if (!isEditingDescription) {
      setDescriptionDraft(program?.description ?? '');
    }
  }, [isEditingDescription, program?.description]);

  useEffect(() => {
    if (!isEditingPanorama) {
      setPanoramaDraft(program?.panorama ?? '');
    }
  }, [isEditingPanorama, program?.panorama]);

  useEffect(() => {
    if (program?.name) {
      document.title = `Programme - ${program.name}`;
    }
  }, [program?.name]);

  const statusLabel = program?.status
    ? PROGRAM_STATUS_LABELS[program.status] ?? program.status
    : 'Statut inconnu';
  const location = formatLocation(program?.city, program?.country);
  const brochurePath = normalizeMediaPath(program?.brochure);
  const videoUrl = buildMediaUrl(program?.video);
  const virtualTourUrl = program?.panorama?.trim() || undefined;

  const hasCoordinates =
    typeof program?.latitude === 'number' && typeof program?.longitude === 'number';
  const mapEmbedUrl = useMemo(() => {
    if (!hasCoordinates || !program) return '';
    const lat = program.latitude as number;
    const lng = program.longitude as number;
    const delta = 0.02;
    const bbox = [lng - delta, lat - delta, lng + delta, lat + delta]
      .map((value) => value.toFixed(6))
      .join('%2C');
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;
  }, [hasCoordinates, program]);

  const handleUploadPerspectives = useCallback(
    async (files: File[]) => {
      if (!files.length) return;
      if (!program?.id) {
        toast.error("Impossible d'ajouter des perspectives sans programme.");
        return;
      }

      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append('programId', String(program.id));
        files.forEach((file, index) => {
          formData.append(`perspectives[${index}].image`, file);
          formData.append(`perspectives[${index}].background`, 'false');
        });
        await api.post('/perspectives', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        await refetch();
        toast.success('Perspectives ajoutées.');
      } catch {
        toast.error("L'envoi des perspectives a échoué.");
      } finally {
        setIsUploading(false);
      }
    },
    [program?.id, refetch],
  );

  const { getRootProps, getInputProps, open, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      void handleUploadPerspectives(acceptedFiles);
    },
    accept: { 'image/*': [] },
    multiple: true,
    noKeyboard: true,
    disabled: isUploading,
  });

  const handleUploadBrochure = useCallback(
    async (file: File) => {
      if (!program) return;
      setIsUploadingBrochure(true);
      try {
        const formData = buildProgramFormData({
          name: program.name,
          slug: program.slug,
          description: program.description,
          panorama: program.panorama,
          city: program.city,
          country: program.country,
          latitude: program.latitude,
          longitude: program.longitude,
          delivery: program.delivery,
          status: program.status,
          constructionPhase: program.constructionPhase,
          brochure: file,
        });
        await api.put(`/programs/${program.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        await refetch();
        toast.success('Brochure mise à jour.');
      } catch {
        toast.error("L'envoi de la brochure a échoué.");
      } finally {
        setIsUploadingBrochure(false);
      }
    },
    [program, refetch],
  );

  const handleUploadVideo = useCallback(
    async (file: File) => {
      if (!program) return;
      setIsUploadingVideo(true);
      try {
        const formData = buildProgramFormData({
          name: program.name,
          slug: program.slug,
          description: program.description,
          panorama: program.panorama,
          city: program.city,
          country: program.country,
          latitude: program.latitude,
          longitude: program.longitude,
          delivery: program.delivery,
          status: program.status,
          constructionPhase: program.constructionPhase,
          video: file,
        });
        await api.put(`/programs/${program.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        await refetch();
        toast.success('Vidéo mise à jour.');
      } catch {
        toast.error("L'envoi de la vidéo a échoué.");
      } finally {
        setIsUploadingVideo(false);
      }
    },
    [program, refetch],
  );

  const handleUploadCoverImage = useCallback(
    async (file: File) => {
      if (!program) return;
      setIsUploadingCoverImage(true);
      try {
        const formData = buildProgramFormData({
          name: program.name,
          slug: program.slug,
          description: program.description,
          panorama: program.panorama,
          city: program.city,
          country: program.country,
          latitude: program.latitude,
          longitude: program.longitude,
          delivery: program.delivery,
          status: program.status,
          constructionPhase: program.constructionPhase,
          coverImage: file,
        });
        await api.put(`/programs/${program.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        await refetch();
        toast.success('Visuel principal mis à jour.');
      } catch {
        toast.error("L'envoi du visuel principal a échoué.");
      } finally {
        setIsUploadingCoverImage(false);
      }
    },
    [program, refetch],
  );

  const {
    getRootProps: getBrochureRootProps,
    getInputProps: getBrochureInputProps,
    open: openBrochureDialog,
    isDragActive: isBrochureDragActive,
  } = useDropzone({
    onDrop: (acceptedFiles) => {
      const [file] = acceptedFiles;
      if (!file) return;
      void handleUploadBrochure(file);
    },
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
    noKeyboard: true,
    disabled: isUploadingBrochure,
  });

  const {
    getRootProps: getVideoRootProps,
    getInputProps: getVideoInputProps,
    open: openVideoDialog,
    isDragActive: isVideoDragActive,
  } = useDropzone({
    onDrop: (acceptedFiles) => {
      const [file] = acceptedFiles;
      if (!file) return;
      void handleUploadVideo(file);
    },
    accept: { 'video/*': [] },
    multiple: false,
    noKeyboard: true,
    disabled: isUploadingVideo,
  });

  const { getInputProps: getCoverImageInputProps, open: openCoverImageDialog } =
    useDropzone({
      onDrop: (acceptedFiles) => {
        const [file] = acceptedFiles;
        if (!file) return;
        void handleUploadCoverImage(file);
      },
      accept: { 'image/*': [] },
      multiple: false,
      noKeyboard: true,
      disabled: isUploadingCoverImage,
    });

  const handleDownloadBrochure = async () => {
    if (!brochurePath) return;
    setIsDownloadingBrochure(true);
    try {
      const response = await api.get('/programs/media', {
        params: { path: brochurePath },
        responseType: 'blob',
      });
      const fileName = brochurePath.split('/').pop() || 'brochure.pdf';
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Le téléchargement de la brochure a échoué.");
    } finally {
      setIsDownloadingBrochure(false);
    }
  };

  const handleSaveDescription = useCallback(async () => {
    if (!program) return;
    setIsSavingDescription(true);
    try {
      const trimmedDescription = descriptionDraft.trim();
      const formData = buildProgramFormData({
        name: program.name,
        slug: program.slug,
        description: trimmedDescription ? trimmedDescription : null,
        panorama: program.panorama,
        city: program.city,
        country: program.country,
        latitude: program.latitude,
        longitude: program.longitude,
        delivery: program.delivery,
        status: program.status,
        constructionPhase: program.constructionPhase,
      });
      await api.put(`/programs/${program.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refetch();
      setIsEditingDescription(false);
      toast.success('Description mise à jour.');
    } catch {
      toast.error("La mise à jour de la description a échoué.");
    } finally {
      setIsSavingDescription(false);
    }
  }, [descriptionDraft, program, refetch]);

  const handleSavePanorama = useCallback(async () => {
    if (!program) return;
    setIsSavingPanorama(true);
    try {
      const trimmedPanorama = panoramaDraft.trim();
      const formData = buildProgramFormData({
        name: program.name,
        slug: program.slug,
        description: program.description,
        panorama: trimmedPanorama ? trimmedPanorama : null,
        city: program.city,
        country: program.country,
        latitude: program.latitude,
        longitude: program.longitude,
        delivery: program.delivery,
        status: program.status,
        constructionPhase: program.constructionPhase,
      });
      await api.put(`/programs/${program.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refetch();
      setIsEditingPanorama(false);
      toast.success('Visite virtuelle mise à jour.');
    } catch {
      toast.error("La mise à jour de la visite virtuelle a échoué.");
    } finally {
      setIsSavingPanorama(false);
    }
  }, [panoramaDraft, program, refetch]);

  const handleOpenEdit = () => {
    if (!program) return;
    setCurrentRow(program);
    setOpen('edit');
  };

  const handleOpenDelete = () => {
    if (!program) return;
    setCurrentRow(program);
    setOpen('delete');
  };

  const openDeletePerspectiveDialog = (perspectiveId?: number | null) => {
    if (!perspectiveId) return;
    setPendingDeletePerspectiveId(perspectiveId);
    setIsDeletePerspectiveOpen(true);
  };

  const handleDeletePerspective = async () => {
    if (!pendingDeletePerspectiveId) return;
    setDeletingPerspectiveId(pendingDeletePerspectiveId);
    try {
      await api.delete(`/perspectives/${pendingDeletePerspectiveId}`);
      await refetch();
      toast.success('Visuel supprimé.');
    } catch {
      toast.error('La suppression du visuel a échoué.');
    } finally {
      setIsDeletePerspectiveOpen(false);
      setPendingDeletePerspectiveId(null);
      setDeletingPerspectiveId(null);
    }
  };

  const handleReplacePerspective = (perspectiveId?: number | null) => {
    if (!perspectiveId) return;
    setActivePerspectiveId(perspectiveId);
    replaceInputRef.current?.click();
  };

  const handleReplacePerspectiveFile = async (file: File | null) => {
    if (!file || !activePerspectiveId) return;
    setIsReplacingPerspective(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('background', 'false');
      await api.put(`/perspectives/${activePerspectiveId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refetch();
      toast.success('Visuel mis à jour.');
    } catch {
      toast.error('La mise à jour du visuel a échoué.');
    } finally {
      setIsReplacingPerspective(false);
      setActivePerspectiveId(null);
      if (replaceInputRef.current) {
        replaceInputRef.current.value = '';
      }
    }
  };

  return (
    <>
      <Header
        className="bg-dark-card/80 border-b border-dark-border px-8 py-4 h-auto backdrop-blur"
      >
        <div className="flex w-full flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div />
          <div className="flex flex-wrap items-center gap-2 relative">
            <DropdownMenu modal={false}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="bg-dark-card border border-dark-border text-dark-text-secondary hover:text-dark-text-primary"
                      aria-label="Actions"
                      disabled={!program}
                    >
                      <FaEllipsisV />
                    </Button>
                  </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent>Actions</TooltipContent>
              </Tooltip>
              <DropdownMenuContent align="end" className="w-[160px]">
                <DropdownMenuItem onClick={handleOpenEdit}>
                  Modifier
                  <span className="ml-auto text-dark-text-secondary">
                    <FaPencil />
                  </span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-red-500!" onClick={handleOpenDelete}>
                  Supprimer
                  <span className="ml-auto text-red-500">
                    <FaTrash />
                  </span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </Header>
      <Main className="relative p-8 overflow-hidden no-scrollbar">
        <div className="h-full overflow-y-auto no-scrollbar space-y-6">
          <section className="relative overflow-hidden rounded-3xl border border-dark-border bg-dark-card p-6 shadow-xl">
            <div className="absolute inset-0 bg-linear-to-br from-blue-500/10 via-transparent to-purple-500/10" />
            <div className="relative grid gap-6 lg:grid-cols-[1.4fr,1fr]">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="outline" className="border-blue-500/40 text-blue-400">
                    Programme
                  </Badge>
                </div>
                <div className="text-3xl font-semibold text-dark-text-primary">
                  {program?.name ?? '—'}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm text-dark-text-secondary">
                  <span className="flex items-center gap-2">
                    <FaLocationDot className="text-blue-400" />
                    {location}
                  </span>
                  <Badge variant="outline" className="border-dark-border text-dark-text-secondary">
                    {statusLabel}
                  </Badge>
                  <Badge variant="outline" className="border-dark-border text-dark-text-secondary">
                    Livraison: {program?.delivery ?? '—'}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  <div className="rounded-2xl border border-dark-border bg-dark-card/70 p-3 text-center">
                    <div className="text-xs text-dark-text-secondary">Unités totales</div>
                    <div className="text-lg font-semibold text-dark-text-primary">
                      {program?.totalUnits ?? 0}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-dark-border bg-dark-card/70 p-3 text-center">
                    <div className="text-xs text-dark-text-secondary">Unités vendues</div>
                    <div className="text-lg font-semibold text-dark-text-primary">
                      {program?.soldUnits ?? 0}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-dark-border bg-dark-card/70 p-3 text-center">
                    <div className="text-xs text-dark-text-secondary">Restantes</div>
                    <div className="text-lg font-semibold text-dark-text-primary">
                      {program?.totalRemaining ?? 0}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-dark-border bg-dark-card/70 p-3 text-center">
                    <div className="text-xs text-dark-text-secondary">Revenu estimé</div>
                    <div className="text-lg font-semibold text-dark-text-primary">
                      {formatCurrency(program?.revenue)}
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-dark-text-secondary">
                  <span>Visuel principal</span>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className="border-dark-border text-dark-text-secondary"
                    >
                      {galleryPerspectives.length} visuel
                      {galleryPerspectives.length > 1 ? 's' : ''}
                    </Badge>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-dark-text-secondary hover:text-dark-text-primary"
                          onClick={openCoverImageDialog}
                          disabled={!program || isUploadingCoverImage}
                          aria-label="Importer le visuel principal"
                        >
                          <FaUpload />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Importer le visuel principal</TooltipContent>
                    </Tooltip>
                    <input {...getCoverImageInputProps()} />
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl border border-dark-border bg-dark-bg/40 p-2 shadow-lg">
                  {coverImage ? (
                    <img
                      src={coverImage}
                      alt="Couverture du programme"
                      className="h-96 w-full rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-96 items-center justify-center rounded-xl border border-dashed border-dark-border text-sm text-dark-text-secondary">
                      Aucun visuel disponible
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-dark-text-secondary">
                  <span className="h-2 w-2 rounded-full bg-blue-400" />
                  Glissez-déposez pour enrichir la galerie.
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-dark-text-primary">Galerie</h2>
                <p className="text-xs text-dark-text-secondary">
                  Perspectives et visuels du programme.
                </p>
              </div>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-dark-text-secondary hover:text-dark-text-primary"
                    onClick={open}
                    disabled={isUploading}
                    aria-label="Ajouter des visuels"
                  >
                    <FaUpload />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Ajouter des visuels</TooltipContent>
              </Tooltip>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {galleryPerspectives.map(({ perspective, image }, index) => (
                <div
                  key={perspective.id ?? `program-image-${index}`}
                  className="group relative overflow-hidden rounded-2xl border border-dark-border bg-dark-card shadow-sm"
                >
                  <img
                    src={image}
                    alt={`Perspective ${index + 1}`}
                    className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-3 bg-linear-to-t from-dark-bg/80 via-dark-bg/30 to-transparent opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      type="button"
                      className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-dark-border bg-dark-card text-dark-text-secondary transition hover:border-blue-400 hover:text-blue-400"
                      aria-label="Modifier la perspective"
                      onClick={() => handleReplacePerspective(perspective.id)}
                      disabled={
                        isReplacingPerspective ||
                        deletingPerspectiveId === perspective.id
                      }
                    >
                      <FaPencil />
                    </button>
                    <button
                      type="button"
                      className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-dark-border bg-dark-card text-red-400 transition hover:border-red-400 hover:text-red-500"
                      aria-label="Supprimer la perspective"
                      onClick={() => openDeletePerspectiveDialog(perspective.id)}
                      disabled={deletingPerspectiveId === perspective.id}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ))}
              <input
                ref={replaceInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) =>
                  handleReplacePerspectiveFile(event.target.files?.[0] ?? null)
                }
                aria-label="Remplacer la perspective"
              />
              <div
                {...getRootProps({
                  className:
                    'col-span-1 flex aspect-square w-full min-h-[160px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-dark-border bg-dark-card text-sm text-dark-text-secondary hover:border-blue-400 hover:text-blue-400 disabled:cursor-not-allowed disabled:opacity-60',
                })}
              >
                <input {...getInputProps()} />
                <FaPlus />
                <span>
                  {isUploading
                    ? 'Envoi...'
                    : isDragActive
                      ? 'Déposez vos images'
                      : 'Ajouter'}
                </span>
              </div>
            </div>
          </section>

          <section className="mt-6 space-y-4 rounded-2xl border border-dark-border bg-dark-card p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-dark-text-primary">Résumé</h3>
            <div className="space-y-3 text-sm text-dark-text-secondary">
              <div className="flex items-center justify-between">
                <span>Unités totales</span>
                <span className="text-dark-text-primary">{program?.totalUnits ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Unités vendues</span>
                <span className="text-dark-text-primary">{program?.soldUnits ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Restantes</span>
                <span className="text-dark-text-primary">{program?.totalRemaining ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Revenu estimé</span>
                <span className="text-dark-text-primary">
                  {formatCurrency(program?.revenue)}
                </span>
              </div>
            </div>
          </section>

          <section
            ref={descriptionSectionRef}
            className="space-y-3 rounded-2xl border border-dark-border bg-dark-card p-6 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-dark-text-primary">Description</h3>
              {isEditingDescription || hasDescriptionChanges ? (
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setIsEditingDescription(false);
                      setDescriptionDraft(program?.description ?? '');
                    }}
                    disabled={isSavingDescription}
                  >
                    Annuler
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSaveDescription}
                    disabled={isSavingDescription || !hasDescriptionChanges}
                  >
                    {isSavingDescription ? 'Enregistrement...' : 'Enregistrer'}
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-dark-text-secondary hover:text-dark-text-primary"
                  onClick={() => setIsEditingDescription(true)}
                  disabled={!program || isSavingDescription}
                  aria-label="Modifier la description"
                >
                  <FaPencil />
                </Button>
              )}
            </div>
            <textarea
              className={`min-h-[120px] w-full resize-none rounded-xl border p-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-400 ${
                isEditingDescription
                  ? 'border-dark-border bg-dark-bg/30 text-dark-text-primary'
                  : 'border-transparent bg-transparent text-dark-text-secondary'
              }`}
              value={descriptionDraft}
              onChange={(event) => setDescriptionDraft(event.target.value)}
              onFocus={() => setIsEditingDescription(true)}
              onBlur={(event) => {
                const nextTarget = event.relatedTarget as Node | null;
                if (descriptionSectionRef.current?.contains(nextTarget)) return;
                if (!hasDescriptionChanges) setIsEditingDescription(false);
              }}
              placeholder="Ajoutez une description détaillée de ce programme."
              disabled={isSavingDescription}
              readOnly={!isEditingDescription}
              tabIndex={0}
            />
          </section>

          <section className="space-y-3 rounded-2xl border border-dark-border bg-dark-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-dark-text-primary">Localisation</h3>
              {hasCoordinates && (
                <a
                  href={`https://www.openstreetmap.org/?mlat=${program?.latitude}&mlon=${program?.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-blue-400 hover:underline"
                >
                  Ouvrir la carte
                </a>
              )}
            </div>
            <div className="h-72 overflow-hidden rounded-xl border border-dark-border">
              {hasCoordinates ? (
                <iframe
                  title="Localisation"
                  src={mapEmbedUrl}
                  className="h-full w-full"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-dark-text-secondary">
                  Coordonnées non disponibles
                </div>
              )}
            </div>
          </section>

          <DvfBenchmarkSection
            programPricePerSqm={program?.averagePricePerSqm}
          />

          <section className="space-y-3 rounded-2xl border border-dark-border bg-dark-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-dark-text-primary">Visite virtuelle</h3>
              <div className="flex items-center gap-2">
                {virtualTourUrl && (
                  <a
                    href={virtualTourUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-blue-400 hover:underline"
                  >
                    Ouvrir
                  </a>
                )}
                {isEditingPanorama || hasPanoramaChanges ? (
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setIsEditingPanorama(false);
                        setPanoramaDraft(program?.panorama ?? '');
                      }}
                      disabled={isSavingPanorama}
                    >
                      Annuler
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleSavePanorama}
                      disabled={isSavingPanorama || !hasPanoramaChanges}
                    >
                      {isSavingPanorama ? 'Enregistrement...' : 'Enregistrer'}
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-dark-text-secondary hover:text-dark-text-primary"
                    onClick={() => setIsEditingPanorama(true)}
                    disabled={!program || isSavingPanorama}
                    aria-label="Modifier la visite virtuelle"
                  >
                    <FaPencil />
                  </Button>
                )}
              </div>
            </div>
            <input
              className={`w-full rounded-xl border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-400 ${
                isEditingPanorama
                  ? 'border-dark-border bg-dark-bg/30 text-dark-text-primary'
                  : 'border-transparent bg-transparent text-dark-text-secondary'
              }`}
              value={panoramaDraft}
              onChange={(event) => setPanoramaDraft(event.target.value)}
              onFocus={() => setIsEditingPanorama(true)}
              placeholder="Ajoutez un lien de visite virtuelle."
              disabled={isSavingPanorama}
              readOnly={!isEditingPanorama}
            />
            <div className="h-96 overflow-hidden rounded-xl border border-dark-border bg-dark-bg">
              {virtualTourUrl ? (
                <iframe
                  title="Visite virtuelle"
                  src={virtualTourUrl}
                  className="h-full w-full"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-dark-text-secondary">
                  Aucune visite virtuelle disponible
                </div>
              )}
            </div>
          </section>

          <section className="mt-6 space-y-3 rounded-2xl border border-dark-border bg-dark-card p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-dark-text-primary">Brochure</h3>
            <div
              {...getBrochureRootProps({
                className:
                  'flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-dark-border bg-dark-bg/30 p-4 text-sm text-dark-text-secondary',
              })}
            >
              <input {...getBrochureInputProps()} />
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-blue-500/10 px-2 py-1 text-xs text-blue-400">
                  Déposez ou cliquez
                </span>
                {isUploadingBrochure ? (
                  'Envoi en cours...'
                ) : isBrochureDragActive ? (
                  'Déposez votre brochure PDF'
                ) : brochurePath ? (
                  <span className="inline-flex items-center gap-2 text-dark-text-primary">
                    <FaFilePdf className="text-red-400" />
                    {getFileName(brochurePath) || 'brochure.pdf'}
                  </span>
                ) : (
                  'Aucune brochure'
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={openBrochureDialog}
                  disabled={isUploadingBrochure}
                >
                  <FaUpload />
                  Importer
                </Button>
                {brochurePath ? (
                  <Button
                    size="sm"
                    onClick={handleDownloadBrochure}
                    disabled={isDownloadingBrochure}
                  >
                    <FaDownload />
                    {isDownloadingBrochure ? 'Téléchargement...' : 'Télécharger'}
                  </Button>
                ) : (
                  <Button size="sm" variant="secondary" disabled>
                    <FaDownload />
                    Télécharger
                  </Button>
                )}
              </div>
            </div>
          </section>

          <section className="space-y-3 rounded-2xl border border-dark-border bg-dark-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-dark-text-primary">Lots disponibles</h3>
              <span className="text-xs text-dark-text-secondary">
                {apartmentsLoading ? 'Chargement...' : `${apartmentsTotal} lots`}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs text-dark-text-secondary">
                  <tr className="border-b border-dark-border">
                    <th className="py-2 text-left font-medium">Lot</th>
                    <th className="py-2 text-left font-medium">Type</th>
                    <th className="py-2 text-left font-medium">Surface</th>
                    <th className="py-2 text-left font-medium">Prix</th>
                    <th className="py-2 text-left font-medium">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-border">
                  {apartmentsLoading ? (
                    Array.from({ length: 3 }).map((_, index) => (
                      <tr key={`apartment-skeleton-${index}`}>
                        {Array.from({ length: 5 }).map((__, cellIndex) => (
                          <td key={`apartment-skeleton-${index}-${cellIndex}`} className="py-3">
                            <Skeleton className="h-4 w-20" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : apartments.length > 0 ? (
                    apartments.map((apartment) => (
                      <tr key={apartment.id ?? apartment.ref} className="text-dark-text-primary">
                        <td className="py-3">{apartment.ref}</td>
                        <td className="py-3">{apartment.typology}</td>
                        <td className="py-3">{formatSurface(apartment.livingArea)}</td>
                        <td className="py-3">
                          <div className="w-fit text-nowrap">
                            {formatEuros(apartment.price, { empty: 'N/A' })}
                            {apartment.price != null &&
                              apartment.livingArea &&
                              apartment.livingArea > 0 && (
                                <span className="text-muted-foreground ml-2">
                                  (
                                  {formatEurosPerSqm(
                                    Math.round(
                                      apartment.price / apartment.livingArea,
                                    ),
                                  )}
                                  )
                                </span>
                              )}
                          </div>
                        </td>
                        <td className="py-3">
                          <StatusBadge className="w-fit text-nowrap" status={apartment.status} />
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-6 text-center text-sm text-dark-text-secondary"
                      >
                        Aucun lot disponible
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {apartmentsTotalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-dark-text-secondary">
                <span>
                  Page {apartmentsPage + 1} / {apartmentsTotalPages}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={apartmentsPrev}
                    disabled={!apartmentsCanGoPrev || apartmentsLoading}
                  >
                    Précédent
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={apartmentsNext}
                    disabled={!apartmentsCanGoNext || apartmentsLoading}
                  >
                    Suivant
                  </Button>
                </div>
              </div>
            )}
          </section>

          <section className="space-y-3 rounded-2xl border border-dark-border bg-dark-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-dark-text-primary">Vidéo de présentation</h3>
              {videoUrl && (
                <Button asChild size="sm" variant="outline" className="border-dark-border">
                  <a href={videoUrl} target="_blank" rel="noreferrer">
                    <FaPlay />
                    Ouvrir
                  </a>
                </Button>
              )}
            </div>
            <div className="h-96 overflow-hidden rounded-xl border border-dark-border bg-dark-bg">
              {videoUrl ? (
                <video className="h-full w-full object-cover" controls src={videoUrl} />
              ) : (
                <div
                  {...getVideoRootProps({
                    className:
                      'flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-dark-border bg-dark-bg/30 text-sm text-dark-text-secondary hover:border-blue-400 hover:text-blue-400',
                  })}
                >
                  <input {...getVideoInputProps()} />
                  <span className="rounded-full bg-blue-500/10 px-2 py-1 text-xs text-blue-400">
                    Déposez ou cliquez
                  </span>
                  <div>
                    {isUploadingVideo
                      ? 'Envoi en cours...'
                      : isVideoDragActive
                        ? 'Déposez votre vidéo'
                        : 'Importer une vidéo'}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={openVideoDialog}
                    disabled={isUploadingVideo}
                  >
                    Importer
                  </Button>
                </div>
              )}
            </div>
          </section>
        </div>
      </Main>
      <Dialog open={isDeletePerspectiveOpen} onOpenChange={setIsDeletePerspectiveOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-left">
            <DialogTitle>Supprimer ce visuel ?</DialogTitle>
            <DialogDescription>
              Cette action est definitive et retirera l'image de la galerie.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Annuler</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={handleDeletePerspective}
              disabled={deletingPerspectiveId !== null}
            >
              {deletingPerspectiveId ? 'Suppression...' : 'Supprimer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

function DvfBenchmarkSection({ programPricePerSqm }: { programPricePerSqm?: number | null }) {
  const [codeInsee, setCodeInsee] = useState('');
  const [searchCode, setSearchCode] = useState<string | null>(null);
  const { benchmark, isLoading } = useDvfBenchmarkQuery(searchCode);

  const diff = programPricePerSqm && benchmark?.medianPricePerSqm
    ? ((programPricePerSqm - benchmark.medianPricePerSqm) / benchmark.medianPricePerSqm) * 100
    : null;

  const fmt = (v: number | null | undefined) =>
    v != null
      ? new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(v)
      : '—';

  return (
    <section className="space-y-3 rounded-2xl border border-dark-border bg-dark-card p-6 shadow-sm">
      <h3 className="text-sm font-semibold text-dark-text-primary">Benchmark DVF</h3>
      <p className="text-xs text-dark-text-secondary">
        Comparez vos prix avec les ventes notariales (appartements).
      </p>

      <div className="flex gap-2">
        <input
          type="text"
          value={codeInsee}
          onChange={(e) => setCodeInsee(e.target.value)}
          placeholder="Code INSEE (ex: 75115)"
          className="flex-1 rounded-md border border-dark-border bg-dark-bg px-3 py-1.5 text-xs text-white placeholder:text-dark-text-secondary focus:border-blue-500 focus:outline-none"
        />
        <Button
          size="sm"
          variant="outline"
          className="border-dark-border text-xs text-white hover:bg-dark-border"
          disabled={codeInsee.length < 4 || isLoading}
          onClick={() => setSearchCode(codeInsee.trim())}
        >
          {isLoading ? 'Chargement...' : 'Analyser'}
        </Button>
      </div>

      {benchmark && benchmark.totalTransactions > 0 && (
        <div className="space-y-3">
          {diff !== null && (
            <div className={`flex items-center justify-between rounded-md border px-3 py-2 ${
              diff > 5 ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                : diff < -5 ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                : 'border-blue-500/30 bg-blue-500/10 text-blue-400'
            }`}>
              <span className="text-xs">Votre prix vs marché</span>
              <span className="text-sm font-bold">
                {diff > 0 ? '+' : ''}{diff.toFixed(1)}%
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <BenchmarkStat label="Prix moyen /m²" value={fmt(benchmark.averagePricePerSqm)} />
            <BenchmarkStat label="Prix médian /m²" value={fmt(benchmark.medianPricePerSqm)} />
            <BenchmarkStat label="Prix min /m²" value={fmt(benchmark.minPricePerSqm)} />
            <BenchmarkStat label="Prix max /m²" value={fmt(benchmark.maxPricePerSqm)} />
            <BenchmarkStat label="Prix moyen" value={fmt(benchmark.averagePrice)} />
            <BenchmarkStat label="Surface moyenne" value={benchmark.averageSurface ? `${benchmark.averageSurface.toFixed(0)} m²` : '—'} />
          </div>

          <div className="text-[10px] text-dark-text-secondary">
            Basé sur {benchmark.totalTransactions.toLocaleString('fr-FR')} transactions — Source : DVF (data.gouv.fr)
          </div>
        </div>
      )}

      {benchmark && benchmark.totalTransactions === 0 && (
        <div className="rounded-md border border-dashed border-white/10 px-3 py-2 text-xs text-dark-text-secondary">
          Aucune transaction trouvée pour ce code INSEE.
        </div>
      )}
    </section>
  );
}

function BenchmarkStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-dark-border bg-dark-bg/50 px-3 py-2">
      <div className="text-[10px] text-dark-text-secondary">{label}</div>
      <div className="text-sm font-semibold text-white">{value}</div>
    </div>
  );
}

const ProgramDetailsPage = () => (
  <ProgramsProvider>
    <ProgramDetails />
    <ProgramsDialogs />
  </ProgramsProvider>
);

export default ProgramDetailsPage;