import { useMemo } from "react";
import dagre from "@dagrejs/dagre";
import type { SupplyChainData, Material, Company, Tier } from "@/data/types";
import { TIER_COLORS } from "@/data/types";
import { useAppStore } from "@/lib/store";

export interface CompanyNodeData extends Record<string, unknown> {
  label: string;
  company: Company;
  materials: Material[];
  countryCode: string;
  isChokepoint: boolean;
  tierColor: string;
}

export interface GroupNodeData extends Record<string, unknown> {
  label: string;
  tier: Tier;
  companyCount: number;
  tierColor: string;
}

export interface GraphNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: CompanyNodeData | GroupNodeData;
  parentId?: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  data: { materialCategory?: string; isChokepoint?: boolean; isFacilityLink?: boolean };
}

export function useGraphLayout(data: SupplyChainData | null) {
  const expandedGroupIds = useAppStore((s) => s.expandedGroupIds);

  return useMemo(() => {
    if (!data) return { nodes: [] as GraphNode[], edges: [] as GraphEdge[] };

    const nodes: GraphNode[] = [];
    const edges: GraphEdge[] = [];

    const materialMap = new Map(data.materials.map((m) => [m.id, m]));

    // Build tier hierarchy
    const topTiers = data.tiers.filter((t) => !t.parent_id);
    const childTiers = new Map<string, Tier[]>();
    for (const t of data.tiers) {
      if (t.parent_id) {
        const siblings = childTiers.get(t.parent_id) ?? [];
        siblings.push(t);
        childTiers.set(t.parent_id, siblings);
      }
    }

    // Companies per tier
    const companiesByTier = new Map<string, Company[]>();
    for (const c of data.companies) {
      const list = companiesByTier.get(c.tier_id) ?? [];
      list.push(c);
      companiesByTier.set(c.tier_id, list);
    }

    // Materials per company
    const materialsByCompany = new Map<string, Material[]>();
    for (const cm of data.companyMaterials) {
      if (cm.role === "producer") {
        const mat = materialMap.get(cm.material_id);
        if (mat) {
          const list = materialsByCompany.get(cm.company_id) ?? [];
          list.push(mat);
          materialsByCompany.set(cm.company_id, list);
        }
      }
    }

    // Chokepoint companies
    const chokepointCompanyIds = new Set(
      data.supplyEdges.filter((e) => e.is_chokepoint).map((e) => e.supplier_id)
    );

    // Add tier group nodes
    function addTierNodes(tiers: Tier[], parentId?: string) {
      for (const tier of tiers) {
        const children = childTiers.get(tier.id) ?? [];
        const companies = companiesByTier.get(tier.id) ?? [];
        const isExpanded = expandedGroupIds.has(tier.id);
        const tierColor = TIER_COLORS[tier.depth] ?? TIER_COLORS[0];

        nodes.push({
          id: `tier-${tier.id}`,
          type: "group",
          position: { x: 0, y: 0 },
          data: {
            label: tier.name,
            tier,
            companyCount: companies.length,
            tierColor,
          },
          ...(parentId ? { parentId: `tier-${parentId}` } : {}),
        });

        if (isExpanded) {
          if (children.length > 0) {
            addTierNodes(children, tier.id);
          }
          for (const company of companies) {
            nodes.push({
              id: `company-${company.id}`,
              type: "company",
              position: { x: 0, y: 0 },
              parentId: `tier-${tier.id}`,
              data: {
                label: company.name,
                company,
                materials: materialsByCompany.get(company.id) ?? [],
                countryCode: company.hq_country,
                isChokepoint: chokepointCompanyIds.has(company.id),
                tierColor,
              },
            });
          }
        }
      }
    }

    addTierNodes(topTiers);

    // Add supply edges (only between visible company nodes)
    const visibleCompanyIds = new Set(
      nodes.filter((n) => n.type === "company").map((n) => n.id.replace("company-", ""))
    );

    for (const edge of data.supplyEdges) {
      if (visibleCompanyIds.has(edge.supplier_id) && visibleCompanyIds.has(edge.customer_id)) {
        const mat = edge.material_id ? materialMap.get(edge.material_id) : null;
        edges.push({
          id: `edge-${edge.id}`,
          source: `company-${edge.supplier_id}`,
          target: `company-${edge.customer_id}`,
          type: "supply",
          data: {
            materialCategory: mat?.category,
            isChokepoint: edge.is_chokepoint,
          },
        });
      }
    }

    // Auto-layout with dagre
    const g = new dagre.graphlib.Graph();
    g.setDefaultEdgeLabel(() => ({}));
    g.setGraph({ rankdir: "TB", nodesep: 60, ranksep: 80 });

    for (const node of nodes) {
      g.setNode(node.id, {
        width: node.type === "group" ? 300 : 220,
        height: node.type === "group" ? 100 : 80,
      });
    }
    for (const edge of edges) {
      g.setEdge(edge.source, edge.target);
    }

    dagre.layout(g);

    for (const node of nodes) {
      const pos = g.node(node.id);
      if (pos) {
        node.position = {
          x: pos.x - (node.type === "group" ? 150 : 110),
          y: pos.y - (node.type === "group" ? 50 : 40),
        };
      }
    }

    return { nodes, edges };
  }, [data, expandedGroupIds]);
}
