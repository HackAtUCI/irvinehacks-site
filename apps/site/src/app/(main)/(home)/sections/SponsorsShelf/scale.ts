/**
 * Converts a Figma design pixel value into a length that scales with the section.
 *
 * `--u` is the size of one design pixel. It is set on the section in
 * SponsorsShelf.tsx: 1px at full desktop size, smaller on narrower screens, so the
 * whole shelf scene keeps the Figma proportions at any width.
 */
export const u = (px: number) => `calc(${px} * var(--u))`;
