// Inline SVG icons. The redesign keeps one: the mark on a link that leaves the site, which
// tells every reader where the link goes (with hidden text beside it for screen readers).
// It is decorative (aria-hidden): the text beside it carries the meaning.

const svg = (body, size = 24, cls = 'icon') =>
  `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" ` +
  `stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ` +
  `aria-hidden="true" focusable="false">${body}</svg>`;

export const icons = {
  external: svg('<path d="M14 5h5v5M19 5l-8 8M17 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 4 18.5v-10A1.5 1.5 0 0 1 5.5 7H10"/>', 16, 'icon icon-ext'),
};
