const APP_TIMEZONE = 'Europe/Paris';
const LOCALE = 'fr-FR';

const ISO_TZ_PATTERN = /[zZ]|[+-]\d{2}:\d{2}$/;

const buildPartsMap = (parts: Intl.DateTimeFormatPart[]) =>
  Object.fromEntries(
    parts
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value]),
  );

const getTimeParts = (
  date: Date,
  {
    withWeekday = false,
    monthFormat = '2-digit',
  }: { withWeekday?: boolean; monthFormat?: '2-digit' | 'long' } = {},
) => {
  const formatter = new Intl.DateTimeFormat(LOCALE, {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: monthFormat,
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    ...(withWeekday ? { weekday: 'long' } : {}),
  });

  return buildPartsMap(formatter.formatToParts(date));
};

const parseLocalDateTime = (value: string) => {
  const match = value.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/,
  );
  if (!match) return undefined;
  const [, year, month, day, hour = '00', minute = '00', second = '00'] = match;
  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
    0,
  );
};

export const toAppZoneDate = (date: Date) => {
  const parts = getTimeParts(date, { monthFormat: '2-digit' });
  return new Date(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
    0,
  );
};

export const getAppZoneNow = () => toAppZoneDate(new Date());

export const parseApiDateToAppZoneDate = (value?: string | null) => {
  if (!value) return undefined;
  if (ISO_TZ_PATTERN.test(value)) {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return undefined;
    return toAppZoneDate(parsed);
  }
  return parseLocalDateTime(value);
};

export const formatAppZoneDateTimeValue = (date: Date) => {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day}T${hour}:${minute}:${second}`;
};

export const formatAppZoneDateTimeLabel = (value?: string | null) => {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  const parts = getTimeParts(parsed, { monthFormat: 'long' });
  return `${parts.day} ${parts.month} ${parts.year} à ${parts.hour}:${parts.minute}`;
};

export const formatAppZoneWeekdayLabel = (value?: string | null) => {
  if (!value) return value ?? null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  const parts = getTimeParts(parsed, { withWeekday: true, monthFormat: 'long' });
  return `${parts.weekday} à ${parts.hour}h${parts.minute}`;
};
