export const maxLinks = 12;

export function validDestination(value) {
  if (typeof value !== 'string' || value.length > 500 || !/^https?:\/\/[^/]/i.test(value) || /[\s\\\u0000-\u001f\u007f]/.test(value)) return false;
  try {
    const url = new URL(value);
    return !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function validLink(link) {
  return !!link && typeof link.id === 'string' && /^[a-zA-Z0-9-]{1,100}$/.test(link.id)
    && typeof link.label === 'string' && !!link.label.trim() && link.label.length <= 60
    && validDestination(link.url) && Object.keys(link).length === 3;
}

// Old projects keep their single URL until the editor changes their links.
export function projectLinks(project, websiteLabel = 'Website') {
  if (Array.isArray(project.links)) return project.links;
  return project.url ? [{ id: 'website', label: websiteLabel, url: project.url }] : [];
}
