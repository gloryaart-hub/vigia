/** Joins class names. The components brought with shadcn expect it here. */
export const cn = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ')
