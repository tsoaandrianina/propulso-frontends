export const slugify = (input: string): string => {
  return input
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export const ensureSlug = (input: string, fallback = 'programme'): string => {
  const slug = slugify(input);
  return slug.length > 0 ? slug : fallback;
};
