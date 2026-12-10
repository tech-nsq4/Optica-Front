import { useQuery } from "@tanstack/react-query";
import { citiesService, areasService } from "@/super-admin/services/cities.service";

export function useCities(q = "") {
  return useQuery({
    queryKey: ["super-admin", "cities", q],
    queryFn:  () => citiesService.list(q),
    staleTime: 1000 * 60 * 10,
  });
}

export function useAreas(cityId: number) {
  return useQuery({
    queryKey: ["super-admin", "areas", cityId],
    queryFn:  () => areasService.list(cityId),
    enabled:  !!cityId,
    staleTime: 1000 * 60 * 10,
  });
}
