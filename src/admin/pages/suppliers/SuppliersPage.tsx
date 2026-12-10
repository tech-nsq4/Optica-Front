import { useSuppliers, useDeleteSupplier } from "@/admin/hooks/useSuppliers";
import { useSuppliersPage, useSupplierFilter } from "./hooks";
import {
  SupplierModal,
  SuppliersHeader,
  SuppliersSearch,
  SuppliersTable,
} from "./components";

export function SuppliersPage() {
  const { data, isLoading } = useSuppliers();
  const suppliers = data?.data.suppliers ?? [];

  const deleteMut = useDeleteSupplier();
  const page = useSuppliersPage();

  const filtered = useSupplierFilter(suppliers, page.search);

  function handleDelete(id: number) {
    if (!confirm("هل تريد حذف هذا المورد؟")) return;
    page.setDeletingId(id);
    deleteMut.mutate(id, { onSettled: () => page.setDeletingId(null) });
  }

  return (
    <div className="p-6 w-full" dir="rtl">
      {/* Header */}
      <SuppliersHeader
        suppliersCount={suppliers.length}
        onAddClick={() => page.setModal("new")}
      />

      {/* Search */}
      <SuppliersSearch search={page.search} setSearch={page.setSearch} />

      {/* Table */}
      <SuppliersTable
        suppliers={filtered}
        isLoading={isLoading}
        search={page.search}
        deletingId={page.deletingId}
        onEdit={s => page.setModal(s)}
        onDelete={handleDelete}
        onAddClick={() => page.setModal("new")}
      />

      {/* Modal */}
      {page.modal && (
        <SupplierModal
          supplier={page.modal === "new" ? null : page.modal}
          onClose={() => page.setModal(null)}
        />
      )}
    </div>
  );
}
