import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { AdminSidebar } from "@/admin/components/sidebar/AdminSidebar";
import { AdminNavbar } from "@/admin/components/navbar/AdminNavbar";
import { cn } from "@/shared/lib/utils";
import { useAppStore } from "@/shared/store/useAppStore";
import { adminAuthService } from "@/admin/services/auth.service";

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  if (h.length !== 6) return "99 102 241";
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

export function AdminLayout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const brandColor       = useAppStore(s => s.brandColor);
  const setBranchSession = useAppStore(s => s.setBranchSession);
  const rgb = hexToRgb(brandColor);

  // حدّث الـ branchSession عند كل فتح للتطبيق عشان يلتقط أي تغييرات من الـ backend
  useEffect(() => {
    adminAuthService.getBranchSession()
      .then(res => setBranchSession(res.data.branch_session))
      .catch(() => { /* تجاهل الخطأ — الـ session القديم هيفضل */ });
  }, []);

  return (
    <div
      className="flex h-screen overflow-hidden"
      dir="rtl"
      style={{
        background: "#f4f6f9",
        fontFamily: '"Careem", system-ui, sans-serif',
        "--brand":     brandColor,
        "--brand-rgb": rgb,
        "--brand-50":  `rgb(${rgb} / 0.08)`,
        "--brand-100": `rgb(${rgb} / 0.15)`,
      } as React.CSSProperties}
    >

      {/* ── Desktop Sidebar ── */}
      <aside
        className="hidden lg:flex h-screen w-64 shrink-0 flex-col bg-white border-l border-slate-200"
        style={{ boxShadow: "4px 0 16px rgba(0,0,0,0.08)" }}
      >
        <AdminSidebar />
      </aside>

      {/* ── Mobile Drawer Backdrop ── */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* ── Mobile Sidebar Drawer ── */}
      <div
        className={cn(
          "fixed top-0 right-0 z-50 h-full w-64 bg-white border-l border-slate-200 transition-transform duration-300 ease-in-out lg:hidden",
          mobileSidebarOpen ? "translate-x-0" : "translate-x-full"
        )}
        style={{ boxShadow: "4px 0 24px rgba(0,0,0,0.12)" }}
      >
        <AdminSidebar onMobileClose={() => setMobileSidebarOpen(false)} />
      </div>

      {/* ── Main Content Area ── */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminNavbar onMobileMenuClick={() => setMobileSidebarOpen(true)} />

        <main
          className="flex-1 overflow-y-auto
            [&::-webkit-scrollbar]:w-1.5
            [&::-webkit-scrollbar-track]:bg-transparent
            [&::-webkit-scrollbar-thumb]:rounded-full
            [&::-webkit-scrollbar-thumb]:bg-slate-300
            [&::-webkit-scrollbar-thumb:hover]:bg-slate-400"
          style={{ background: "#f4f6f9" }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
