interface Props {
  currentPage: number;
  lastPage: number;
  onPageChange: (page: number) => void;
}

export function CustomersPagination({ currentPage, lastPage, onPageChange }: Props) {
  if (lastPage <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-3 mt-5">
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
      >
        السابق
      </button>
      <span className="text-sm text-slate-500">
        {currentPage} / {lastPage}
      </span>
      <button
        onClick={() => onPageChange(Math.min(lastPage, currentPage + 1))}
        disabled={currentPage === lastPage}
        className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
      >
        التالي
      </button>
    </div>
  );
}
