/**
 * Items shown per page by paginated lists.
 *
 * Single source of truth: every handler slices by this constant and
 * every `Pagination` call site passes it as `pageSize`, so the
 * "one full page or nothing" rule in the shared component always
 * means the same 12 items.
 */
export const PAGE_SIZE = 12;
