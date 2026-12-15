import { useQuery } from "@tanstack/react-query";
import { signupService } from "@/admin/services/signup.service";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface City {
  id: number;
  name: string;
  name_ar: string;
  slug: string;
  is_active: boolean;
  sort: number;
  areas_count: number;
}

export interface Area {
  id: number;
  city_id: number;
  name: string;
  name_ar: string;
  slug: string;
  is_active: boolean;
  sort: number;
}

export interface CitiesResponse {
  message: string;
  data: { cities: City[] };
}

export interface AreasResponse {
  message: string;
  data: { areas: Area[] };
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

export function useCities(q = "") {
  return useQuery({
    queryKey: ["signup", "cities", q],
    queryFn: () => signupService.getCities(q),
    staleTime: 1000 * 60 * 10, // 10 دقائق
  });
}

export function useAreas(cityId: number | null) {
  return useQuery({
    queryKey: ["signup", "areas", cityId],
    queryFn: () => signupService.getAreas(cityId!),
    enabled: !!cityId,
    staleTime: 1000 * 60 * 10, // 10 دقائق
  });
}
