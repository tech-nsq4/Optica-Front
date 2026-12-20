import { Outlet } from "react-router-dom";
import { Sidebar } from "@/super-admin/components/sidebar/Sidebar";
import { Navbar } from "@/super-admin/components/navbar/Navbar";

export function DashboardLayout() {
  return (
    <div className="flex h-screen overflow-hidden" dir="rtl" style={{ background: "#f4f6f9" }}>
      {/* Sidebar — */}
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Navbar */}
        <Navbar />

        {/* Page Content */}
        <main
          className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:w-0"
          style={{ background: "#f4f6f9", scrollbarWidth: "none" }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
