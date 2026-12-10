import { cn } from "@/shared/lib/utils";
import { AdminSidebar } from "@/admin/components/sidebar/AdminSidebar";

interface Props {
  open:    boolean;
  onClose: () => void;
}

export function MobileSidebar({ open, onClose }: Props) {
  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={cn(
          "fixed top-0 right-0 z-50 h-full w-64 bg-white border-l border-slate-200 transition-transform duration-300 ease-in-out lg:hidden",
          open ? "translate-x-0" : "translate-x-full",
        )}
        style={{ boxShadow: "4px 0 24px rgba(0,0,0,0.12)" }}
      >
        <AdminSidebar onMobileClose={onClose} />
      </div>
    </>
  );
}
