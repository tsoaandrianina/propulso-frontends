"use client";

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Dialog, DialogOverlay, DialogPortal } from '@workspace/ui/components/dialog';
import { Button } from '@workspace/ui/components/button';
import { Checkbox } from '@workspace/ui/components/checkbox';
import { Input } from '@workspace/ui/components/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select';
import { cn } from '@workspace/ui/lib/utils';
import { useEffect, useMemo, useRef, useState } from 'react';
import { addBusinessDays, addDays, addMonths, addWeeks, format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import {
  Bold,
  Italic,
  Image as ImageIcon,
  Link as LinkIcon,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Underline as UnderlineIcon,
  X,
} from 'lucide-react';
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '@workspace/ui/components/popover';
import { Calendar } from '@workspace/ui/components/calendar';
import { useCreateLeadNote } from '@/hooks/api/mutation/use-create-lead-note';
import styles from './task-dialog.module.css';
import { formatAppZoneDateTimeValue, getAppZoneNow } from '@/lib/date-time';
import { toast } from 'sonner';

interface NoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leadId?: number | null;
  leadName?: string;
}

const formatDateLabel = (date: Date) =>
  Number.isNaN(date.getTime()) ? '-' : format(date, 'EEEE d MMM yyyy', { locale: fr });

const buildFollowUpOptions = (baseDate: Date) => {
  const today = baseDate;
  const tomorrow = addDays(baseDate, 1);
  const in2BusinessDays = addBusinessDays(baseDate, 2);
  const in3BusinessDays = addBusinessDays(baseDate, 3);
  const in1Week = addWeeks(baseDate, 1);
  const in2Weeks = addWeeks(baseDate, 2);
  const in1Month = addMonths(baseDate, 1);
  const in3Months = addMonths(baseDate, 3);
  const in6Months = addMonths(baseDate, 6);
  return [
    { label: `Aujourd'hui (${formatDateLabel(today)})`, value: 'today', date: today },
    { label: `Demain (${formatDateLabel(tomorrow)})`, value: 'tomorrow', date: tomorrow },
    {
      label: `Dans 2 jours ouvrables (${formatDateLabel(in2BusinessDays)})`,
      value: 'in-2-business-days',
      date: in2BusinessDays,
    },
    {
      label: `Dans 3 jours ouvrables (${formatDateLabel(in3BusinessDays)})`,
      value: 'in-3-business-days',
      date: in3BusinessDays,
    },
    { label: `Dans 1 semaine (${formatDateLabel(in1Week)})`, value: 'in-1-week', date: in1Week },
    {
      label: `Dans 2 semaines (${formatDateLabel(in2Weeks)})`,
      value: 'in-2-weeks',
      date: in2Weeks,
    },
    { label: `Dans 1 mois (${formatDateLabel(in1Month)})`, value: 'in-1-month', date: in1Month },
    {
      label: `Dans 3 mois (${formatDateLabel(in3Months)})`,
      value: 'in-3-months',
      date: in3Months,
    },
    { label: `Dans 6 mois (${formatDateLabel(in6Months)})`, value: 'in-6-months', date: in6Months },
  ];
};

const taskTypeOptions = [
  { label: 'À faire', value: 'todo' },
  { label: 'E-mail', value: 'email' },
  { label: 'Appel', value: 'call' },
];

