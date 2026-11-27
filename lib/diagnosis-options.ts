/**
 * The fixed choices of the diagnosis form. Kept apart from the Zod schema so
 * the client form can import them without pulling in Zod or the catalogues.
 */
export const clientTypes = ["emprendedor", "pyme", "empresa", "publico", "educativa", "estudiante"] as const;
export const budgets = ["menos-2m", "2m-5m", "5m-15m", "mas-15m", "sin-definir"] as const;
export const timelines = ["urgente", "1-3m", "3-6m", "explorando"] as const;
export const channels = ["whatsapp", "email", "llamada"] as const;
