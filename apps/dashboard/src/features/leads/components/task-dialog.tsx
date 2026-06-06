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
import { addBusinessDays, addMonths, addWeeks, format, isAfter, isSameDay, isWeekend, nextMonday, previousFriday, startOfDay, subDays, subHours, subMinutes } from 'date-fns';
import { fr } from 'date-fns/locale';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import {
  Bold,
  CalendarDays,
  CheckSquare,
  Circle,
  Clock,
  GripVertical,
  Italic,
  Image as ImageIcon,
  Link as LinkIcon,
  List,
  ListOrdered,
  Mail,
  Phone,
  Underline as UnderlineIcon,
  X,
} from 'lucide-react';
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from '@workspace/ui/components/popover';
import { Calendar } from '@workspace/ui/components/calendar';
import { MultiSelect } from '@workspace/ui/components/multi-select';
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from '@workspace/ui/components/command';
import { useUsersQuery } from '@/hooks/api/query/use-users';
import { useCreateLeadTask } from '@/hooks/api/mutation/use-create-lead-task';
import { useCreateTask } from '@/hooks/api/mutation/use-create-task';
import { useUpdateTask } from '@/hooks/api/mutation/use-update-task';
import { toast } from 'sonner';
import styles from './task-dialog.module.css';
import {
  formatAppZoneDateTimeValue,
  getAppZoneNow,
  parseApiDateToAppZoneDate,
} from '@/lib/date-time';
import type { LeadTaskResponse } from '@/features/leads/services';
import type { Task } from '@/features/tasks/data/schema';

export type TaskDialogTask = LeadTaskResponse | Task;

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leadId?: number | null;
  task?: TaskDialogTask | null;
}

const formatDateLabel = (date: Date) =>
  Number.isNaN(date.getTime()) ? '-' : format(date, 'd MMM yyyy', { locale: fr });

/** If the date falls on a weekend, move it to the next Monday */
const toNextBusinessDay = (date: Date) => (isWeekend(date) ? nextMonday(date) : date);

/** If the date falls on a weekend, move it to the previous Friday */
const toPreviousBusinessDay = (date: Date) => (isWeekend(date) ? previousFriday(date) : date);

const buildActivityDateOptions = (baseDate: Date) => {
  const in2BusinessDays = addBusinessDays(baseDate, 2);
  const in3BusinessDays = addBusinessDays(baseDate, 3);
  const in1Week = toNextBusinessDay(addWeeks(baseDate, 1));
  const in2Weeks = toNextBusinessDay(addWeeks(baseDate, 2));
  const in1Month = toNextBusinessDay(addMonths(baseDate, 1));
  const in3Months = toNextBusinessDay(addMonths(baseDate, 3));
  const in6Months = toNextBusinessDay(addMonths(baseDate, 6));
  return [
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
    {
      label: `Dans 1 semaine (${formatDateLabel(in1Week)})`,
      value: 'in-1-week',
      date: in1Week,
    },
    {
      label: `Dans 2 semaines (${formatDateLabel(in2Weeks)})`,
      value: 'in-2-weeks',
      date: in2Weeks,
    },
    {
      label: `Dans 1 mois (${formatDateLabel(in1Month)})`,
      value: 'in-1-month',
      date: in1Month,
    },
    {
      label: `Dans 3 mois (${formatDateLabel(in3Months)})`,
      value: 'in-3-months',
      date: in3Months,
    },
    {
      label: `Dans 6 mois (${formatDateLabel(in6Months)})`,
      value: 'in-6-months',
      date: in6Months,
    },
  ];
};

const reminderOptions = [
  { label: 'Aucun rappel', value: 'none' },
  { label: "À l'échéance de la tâche", value: 'at-due' },
  { label: '30 minutes avant', value: '30-min' },
  { label: '1 heure avant', value: '1-hour' },
  { label: '1 jour avant', value: '1-day' },
  { label: 'Date personnalisée', value: 'custom' },
];

const taskTypeOptions = [
  { label: 'Appel', value: 'call', icon: Phone },
  { label: 'E-mail', value: 'email', icon: Mail },
  { label: 'À faire', value: 'todo', icon: CheckSquare },
];

