import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type {
  SupplyChainData,
  Tier,
  Company,
  Facility,
  Material,
  SupplyEdge,
  CompanyMaterial,
} from "@/data/types";

export function useSupplyChain() {
  const [data, setData] = useState<SupplyChainData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetch() {
      try {
        const [tiers, companies, facilities, materials, supplyEdges, companyMaterials] =
          await Promise.all([
            supabase.from("tiers").select("*").order("sort_order"),
            supabase.from("companies").select("*"),
            supabase.from("facilities").select("*"),
            supabase.from("materials").select("*"),
            supabase.from("supply_edges").select("*"),
            supabase.from("company_materials").select("*"),
          ]);

        const err =
          tiers.error ?? companies.error ?? facilities.error ??
          materials.error ?? supplyEdges.error ?? companyMaterials.error;
        if (err) throw err;

        setData({
          tiers: tiers.data as Tier[],
          companies: companies.data as Company[],
          facilities: facilities.data as Facility[],
          materials: materials.data as Material[],
          supplyEdges: supplyEdges.data as SupplyEdge[],
          companyMaterials: companyMaterials.data as CompanyMaterial[],
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, []);

  return { data, loading, error };
}