export function NoteDialog({ open, onOpenChange, leadId, leadName }: NoteDialogProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [createTask, setCreateTask] = useState(false);
  const [taskType, setTaskType] = useState(taskTypeOptions[0]?.value ?? 'todo');
  const [followUpBaseDate, setFollowUpBaseDate] = useState(() => getAppZoneNow());
  const [followUpDate, setFollowUpDate] = useState('today');
  const [customDate, setCustomDate] = useState<Date | undefined>(undefined);
  const [customDatePickerOpen, setCustomDatePickerOpen] = useState(false);
  const ignoreNextPopoverCloseRef = useRef(false);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false);
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkNewTab, setLinkNewTab] = useState(true);
  const [linkAnchorPos, setLinkAnchorPos] = useState<{ x: number; y: number } | null>(null);
  const createNote = useCreateLeadNote(leadId);

  const followUpOptions = useMemo(
    () => buildFollowUpOptions(followUpBaseDate),
    [followUpBaseDate],
  );

  const editorExtensions = useMemo(
    () => [
      StarterKit.configure({
        orderedList: { keepMarks: true, keepAttributes: false },
        bulletList: { keepMarks: true, keepAttributes: false },
      }),
      Underline,
      Image.configure({ inline: false }),
      Link.configure({ openOnClick: false, linkOnPaste: true, autolink: true }),
      Placeholder.configure({ placeholder: 'Commencez à écrire pour laisser une note...' }),
    ],
    [],
  );

  const editorProps = useMemo(
    () => ({
      attributes: {
        class: cn(styles.editorContent, styles.editorContentFill, 'flex-1 min-h-0'),
      },
    }),
    [],
  );

  const editor = useEditor({
    extensions: editorExtensions,
    content: '',
    editorProps,
    shouldRerenderOnTransaction: false,
  });

  useEffect(() => {
    if (open) {
      const now = getAppZoneNow();
      const options = buildFollowUpOptions(now);
      setIsExpanded(false);
      setCreateTask(false);
      setTaskType(taskTypeOptions[0]?.value ?? 'todo');
      setFollowUpBaseDate(now);
      setFollowUpDate(options[0]?.value ?? 'today');
      setCustomDate(options[0]?.date ?? now);
      setCustomDatePickerOpen(false);
      setLinkPopoverOpen(false);
      setLinkText('');
      setLinkUrl('');
      setLinkNewTab(true);
      editor?.commands.setContent('');
    }
  }, [editor, open]);

  const customDateLabel = customDate ? formatDateLabel(customDate) : 'Date personnalisée';
  const followUpSelectLabel = useMemo(() => {
    if (followUpDate === 'custom') return customDateLabel;
    return followUpOptions.find((option) => option.value === followUpDate)?.label;
  }, [followUpDate, followUpOptions, customDateLabel]);

  const handleFollowUpChange = (value: string) => {
    setFollowUpDate(value);
    if (value === 'custom') {
      setCustomDate(getAppZoneNow());
      ignoreNextPopoverCloseRef.current = true;
      setCustomDatePickerOpen(true);
      return;
    }
    const selected = followUpOptions.find((option) => option.value === value);
    setCustomDate(selected?.date ?? getAppZoneNow());
    setCustomDatePickerOpen(false);
  };

  const handleCustomDateTriggerPointerDown = (
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    if (followUpDate !== 'custom') return;
    event.preventDefault();
    event.stopPropagation();
    ignoreNextPopoverCloseRef.current = true;
    setCustomDatePickerOpen(true);
  };

  const toolbarButtonClass = (active: boolean) =>
    cn(
      'rounded p-1.5 transition-colors',
      active ? 'bg-dark-border text-white' : 'text-dark-text-secondary hover:text-white',
    );

  const ToolbarButton = ({
    onClick,
    active,
    label,
    children,
  }: {
    onClick: () => void;
    active: boolean;
    label: string;
    children: React.ReactNode;
  }) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={toolbarButtonClass(active)}
      onMouseDown={(event) => {
        event.preventDefault();
        onClick();
      }}
    >
      {children}
    </button>
  );

  const handleInsertImage = () => {
    imageInputRef.current?.click();
  };

  const handleImageFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : null;
      if (!src) return;
      editor?.chain().focus().setImage({ src }).run();
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const openLinkPopover = () => {
    if (!editor) return;
    const existingLink = editor.getAttributes('link');
    const selectedText = editor.state.doc.textBetween(
      editor.state.selection.from,
      editor.state.selection.to,
      ' ',
    );
    setLinkText(selectedText);
    setLinkUrl((existingLink?.href as string) ?? '');
    setLinkNewTab(existingLink?.target === '_blank' || !existingLink?.target);
    const { from } = editor.state.selection;
    const coords = editor.view.coordsAtPos(from);
    setLinkAnchorPos({ x: coords.left, y: coords.bottom });
    setLinkPopoverOpen(true);
  };

  const applyLink = () => {
    if (!editor) return;
    const href = linkUrl.trim();
    if (!href) {
      setLinkPopoverOpen(false);
      return;
    }
    const target = linkNewTab ? '_blank' : undefined;
    const rel = linkNewTab ? 'noopener noreferrer' : undefined;
    if (editor.state.selection.empty) {
      const text = linkText.trim() || href;
      editor
        .chain()
        .focus()
        .insertContent({
          type: 'text',
          text,
          marks: [
            {
              type: 'link',
              attrs: { href, target, rel },
            },
          ],
        })
        .run();
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href, target, rel }).run();
    }
    setLinkPopoverOpen(false);
  };

  const handleEditorClick = (event: React.MouseEvent) => {
    if (!editor) return;
    const target = event.target as HTMLElement;
    const link = target.closest('a');
    if (!link) return;
    event.preventDefault();
    event.stopPropagation();
    const href = link.getAttribute('href') ?? '';
    const targetAttr = link.getAttribute('target');
    const pos = editor.view.posAtDOM(link, 0);
    if (pos != null) {
      editor.chain().focus().setTextSelection({ from: pos, to: pos }).extendMarkRange('link').run();
    }
    const selectedText = editor.state.doc.textBetween(
      editor.state.selection.from,
      editor.state.selection.to,
      ' ',
    );
    setLinkText(selectedText);
    setLinkUrl(href);
    setLinkNewTab(targetAttr === '_blank' || !targetAttr);
    const { from } = editor.state.selection;
    const coords = editor.view.coordsAtPos(from);
    setLinkAnchorPos({ x: coords.left, y: coords.bottom });
    setLinkPopoverOpen(true);
  };

  const resolveFollowUpDate = () => {
    if (followUpDate === 'custom') {
      return customDate ?? getAppZoneNow();
    }
    const selected = followUpOptions.find((option) => option.value === followUpDate);
    return selected?.date ?? customDate ?? getAppZoneNow();
  };

  const buildTaskTitle = () => {
    const text = editor?.getText({ blockSeparator: '\n' }).trim() ?? '';
    const firstLine = text.split('\n').find((line) => line.trim() !== '');
    return firstLine?.trim() || 'Suivi note';
  };

  const handleCreateNote = async () => {
    if (!leadId) {
      toast.error('Lead introuvable pour créer une note.');
      return;
    }
    if (!editor || editor.isEmpty) {
      toast.error('La note est vide.');
      return;
    }
    const content = editor.getHTML();
    try {
      let scheduledDateValue: string | undefined;
      if (createTask) {
        const scheduledBase = resolveFollowUpDate();
        const scheduledDate = new Date(scheduledBase);
        scheduledDate.setHours(8, 0, 0, 0);
        scheduledDateValue = formatAppZoneDateTimeValue(scheduledDate);
      }

      await createNote.mutateAsync({
        content,
        createTask,
        taskTitle: createTask ? buildTaskTitle() : undefined,
        taskType: createTask ? taskType : undefined,
        scheduledDate: createTask ? scheduledDateValue : undefined,
      });

      toast.success('Note créée avec succès.');
      onOpenChange(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur lors de la création.';
      toast.error(message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-black/40" />
        <DialogPrimitive.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100%-2rem)] w-[760px] max-w-[calc(100%-2rem)] flex-col rounded-lg border border-dark-border bg-dark-card text-white shadow-xl',
            isExpanded && 'h-[90vh] w-[95vw] max-h-[90vh] max-w-[95vw]',
          )}
          style={{ transform: 'translate(-50%, -50%)' }}
        >
          <DialogPrimitive.Title className="sr-only">Créer une note</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Rédigez une note et planifiez un suivi si nécessaire.
          </DialogPrimitive.Description>
          <div className="flex items-center justify-between border-b border-dark-border px-5 py-3">
            <div className="text-sm font-semibold text-white">Note</div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="rounded p-1 text-dark-text-secondary transition-colors hover:text-white"
                aria-label={isExpanded ? 'Réduire' : 'Agrandir'}
                onClick={() => setIsExpanded((prev) => !prev)}
              >
                {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <DialogPrimitive.Close asChild>
                <button
                  type="button"
                  className="rounded p-1 text-dark-text-secondary transition-colors hover:text-white"
                  aria-label="Fermer"
                >
                  <X className="h-4 w-4" />
                </button>
              </DialogPrimitive.Close>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-4 px-5 py-4">
            <div className="text-xs text-dark-text-secondary">
              Pour <span className="font-medium text-white ml-0.5">{leadName || 'ce lead'}</span>
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-2">
              <div
                className={cn(
                  styles.editorContainer,
                  'flex min-h-[260px] flex-1 flex-col overflow-hidden rounded-lg border border-dark-border bg-dark-bg',
                )}
              >
                <div className="flex-1 min-h-0 overflow-y-auto">
                  <EditorContent editor={editor} onClick={handleEditorClick} />
                </div>
                <div className="mt-auto flex items-center justify-between px-2 py-1">
                  <div className="flex items-center gap-1">
                    <ToolbarButton
                      label="Gras"
                      active={!!editor?.isActive('bold')}
                      onClick={() => editor?.chain().focus().toggleBold().run()}
                    >
                      <Bold className="h-4 w-4" />
                    </ToolbarButton>
                    <ToolbarButton
                      label="Italique"
                      active={!!editor?.isActive('italic')}
                      onClick={() => editor?.chain().focus().toggleItalic().run()}
                    >
                      <Italic className="h-4 w-4" />
                    </ToolbarButton>
                    <ToolbarButton
                      label="Souligné"
                      active={!!editor?.isActive('underline')}
                      onClick={() => editor?.chain().focus().toggleUnderline().run()}
                    >
                      <UnderlineIcon className="h-4 w-4" />
                    </ToolbarButton>
                    <div className="h-4 w-px bg-slate-200" />
                    <ToolbarButton
                      label="Liste à puces"
                      active={!!editor?.isActive('bulletList')}
                      onClick={() => editor?.chain().focus().toggleBulletList().run()}
                    >
                      <List className="h-4 w-4" />
                    </ToolbarButton>
                    <ToolbarButton
                      label="Liste ordonnée"
                      active={!!editor?.isActive('orderedList')}
                      onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                    >
                      <ListOrdered className="h-4 w-4" />
                    </ToolbarButton>
                    <ToolbarButton
                      label="Insérer une image"
                      active={false}
                      onClick={handleInsertImage}
                    >
                      <ImageIcon className="h-4 w-4" />
                    </ToolbarButton>
                    <Popover
                      open={linkPopoverOpen}
                      onOpenChange={(nextOpen) => {
                        setLinkPopoverOpen(nextOpen);
                        if (!nextOpen) {
                          setLinkAnchorPos(null);
                        }
                      }}
                    >
                      {linkAnchorPos ? (
                        <PopoverAnchor asChild>
                          <span
                            aria-hidden
                            style={{
                              position: 'fixed',
                              left: linkAnchorPos.x,
                              top: linkAnchorPos.y,
                              width: 1,
                              height: 1,
                            }}
                          />
                        </PopoverAnchor>
                      ) : null}
                      <PopoverTrigger asChild>
                        <div>
                          <ToolbarButton
                            label="Insérer un lien"
                            active={!!editor?.isActive('link')}
                            onClick={openLinkPopover}
                          >
                            <LinkIcon className="h-4 w-4" />
                          </ToolbarButton>
                        </div>
                      </PopoverTrigger>
                      <PopoverContent
                        align="start"
                        sideOffset={6}
                        className="w-[320px] border-dark-border bg-dark-bg p-4 text-white"
                      >
                        <div className="flex items-center justify-between text-sm font-semibold text-white">
                          <span>Modifier le lien</span>
                          {linkUrl ? (
                            <a
                              href={linkUrl}
                              target={linkNewTab ? '_blank' : undefined}
                              rel={linkNewTab ? 'noopener noreferrer' : undefined}
                              className="text-xs font-medium text-blue-300 hover:text-blue-200"
                            >
                              Visiter le lien
                            </a>
                          ) : null}
                        </div>
                        <div className="mt-3 space-y-3 text-xs text-dark-text-secondary">
                          <div className="space-y-2">
                            <div>Texte du lien</div>
                            <Input
                              value={linkText}
                              onChange={(event) => setLinkText(event.target.value)}
                              placeholder="Texte du lien"
                              className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
                            />
                          </div>
                          <div className="space-y-2">
                            <div>URL</div>
                            <Input
                              value={linkUrl}
                              onChange={(event) => setLinkUrl(event.target.value)}
                              placeholder="https://"
                              className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
                            />
                          </div>
                          <label className="flex items-center gap-2 text-white">
                            <Checkbox
                              checked={linkNewTab}
                              onCheckedChange={(value) => setLinkNewTab(value === true)}
                              className="border-dark-border bg-dark-bg/40"
                            />
                            <span>Ouvrir dans un nouvel onglet</span>
                          </label>
                          <div className="flex items-center justify-end gap-2 pt-2">
                            <button
                              type="button"
                              className="mr-auto text-xs font-medium text-blue-300 hover:text-blue-200"
                              onClick={() => {
                                editor?.chain().focus().extendMarkRange('link').unsetLink().run();
                                setLinkPopoverOpen(false);
                              }}
                            >
                              Supprimer le lien
                            </button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="border-dark-border bg-dark-bg text-white hover:bg-dark-bg/70"
                              onClick={() => setLinkPopoverOpen(false)}
                            >
                              Annuler
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              className="bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
                              onClick={applyLink}
                            >
                              Appliquer
                            </Button>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              </div>
            </div>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageFileChange}
            />

            <div className="flex flex-wrap items-center gap-3 text-xs text-white">
              <label className="flex items-center gap-2">
                <Checkbox
                  checked={createTask}
                  onCheckedChange={(value) => setCreateTask(value === true)}
                  className="border-dark-border bg-dark-bg/40"
                />
                <span>Créer une tâche</span>
              </label>
              <Select value={taskType} onValueChange={setTaskType} disabled={!createTask}>
                <SelectTrigger className="h-8 border-dark-border bg-dark-bg text-white disabled:opacity-50">
                  <SelectValue placeholder="À faire" />
                </SelectTrigger>
                <SelectContent className="border-dark-border bg-dark-bg text-white">
                  {taskTypeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className={cn(!createTask && 'text-dark-text-secondary')}>pour un suivi dans</span>
              <Popover
                open={customDatePickerOpen}
                onOpenChange={(nextOpen) => {
                  if (followUpDate !== 'custom') return;
                  if (!nextOpen && ignoreNextPopoverCloseRef.current) {
                    ignoreNextPopoverCloseRef.current = false;
                    return;
                  }
                  setCustomDatePickerOpen(nextOpen);
                }}
              >
                <Select value={followUpDate} onValueChange={handleFollowUpChange} disabled={!createTask}>
                  <PopoverAnchor asChild>
                    <SelectTrigger
                      className="h-8 border-dark-border bg-dark-bg text-white disabled:opacity-50"
                      onPointerDown={handleCustomDateTriggerPointerDown}
                    >
                      {followUpSelectLabel ? (
                        <span>{followUpSelectLabel}</span>
                      ) : (
                        <SelectValue placeholder="Choisir une date" />
                      )}
                    </SelectTrigger>
                  </PopoverAnchor>
                  <SelectContent className="border-dark-border bg-dark-bg text-white">
                    {followUpOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                    <SelectItem value="custom">Date personnalisée</SelectItem>
                  </SelectContent>
                </Select>
                {followUpDate === 'custom' && (
                  <PopoverContent className="w-auto border-dark-border bg-dark-bg p-0 text-white" align="start">
                    <Calendar
                      mode="single"
                      selected={customDate}
                      onSelect={(date) => {
                        if (!date) return;
                        setCustomDate(date);
                        setCustomDatePickerOpen(false);
                      }}
                      locale={fr}
                      defaultMonth={customDate}
                      initialFocus
                    />
                    <div className="flex items-center justify-between border-t border-dark-border px-3 py-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-dark-border bg-dark-bg text-white hover:bg-dark-bg/70"
                        onClick={() => {
                          const today = getAppZoneNow();
                          setCustomDate(today);
                          setCustomDatePickerOpen(false);
                        }}
                      >
                        Aujourd&apos;hui
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-dark-border bg-dark-bg text-white hover:bg-dark-bg/70"
                        onClick={() => {
                          const defaultOption = followUpOptions[0];
                          if (defaultOption) {
                            setFollowUpDate(defaultOption.value);
                            setCustomDate(defaultOption.date);
                          }
                          setCustomDatePickerOpen(false);
                        }}
                      >
                        Effacer
                      </Button>
                    </div>
                  </PopoverContent>
                )}
              </Popover>
            </div>
          </div>

          <div className="flex items-center justify-start border-t border-dark-border px-5 py-3">
            <Button
              type="button"
              onClick={handleCreateNote}
              disabled={createNote.isPending}
              className="bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
            >
              {createNote.isPending ? 'Création...' : 'Créer une note'}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
