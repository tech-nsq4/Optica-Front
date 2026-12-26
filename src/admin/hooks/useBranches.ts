import { useQuery } from "@tanstack/react-query";
import { branchesService, type BranchesResponse } from "@/admin/services/branches.service";
import { useAppStore } from "@/shared/store/useAppStore";

export function useAdminBranches() {
  const adminUser     = useAppStore((s) => s.adminUser);
  const branchSession = useAppStore((s) => s.branchSession);

  // الموظف المقيّد ما عندوش صلاحية على /branches، وفروعه جاية مع الدخول
  const isRestricted = !!branchSession && !branchSession.all_branches;
  const ownBranches  = isRestricted ? branchSession.branches : [];

  return useQuery({
    queryKey: ["admin", "branches", adminUser?.id, ownBranches.map((b) => b.id)],
    queryFn: (): Promise<BranchesResponse> => {
      if (!isRestricted) return branchesService.list();

      return Promise.resolve({
        message: "",
        data: {
          branches: ownBranches.map((b) => ({
            id: b.id,
            code: b.code ?? "",
            name: b.name,
            phone: null,
            building_no: null,
            street: null,
            district: null,
            city: "",
            postal_code: null,
            additional_no: null,
            opening_hours: null,
            zatca_status: "",
            is_active: true,
            created_at: "",
            updated_at: "",
          })),
        },
      });
    },
    staleTime: 1000 * 60 * 10,
    enabled: !!adminUser,
  });
}