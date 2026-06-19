import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { MapNeighborhood } from "@/components/map/CityMap";

export function useMapData() {
  return useQuery({
    queryKey: ["map-neighborhoods"],
    queryFn: async (): Promise<MapNeighborhood[]> => {
      const [{ data: hoods }, { data: reports }] = await Promise.all([
        supabase.from("neighborhoods").select("id, slug, name, lat, lng"),
        supabase.from("reports").select("neighborhood_id, status, priority_label, support_count"),
      ]);
      if (!hoods) return [];
      return hoods.map((h) => {
        const list = (reports ?? []).filter((r) => r.neighborhood_id === h.id);
        const open = list.filter((r) => r.status !== "resolvida").length;
        const resolved = list.filter((r) => r.status === "resolvida").length;
        const critical = list.filter((r) => r.priority_label === "critica").length;
        const sum = list.reduce((acc, r) => acc + (r.support_count ?? 0), 0);
        const score = Math.min(100, open * 8 + critical * 15 + sum * 0.4 - resolved * 4);
        return {
          id: h.id,
          slug: h.slug,
          name: h.name,
          lat: Number(h.lat),
          lng: Number(h.lng),
          open,
          resolved,
          critical,
          score: Math.max(0, score),
        };
      });
    },
  });
}

export function useReports(filters?: {
  neighborhoodId?: string;
  categoryId?: string;
  status?: string;
  sort?: "recent" | "supported" | "critical";
  limit?: number;
}) {
  return useQuery({
    queryKey: ["reports", filters],
    queryFn: async () => {
      let q = supabase
        .from("reports")
        .select("*, categories(name, emoji, slug), neighborhoods(name, slug)");
      if (filters?.neighborhoodId) q = q.eq("neighborhood_id", filters.neighborhoodId);
      if (filters?.categoryId) q = q.eq("category_id", filters.categoryId);
      if (filters?.status) q = q.eq("status", filters.status as any);
      if (filters?.sort === "supported") q = q.order("support_count", { ascending: false });
      else if (filters?.sort === "critical") q = q.order("priority_score", { ascending: false });
      else q = q.order("created_at", { ascending: false });
      if (filters?.limit) q = q.limit(filters.limit);
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useNeighborhoods() {
  return useQuery({
    queryKey: ["neighborhoods"],
    queryFn: async () => {
      const { data, error } = await supabase.from("neighborhoods").select("*").order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
}
