import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SubscriberUser, BranchSession } from "@/admin/services/auth.service";


interface AdminUser {
  id: number;
  name: string;
  email: string;
  [key: string]: unknown;
}

// ─── State ────────────────────────────────────────────────────────────────────

interface AppState {
  // UI
  theme: "light" | "dark" | "system";
  sidebarOpen: boolean;
  brandColor: string;

  // Super Admin Auth
  token: string | null;
  user: AdminUser | null;

  // Admin Auth
  adminToken: string | null;
  adminUser: SubscriberUser | null;
  branchSession: BranchSession | null;

  // Admin: Selected Branch (للمالك وall_branches — للفلترة فقط)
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
  setAdminAuth: (token: string, user: SubscriberUser, session: BranchSession) => void;
  setBranchSession: (session: BranchSession) => void;
  clearAdminAuth: () => void;

  // Admin Branch Actions (للفلترة — مالك / all_branches)
  setSelectedBranch: (branchId: number | null) => void;
}


const branchFor = (session: BranchSession, current: number | null) =>
  session.all_branches || session.is_system_admin
    ? current
    : session.working_branch?.id ?? null;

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
      branchSession: null,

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
      setAdminAuth: (token, user, session) =>
        set({
          adminToken: token,
          adminUser: user,
          branchSession: session,
          selectedBranchId: branchFor(session, null),
        }),
      setBranchSession: (session) =>
        set((state) => ({
          branchSession: session,
          selectedBranchId: branchFor(session, state.selectedBranchId),
        })),
      clearAdminAuth: () =>
        set({ adminToken: null, adminUser: null, branchSession: null, selectedBranchId: null }),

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
        branchSession: state.branchSession,
        selectedBranchId: state.selectedBranchId,
      }),
    }
  )
);