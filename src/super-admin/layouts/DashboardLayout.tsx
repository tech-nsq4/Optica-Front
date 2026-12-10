import { Outlet } from "react-router-dom";
import { Sidebar } from "@/super-admin/components/sidebar/Sidebar";
import { Navbar } from "@/super-admin/components/navbar/Navbar";

export function DashboardLayout() {
  return (
    <div className="flex h-screen overflow-hidden" dir="rtl" style={{ background: "#f4f6f9" }}>
      {/* Sidebar — يمين */}
      <Sidebar />

      {/* المحتوى — يسار */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Navbar */}
        <Navbar />

        {/* Page Content */}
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
