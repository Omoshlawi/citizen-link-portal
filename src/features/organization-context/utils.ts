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
