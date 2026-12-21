import { api } from "@/shared/services/api";

export interface Branch {
  id: number;
  code: string;
  name: string;
  phone: string | null;
  building_no: string | null;
  street: string | null;
  district: string | null;
  city: string;
  postal_code: string | null;
  additional_no: string | null;
  opening_hours: string | null;
  zatca_status: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BranchesResponse {
  message: string;
  data: { branches: Branch[] };
}

export const branchesService = {
  list: () => api.get<BranchesResponse>("subscriber/branches"),
};