const priorityOptions = [
  { label: 'Aucun', value: 'none', colorClass: 'text-dark-text-secondary' },
  { label: 'Faible', value: 'low', colorClass: 'text-emerald-400' },
  { label: 'Moyen', value: 'medium', colorClass: 'text-amber-400' },
  { label: 'Élevé', value: 'high', colorClass: 'text-red-400' },
];

export function TaskDialog({ open, onOpenChange, leadId, task }: TaskDialogProps) {
  const isUpdate = !!task;
  const resolvedLeadId = task?.leadId ?? leadId ?? null;
  const [activityBaseDate, setActivityBaseDate] = useState(() => getAppZoneNow());
  const [title, setTitle] = useState('');
  const activityDateOptions = useMemo(
    () => buildActivityDateOptions(activityBaseDate),
    [activityBaseDate],
  );

  const [activityDate, setActivityDate] = useState('');
  const [customDate, setCustomDate] = useState<Date | undefined>(undefined);
  const [activityTime, setActivityTime] = useState('08:00');
  const [lastValidActivityTime, setLastValidActivityTime] = useState('08:00');
  const [reminder, setReminder] = useState(reminderOptions[0]?.value ?? '');
  const [reminderDate, setReminderDate] = useState<Date | undefined>(undefined);
  const [reminderTime, setReminderTime] = useState('08:00');
  const [lastValidReminderTime, setLastValidReminderTime] = useState('08:00');
  const [taskType, setTaskType] = useState(taskTypeOptions[2]?.value ?? 'todo');
  const [priority, setPriority] = useState(priorityOptions[0]?.value ?? 'none');
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [customDatePickerOpen, setCustomDatePickerOpen] = useState(false);
  const [reminderDatePickerOpen, setReminderDatePickerOpen] = useState(false);
  const [assignedUserIds, setAssignedUserIds] = useState<string[]>([]);
  const [activityTimePickerOpen, setActivityTimePickerOpen] = useState(false);
  const [reminderTimePickerOpen, setReminderTimePickerOpen] = useState(false);
  const { users } = useUsersQuery({ pageSize: 50 });
  const createLeadTask = useCreateLeadTask(resolvedLeadId);
  const createStandaloneTask = useCreateTask();
  const updateTask = useUpdateTask();
  const dragPointerRef = useRef<{ x: number; y: number } | null>(null);
  const dragFrameRef = useRef<number | null>(null);
  const dragPendingDeltaRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const ignoreNextPopoverCloseRef = useRef(false);
  const ignoreNextReminderPopoverCloseRef = useRef(false);
  const ignoreNextActivityTimeCloseRef = useRef(false);
  const ignoreNextReminderTimeCloseRef = useRef(false);
  const taskTitleInputRef = useRef<HTMLInputElement | null>(null);
  const activityTimeInputRef = useRef<HTMLInputElement | null>(null);
  const reminderTimeInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false);
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkNewTab, setLinkNewTab] = useState(true);
  const [linkAnchorPos, setLinkAnchorPos] = useState<{ x: number; y: number } | null>(null);

  const editorExtensions = useMemo(
    () => [
      StarterKit.configure({
        orderedList: { keepMarks: true, keepAttributes: false },
        bulletList: { keepMarks: true, keepAttributes: false },
      }),
      Underline,
      Image.configure({ inline: false }),
      Link.configure({ openOnClick: false, linkOnPaste: true, autolink: true }),
      Placeholder.configure({ placeholder: 'Notes...' }),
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

  const handleTimeChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (!digits) {
      setActivityTime('');
      return;
    }
    if (digits.length <= 2) {
      if (digits.length === 2 && Number(digits) > 23) return;
      setActivityTime(digits);
      return;
    }
    const hours = Number(digits.slice(0, 2));
    const minutes = Number(digits.slice(2));
    if (hours > 23 || minutes > 59) return;
    const nextValue = `${digits.slice(0, 2)}:${digits.slice(2)}`;
    setActivityTime(nextValue);
    if (/^([01]\d|2[0-3]):([0-5]\d)$/.test(nextValue)) {
      setLastValidActivityTime(nextValue);
    }
  };

  const handleReminderTimeChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (!digits) {
      setReminderTime('');
      return;
    }
    if (digits.length <= 2) {
      if (digits.length === 2 && Number(digits) > 23) return;
      setReminderTime(digits);
      return;
    }
    const hours = Number(digits.slice(0, 2));
    const minutes = Number(digits.slice(2));
    if (hours > 23 || minutes > 59) return;
    const nextValue = `${digits.slice(0, 2)}:${digits.slice(2)}`;
    setReminderTime(nextValue);
    if (/^([01]\d|2[0-3]):([0-5]\d)$/.test(nextValue)) {
      setLastValidReminderTime(nextValue);
    }
  };

  const normalizeTimeOnBlur = () => {
    const match = activityTime.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
    if (!match) {
      setActivityTime(lastValidActivityTime);
    }
  };

  const normalizeReminderTimeOnBlur = () => {
    const match = reminderTime.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
    if (!match) {
      setReminderTime(lastValidReminderTime);
    }
  };

  const handleActivityDateChange = (value: string) => {
    setActivityDate(value);
    if (value === 'custom') {
      setCustomDate(getAppZoneNow());
      ignoreNextPopoverCloseRef.current = true;
      setCustomDatePickerOpen(true);
      return;
    }
    const selected = activityDateOptions.find((option) => option.value === value);
    setCustomDate(selected?.date ?? getAppZoneNow());
    setCustomDatePickerOpen(false);
  };

  const handleReminderChange = (value: string) => {
    setReminder(value);
    if (value === 'custom') {
      setReminderDate(getAppZoneNow());
      ignoreNextReminderPopoverCloseRef.current = true;
      setReminderDatePickerOpen(true);
      return;
    }
    reminderTimeInputRef.current?.blur();
    setReminderDatePickerOpen(false);
  };

  const handleCustomDateTriggerPointerDown = (
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    if (activityDate !== 'custom') return;
    event.preventDefault();
    event.stopPropagation();
    ignoreNextPopoverCloseRef.current = true;
    setCustomDatePickerOpen(true);
  };

  const handleReminderDateTriggerPointerDown = (
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    if (reminder !== 'custom') return;
    event.preventDefault();
    event.stopPropagation();
    ignoreNextReminderPopoverCloseRef.current = true;
    setReminderDatePickerOpen(true);
  };

  const formatTime = (date: Date) => format(date, 'HH:mm');
  const resolveTaskTypeValue = (value?: string | null) => {
    const normalized = value?.toLowerCase().trim() ?? '';
    if (normalized === 'call' || normalized.includes('appel')) return 'call';
    if (normalized === 'email' || normalized.includes('e-mail')) return 'email';
    if (normalized === 'todo' || normalized.includes('à faire') || normalized.includes('a faire')) {
      return 'todo';
    }
    return 'todo';
  };
  const resolvePriorityValue = (value?: string | null) => {
    const normalized = value?.toLowerCase().trim() ?? '';
    if (normalized === 'low' || normalized.includes('faible')) return 'low';
    if (normalized === 'medium' || normalized.includes('moyen')) return 'medium';
    if (normalized === 'high' || normalized.includes('élev') || normalized.includes('ele')) {
      return 'high';
    }
    return 'none';
  };

  useEffect(() => {
    if (!open) {
      return;
    }
    setPosition({ x: 0, y: 0 });
    setCustomDatePickerOpen(false);
    setReminderDatePickerOpen(false);
    setLinkPopoverOpen(false);
    setLinkText('');
    setLinkUrl('');
    setLinkNewTab(true);
    if (task) {
      const scheduled = parseApiDateToAppZoneDate(task.scheduledDate) ?? getAppZoneNow();
      const reminder = parseApiDateToAppZoneDate(task.reminderDate);
      setActivityBaseDate(scheduled);
      setActivityDate('custom');
      setCustomDate(scheduled);
      setActivityTime(formatTime(scheduled));
      setLastValidActivityTime(formatTime(scheduled));
      if (reminder) {
        setReminder('custom');
        setReminderDate(reminder);
        setReminderTime(formatTime(reminder));
        setLastValidReminderTime(formatTime(reminder));
      } else {
        setReminder('none');
        setReminderDate(undefined);
        setReminderTime('08:00');
        setLastValidReminderTime('08:00');
      }
      setTaskType(resolveTaskTypeValue(task.taskType));
      setPriority(resolvePriorityValue(task.priority));
      setAssignedUserIds((task.assignedUsers ?? []).map((user) => String(user.id)));
      setTitle(task.title ?? '');
      return;
    }

    const nextBaseDate = getAppZoneNow();
    const nextOptions = buildActivityDateOptions(nextBaseDate);
    setTitle('');
    setActivityBaseDate(nextBaseDate);
    setActivityDate(nextOptions[1]?.value ?? 'custom');
    setCustomDate(nextOptions[1]?.date ?? nextBaseDate);
    setActivityTime('08:00');
    setLastValidActivityTime('08:00');
    setReminder(reminderOptions[0]?.value ?? '');
    setReminderDate(undefined);
    setReminderTime('08:00');
    setLastValidReminderTime('08:00');
    setTaskType(taskTypeOptions[2]?.value ?? 'todo');
    setPriority(priorityOptions[0]?.value ?? 'none');
    setAssignedUserIds([]);
  }, [editor, open, task]);

  useEffect(() => {
    if (!open || !editor) {
      return;
    }
    if (task) {
      editor.commands.setContent(task.content ?? '');
    } else {
      editor.commands.setContent('');
    }
  }, [editor, open, task]);

  const customDateLabel = 'Date personnalisée';
  const customDateDisplay = customDate ? formatDateLabel(customDate) : customDateLabel;

  const reminderDateLabel = reminderDate ? formatDateLabel(reminderDate) : 'Date personnalisée';

  const defaultActivityOption = activityDateOptions[1] ?? activityDateOptions[0];
  const selectedTaskType = taskTypeOptions.find((option) => option.value === taskType);
  const selectedPriority = priorityOptions.find((option) => option.value === priority);
  const activitySelectLabel = useMemo(() => {
    if (activityDate === 'custom') return customDateDisplay;
    return activityDateOptions.find((option) => option.value === activityDate)?.label;
  }, [activityDate, activityDateOptions, customDateDisplay]);
  const reminderSelectLabel = useMemo(() => {
    if (reminder === 'custom') return reminderDateLabel;
    return reminderOptions.find((option) => option.value === reminder)?.label;
  }, [reminder, reminderDateLabel]);

  const timeOptions = useMemo(
    () =>
      Array.from({ length: 96 }, (_, index) => {
        const hours = Math.floor(index / 4);
        const minutes = String((index % 4) * 15).padStart(2, '0');
        return `${String(hours).padStart(2, '0')}:${minutes}`;
      }).filter((time) => {
        const hour = parseInt(time.split(':')[0]!);
        return hour >= 8 && hour <= 19;
      }),
    [],
  );

  const assignedUserOptions = useMemo(
    () =>
      users.map((user) => {
        const label =
          [user.firstName, user.lastName].filter(Boolean).join(' ').trim() || user.email;
        return {
          label,
          value: String(user.id),
        };
      }),
    [users],
  );


  const buildDateTime = (baseDate: Date | undefined, time: string) => {
    const next = baseDate ? new Date(baseDate) : getAppZoneNow();
    const [hours, minutes] = time.split(':').map((value) => Number(value));
    if (!Number.isNaN(hours) && !Number.isNaN(minutes)) {
      next.setHours(hours, minutes, 0, 0);
    }
    return next;
  };

  const formatDateTimeForAppZone = (date: Date) =>
    formatAppZoneDateTimeValue(date);

  const resolveScheduledDate = () => {
    if (activityDate === 'custom') {
      return buildDateTime(customDate, activityTime);
    }

    const selected = activityDateOptions.find((option) => option.value === activityDate);
    return buildDateTime(selected?.date ?? customDate ?? getAppZoneNow(), activityTime);
  };

  const resolveReminderDate = (scheduledDate: Date) => {
    if (reminder === 'none') return null;
    if (reminder === 'at-due') return scheduledDate;
    let result: Date | null = null;
    if (reminder === '30-min') result = toPreviousBusinessDay(subMinutes(scheduledDate, 30));
    else if (reminder === '1-hour') result = toPreviousBusinessDay(subHours(scheduledDate, 1));
    else if (reminder === '1-day') result = toPreviousBusinessDay(subDays(scheduledDate, 1));
    else if (reminder === 'custom') result = buildDateTime(reminderDate ?? scheduledDate, reminderTime);
    if (result && result > scheduledDate) return scheduledDate;
    return result;
  };

  const scheduledDateResolved = useMemo(() => {
    if (activityDate === 'custom') {
      return buildDateTime(customDate, activityTime);
    }
    const selected = activityDateOptions.find((option) => option.value === activityDate);
    return buildDateTime(selected?.date ?? customDate ?? getAppZoneNow(), activityTime);
  }, [activityDate, activityDateOptions, customDate, activityTime]);

  const reminderTimeOptionsFiltered = useMemo(() => {
    if (!reminderDate || !isSameDay(reminderDate, scheduledDateResolved)) {
      return timeOptions;
    }
    const scheduledHour = scheduledDateResolved.getHours();
    const scheduledMinute = scheduledDateResolved.getMinutes();
    return timeOptions.filter((time) => {
      const [h, m] = time.split(':').map(Number);
      return h! < scheduledHour || (h === scheduledHour && m! <= scheduledMinute);
    });
  }, [reminderDate, scheduledDateResolved, timeOptions]);

  const resolvePriorityLabel = (value: string) => {
    if (value === 'low') return 'Faible';
    if (value === 'medium') return 'Moyen';
    if (value === 'high') return 'Élevé';
    return null;
  };

  const handleSubmitTask = () => {
    const titleValue = title.trim();
    if (!titleValue) {
      toast.error('Le titre de la tâche est requis.');
      return;
    }

    const scheduledDate = resolveScheduledDate();
    const reminderDate = resolveReminderDate(scheduledDate);
    const assignedIds = assignedUserIds
      .map((id) => Number(id))
      .filter((id) => !Number.isNaN(id));
    const resolvedTaskType = taskType || taskTypeOptions[2]?.value || 'todo';
    const resolvedPriority = resolvePriorityLabel(priority);

    const content = editor?.isEmpty ? null : editor?.getHTML();
    const payload = {
      title: titleValue,
      taskType: resolvedTaskType,
      scheduledDate: formatDateTimeForAppZone(scheduledDate),
      reminderDate: reminderDate ? formatDateTimeForAppZone(reminderDate) : null,
      priority: resolvedPriority,
      assignedUserIds: assignedIds,
      content,
    };

    if (isUpdate && task) {
      updateTask.mutate(
        { taskId: task.id, payload },
        {
          onSuccess: () => {
            toast.success('Tâche mise à jour avec succès.');
            onOpenChange(false);
          },
          onError: (error: Error) => {
            toast.error(error.message || 'Erreur lors de la mise à jour de la tâche.');
          },
        },
      );
      return;
    }

    if (resolvedLeadId) {
      createLeadTask.mutate(payload, {
        onSuccess: () => {
          toast.success('Tâche créée avec succès.');
          onOpenChange(false);
        },
        onError: (error: Error) => {
          toast.error(error.message || 'Erreur lors de la création de la tâche.');
        },
      });
    } else {
      createStandaloneTask.mutate(payload, {
        onSuccess: () => {
          toast.success('Tâche créée avec succès.');
          onOpenChange(false);
        },
        onError: (error: Error) => {
          toast.error(error.message || 'Erreur lors de la création de la tâche.');
        },
      });
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    dragPointerRef.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragPointerRef.current) return;
    const deltaX = event.clientX - dragPointerRef.current.x;
    const deltaY = event.clientY - dragPointerRef.current.y;
    dragPointerRef.current = { x: event.clientX, y: event.clientY };
    dragPendingDeltaRef.current = {
      x: dragPendingDeltaRef.current.x + deltaX,
      y: dragPendingDeltaRef.current.y + deltaY,
    };
    if (dragFrameRef.current == null) {
      dragFrameRef.current = window.requestAnimationFrame(() => {
        const { x, y } = dragPendingDeltaRef.current;
        dragPendingDeltaRef.current = { x: 0, y: 0 };
        dragFrameRef.current = null;
        setPosition((prev) => ({ x: prev.x + x, y: prev.y + y }));
      });
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    dragPointerRef.current = null;
    if (dragFrameRef.current != null) {
      window.cancelAnimationFrame(dragFrameRef.current);
      dragFrameRef.current = null;
      dragPendingDeltaRef.current = { x: 0, y: 0 };
    }
    event.currentTarget.releasePointerCapture(event.pointerId);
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-black/40" />
        <DialogPrimitive.Content
          className="fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100%-2rem)] w-[720px] max-w-[calc(100%-2rem)] flex-col rounded-lg border border-dark-border bg-dark-card text-white shadow-xl"
          style={{
            transform: `translate(-50%, -50%) translate(${position.x}px, ${position.y}px)`,
          }}
        >
          <DialogPrimitive.Title className="sr-only">
            {isUpdate ? 'Modifier une tâche' : 'Créer une tâche'}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            {isUpdate
              ? 'Modifiez le titre, la date, la priorité et les assignations de la tâche.'
              : 'Définissez le titre, la date, la priorité et les assignations de la tâche.'}
          </DialogPrimitive.Description>
          <div className="flex items-center justify-between border-b border-dark-border px-5 py-3">
            <div
              className="flex items-center gap-2 text-sm font-semibold text-white cursor-move select-none"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              role="button"
              tabIndex={0}
            >
              <GripVertical className="h-4 w-4 text-dark-text-secondary" />
              Tâche
            </div>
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

          <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-4 scrollbar-thin">
            <Input
              ref={taskTitleInputRef}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Saisissez votre tâche"
              className="h-10 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
            />

            <div className="flex flex-wrap gap-4">
              <div className="space-y-2">
                <div className="text-xs font-medium text-dark-text-secondary">Date d&apos;activité</div>
                <Popover
                  open={customDatePickerOpen}
                  onOpenChange={(nextOpen) => {
                    if (activityDate !== 'custom') return;
                    if (!nextOpen && ignoreNextPopoverCloseRef.current) {
                      ignoreNextPopoverCloseRef.current = false;
                      return;
                    }
                    setCustomDatePickerOpen(nextOpen);
                  }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Select value={activityDate} onValueChange={handleActivityDateChange}>
                      <PopoverAnchor asChild>
                        <SelectTrigger
                          className="h-9 border-dark-border bg-dark-bg text-white"
                          onPointerDown={handleCustomDateTriggerPointerDown}
                        >
                          {activitySelectLabel ? (
                            <span className="flex items-center gap-2">
                              {activityDate === 'custom' ? (
                                <CalendarDays className="h-4 w-4 text-dark-text-secondary" />
                              ) : null}
                              <span>{activitySelectLabel}</span>
                            </span>
                          ) : (
                            <SelectValue placeholder="Choisir une date" />
                          )}
                        </SelectTrigger>
                      </PopoverAnchor>
                      <SelectContent className="border-dark-border bg-dark-bg text-white">
                        {activityDateOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                        <SelectItem value="custom">{customDateLabel}</SelectItem>
                      </SelectContent>
                    </Select>
                    <Popover
                      open={activityTimePickerOpen}
                      onOpenChange={(nextOpen) => {
                        if (!nextOpen && ignoreNextActivityTimeCloseRef.current) {
                          ignoreNextActivityTimeCloseRef.current = false;
                          return;
                        }
                        setActivityTimePickerOpen(nextOpen);
                      }}
                    >
                      <PopoverTrigger asChild>
                        <div className="relative">
                          <Clock className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-text-secondary" />
                          <Input
                            ref={activityTimeInputRef}
                            value={activityTime}
                            onChange={(event) => handleTimeChange(event.target.value)}
                            onPointerDown={() => {
                              ignoreNextActivityTimeCloseRef.current = true;
                              setActivityTimePickerOpen(true);
                            }}
                            onFocus={() => setActivityTimePickerOpen(true)}
                            onBlur={normalizeTimeOnBlur}
                            placeholder="08:00"
                            inputMode="numeric"
                            maxLength={5}
                            className="h-9 w-[80px] min-w-[80px] shrink-0 border-dark-border bg-dark-bg px-3 pl-7 text-white placeholder:text-dark-text-secondary text-center tabular-nums"
                          />
                        </div>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-[140px] border-dark-border bg-dark-bg p-1 text-white"
                        align="start"
                      >
                        <Command className="bg-transparent">
                          <CommandList
                            className="max-h-[200px] overflow-y-auto"
                            onWheel={(event) => event.stopPropagation()}
                          >
                            <CommandGroup>
                              {timeOptions.map((time) => (
                                <CommandItem
                                  key={time}
                                  value={time}
                                  onSelect={() => {
                                    setActivityTime(time);
                                      setLastValidActivityTime(time);
                                    setActivityTimePickerOpen(false);
                                  }}
                                >
                                  {time}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  {activityDate === 'custom' && (
                    <PopoverContent
                      className="w-auto border-dark-border bg-dark-bg p-0 text-white"
                      align="start"
                    >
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
                        disabled={{ dayOfWeek: [0, 6] }}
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
                            if (defaultActivityOption) {
                              setActivityDate(defaultActivityOption.value);
                              setCustomDate(defaultActivityOption.date);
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

              <div className="space-y-2">
                <div className="text-xs font-medium text-dark-text-secondary">Envoyer un rappel</div>
                <Popover
                  open={reminderDatePickerOpen}
                  onOpenChange={(nextOpen) => {
                    if (reminder !== 'custom') return;
                    if (!nextOpen && ignoreNextReminderPopoverCloseRef.current) {
                      ignoreNextReminderPopoverCloseRef.current = false;
                      return;
                    }
                    setReminderDatePickerOpen(nextOpen);
                  }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Select value={reminder} onValueChange={handleReminderChange}>
                      <PopoverAnchor asChild>
                        <SelectTrigger
                          className="h-9 border-dark-border bg-dark-bg text-white"
                          onPointerDown={handleReminderDateTriggerPointerDown}
                        >
                          {reminderSelectLabel ? (
                            <span className="flex items-center gap-2">
                              {reminder === 'custom' ? (
                                <CalendarDays className="h-4 w-4 text-dark-text-secondary" />
                              ) : null}
                              <span>{reminderSelectLabel}</span>
                            </span>
                          ) : (
                            <SelectValue placeholder="Aucun rappel" />
                          )}
                        </SelectTrigger>
                      </PopoverAnchor>
                      <SelectContent className="border-dark-border bg-dark-bg text-white">
                        {reminderOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.value === 'custom' ? reminderDateLabel : option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {reminder === 'custom' && (
                      <Popover
                        open={reminderTimePickerOpen}
                        onOpenChange={(nextOpen) => {
                          if (!nextOpen && ignoreNextReminderTimeCloseRef.current) {
                            ignoreNextReminderTimeCloseRef.current = false;
                            return;
                          }
                          setReminderTimePickerOpen(nextOpen);
                        }}
                      >
                        <PopoverTrigger asChild>
                          <div className="relative">
                            <Clock className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-text-secondary" />
                            <Input
                              ref={reminderTimeInputRef}
                              value={reminderTime}
                              onChange={(event) => handleReminderTimeChange(event.target.value)}
                              onPointerDown={() => {
                                ignoreNextReminderTimeCloseRef.current = true;
                                setReminderTimePickerOpen(true);
                              }}
                              onFocus={() => setReminderTimePickerOpen(true)}
                              onBlur={normalizeReminderTimeOnBlur}
                              placeholder="08:00"
                              inputMode="numeric"
                              maxLength={5}
                              className="h-9 w-[80px] min-w-[80px] shrink-0 border-dark-border bg-dark-bg px-3 pl-7 text-white placeholder:text-dark-text-secondary text-center tabular-nums"
                            />
                          </div>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-[140px] border-dark-border bg-dark-bg p-1 text-white"
                          align="start"
                        >
                          <Command className="bg-transparent">
                            <CommandList
                              className="max-h-[200px] overflow-y-auto"
                              onWheel={(event) => event.stopPropagation()}
                            >
                              <CommandGroup>
                                {reminderTimeOptionsFiltered.map((time) => (
                                  <CommandItem
                                    key={time}
                                    value={time}
                                    onSelect={() => {
                                      setReminderTime(time);
                                      setLastValidReminderTime(time);
                                      setReminderTimePickerOpen(false);
                                    }}
                                  >
                                    {time}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    )}
                  </div>
                  {reminder === 'custom' && (
                    <PopoverContent
                      className="w-auto border-dark-border bg-dark-bg p-0 text-white"
                      align="start"
                    >
                      <Calendar
                        mode="single"
                        selected={reminderDate}
                        onSelect={(date) => {
                          if (!date) return;
                          setReminderDate(date);
                          setReminderDatePickerOpen(false);
                        }}
                        locale={fr}
                        defaultMonth={reminderDate}
                        disabled={(date) =>
                          isWeekend(date) || isAfter(startOfDay(date), startOfDay(scheduledDateResolved))
                        }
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
                            setReminderDate(today);
                            setReminderDatePickerOpen(false);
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
                            setReminder(reminderOptions[0]?.value ?? '');
                            setReminderDate(undefined);
                            setReminderDatePickerOpen(false);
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

            <div className="flex items-start gap-8">
              <div className="space-y-2">
                <div className="text-xs font-medium text-dark-text-secondary">Type de tâche</div>
                <Select value={taskType} onValueChange={setTaskType}>
                  <SelectTrigger className="h-9 border-dark-border bg-dark-bg text-white">
                    {selectedTaskType ? (
                      <span className="flex items-center gap-2">
                        <selectedTaskType.icon className="h-4 w-4 text-dark-text-secondary" />
                        <span>{selectedTaskType.label}</span>
                      </span>
                    ) : (
                      <SelectValue placeholder="À faire" />
                    )}
                  </SelectTrigger>
                  <SelectContent className="border-dark-border bg-dark-bg text-white">
                    {taskTypeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <span className="flex items-center gap-2">
                          <option.icon className="h-4 w-4 text-dark-text-secondary" />
                          <span>{option.label}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <div className="text-xs font-medium text-dark-text-secondary">Priorité</div>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger className="h-9 border-dark-border bg-dark-bg text-white">
                    {selectedPriority ? (
                      <span className="flex items-center gap-2">
                        <Circle
                          className={cn('h-3.5 w-3.5 fill-current', selectedPriority.colorClass)}
                        />
                        <span>{selectedPriority.label}</span>
                      </span>
                    ) : (
                      <SelectValue placeholder="Aucun" />
                    )}
                  </SelectTrigger>
                  <SelectContent className="border-dark-border bg-dark-bg text-white">
                    {priorityOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <span className="flex items-center gap-2">
                          <Circle
                            className={cn('h-3.5 w-3.5 fill-current', option.colorClass)}
                          />
                          <span>{option.label}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-dark-text-secondary">Activité attribuée à</div>
              <MultiSelect
                options={assignedUserOptions}
                defaultValue={assignedUserIds}
                onValueChange={setAssignedUserIds}
                placeholder="Sélectionner des utilisateurs"
                selectAllLabel="Tout sélectionner"
                selectAllCountLabel={(count) => ` - ${count} utilisateurs`}
                selectAllAriaLabel={(count) => `Tout sélectionner ${count} utilisateurs`}
                clearLabel="Effacer"
                closeLabel="Fermer"
                className="border-dark-border bg-dark-bg text-white"
                popoverClassName="bg-dark-bg text-white border border-dark-border"
                searchable
                closeOnSelect={false}
                resetOnDefaultValueChange
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-dark-text-secondary">Notes</div>
              <div
                className={cn(
                  styles.editorContainer,
                  'flex min-h-[200px] max-h-[320px] flex-col overflow-hidden rounded-lg border border-dark-border bg-dark-bg',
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
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                aria-label="Ajouter une image"
                onChange={handleImageFileChange}
              />
            </div>
          </div>

          <div className="flex items-center justify-start border-t border-dark-border px-5 py-3">
            <Button
              type="button"
              onClick={handleSubmitTask}
              disabled={createLeadTask.isPending || createStandaloneTask.isPending || updateTask.isPending}
              className="bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
            >
              {isUpdate ? 'Mettre à jour' : 'Créer'}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
