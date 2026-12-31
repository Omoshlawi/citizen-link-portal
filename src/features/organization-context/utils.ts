/** Turns a role slug such as `front-desk` into "Front desk". */
export const roleLabel = (slug: string) => {
  const words = slug.trim().replace(/[-_]/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

/** Someone's roles arrive as one comma-separated text. */
export const parseRoles = (role: string) =>
  role
    .split(',')
    .map((slug) => slug.trim())
    .filter(Boolean);

/** The dashboard of one organization, or a page in it. */
export const organizationPath = (slug: string, page = '') =>
  page ? `/organization/${slug}/${page}` : `/organization/${slug}`;

/**
 * Where switching to another organization leads: the same section, such as its cases. A single
 * record belongs to the organization being left, so only the section is kept.
 */
export const samePageIn = (slug: string, from: string | null) => {
  const section = from?.match(/^\/organization\/[^/?#]+\/([^/?#]+)/)?.[1];
  return organizationPath(slug, section);
};
