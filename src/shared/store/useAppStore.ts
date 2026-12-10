import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AdminUser } from "@/super-admin/services/auth.service";
import type { SubscriberUser } from "@/admin/services/auth.service";

// ─── State ────────────────────────────────────────────────────────────────────

interface AppState {
  // UI
  theme: "light" | "dark" | "system";
  sidebarOpen: boolean;
  brandColor: string;

  // Super Admin Auth
  token: string | null;
  user: AdminUser | null;

  // Admin (Subscriber) Auth — مفصول تماماً عن Super Admin
  adminToken: string | null;
  adminUser: SubscriberUser | null;

  // Admin: Selected Branch
  selectedBranchId: number | null;

  // UI Actions
  setTheme: (theme: AppState["theme"]) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setBrandColor: (color: string) => void;

  // Super Admin Auth Actions
  setAuth: (token: string, user: AdminUser) => void;
  clearAuth: () => void;

  // Admin Auth Actions
  setAdminAuth: (token: string, user: SubscriberUser) => void;
  clearAdminAuth: () => void;

  // Admin Branch Actions
  setSelectedBranch: (branchId: number | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // UI defaults
      theme: "system",
      sidebarOpen: true,
      brandColor: "#6366f1",

      // Super Admin Auth defaults
      token: null,
      user: null,

      // Admin Auth defaults
      adminToken: null,
      adminUser: null,

      // Admin Branch default
      selectedBranchId: null,

      // UI Actions
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setBrandColor: (color) => set({ brandColor: color }),

      // Super Admin Auth Actions
      setAuth: (token, user) => set({ token, user }),
      clearAuth: () => set({ token: null, user: null }),

      // Admin Auth Actions
      setAdminAuth: (token, user) => set({ adminToken: token, adminUser: user }),
      clearAdminAuth: () => set({ adminToken: null, adminUser: null, selectedBranchId: null }),

      // Admin Branch Actions
      setSelectedBranch: (branchId) => set({ selectedBranchId: branchId }),
    }),
    {
      name: "opticflow-app-store",
      partialize: (state) => ({
        theme: state.theme,
        brandColor: state.brandColor,
        token: state.token,
        user: state.user,
        adminToken: state.adminToken,
        adminUser: state.adminUser,
        selectedBranchId: state.selectedBranchId,
      }),
    }
  )
);
