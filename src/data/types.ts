export interface Tier {
  id: string;
  name: string;
  parent_id: string | null;
  depth: number;
  sort_order: number;
}

export interface Company {
  id: string;
  name: string;
  tier_id: string;
  hq_country: string; // ISO 3166-1 alpha-2
  hq_city: string | null;
  hq_lat: number | null;
  hq_lng: number | null;
  website: string | null;
  notes: string | null;
}

export interface Facility {
  id: string;
  company_id: string;
  country: string; // ISO 3166-1 alpha-2
  city: string | null;
  lat: number | null;
  lng: number | null;
  facility_type: "manufacturing" | "R&D" | "HQ" | "office";
  notes: string | null;
}

export interface Material {
  id: string;
  name: string;
  short_name: string | null;
  category: "silicon" | "chemical" | "gas" | "equipment" | "substrate" | "other";
}

export interface SupplyEdge {
  id: string;
  supplier_id: string;
  customer_id: string;
  material_id: string | null;
  relationship_type: "sole-source" | "dual-source" | "commodity";
  is_chokepoint: boolean;
  notes: string | null;
}

export interface CompanyMaterial {
  company_id: string;
  material_id: string;
  role: "producer" | "consumer";
}

export interface SupplyChainData {
  tiers: Tier[];
  companies: Company[];
  facilities: Facility[];
  materials: Material[];
  supplyEdges: SupplyEdge[];
  companyMaterials: CompanyMaterial[];
}

// Material category colors
export const CATEGORY_COLORS: Record<Material["category"], string> = {
  silicon: "#22d3ee",    // cyan
  chemical: "#4ade80",   // green
  gas: "#a78bfa",        // purple
  equipment: "#fb923c",  // orange
  substrate: "#f472b6",  // pink
  other: "#94a3b8",      // gray
};

// Tier depth colors
export const TIER_COLORS = [
  "#78716c", // raw materials - stone
  "#84cc16", // processing - lime
  "#06b6d4", // polysilicon - cyan
  "#3b82f6", // wafers - blue
  "#8b5cf6", // specialty chemicals - violet
  "#f97316", // equipment - orange
  "#ef4444", // fabs - red
  "#d946ef", // packaging - fuchsia
  "#14b8a6", // modules - teal
];
