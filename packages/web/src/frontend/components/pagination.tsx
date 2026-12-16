import { Btn } from "./kit";

export const PAGE_SIZE = 10;

export function pageInfo(totalItems: number, page: number) {
  const pageCount = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, page), pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;
  return { currentPage, pageCount, start };
}

export function pageItems<T>(items: T[], page: number) {
  const { currentPage, pageCount, start } = pageInfo(items.length, page);
  return {
    items: items.slice(start, start + PAGE_SIZE),
    currentPage,
    pageCount,
    start,
  };
}

export function Pagination({ page, totalItems, onPageChange }: { page: number; totalItems: number; onPageChange: (page: number) => void }) {
  const { currentPage, pageCount, start } = pageInfo(totalItems, page);
  if (totalItems === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--hk-muted)]">
      <p aria-live="polite">Showing {start + 1}–{Math.min(start + PAGE_SIZE, totalItems)} of {totalItems}</p>
      {pageCount > 1 && (
        <nav className="flex gap-2" aria-label="Pagination">
          <Btn size="sm" variant="secondary" disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>Previous</Btn>
          <span className="flex items-center px-1" aria-current="page">Page {currentPage} of {pageCount}</span>
          <Btn size="sm" variant="secondary" disabled={currentPage === pageCount} onClick={() => onPageChange(currentPage + 1)}>Next</Btn>
        </nav>
      )}
    </div>
  );
}
