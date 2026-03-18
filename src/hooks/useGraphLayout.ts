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
  isExpanded: boolean;
}

export interface GraphNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: CompanyNodeData | GroupNodeData;
  parentId?: string;
  extent?: "parent";
  style?: Record<string, unknown>;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  data: { materialCategory?: string; isChokepoint?: boolean; isFacilityLink?: boolean };
}

const COMPANY_W = 220;
const COMPANY_H = 70;
const GROUP_PADDING = 40;
const GROUP_HEADER = 40;
const CHILD_GAP_X = 20;
const CHILD_GAP_Y = 16;
const COLS = 3; // companies per row inside a group

export function useGraphLayout(data: SupplyChainData | null) {
  const expandedGroupIds = useAppStore((s) => s.expandedGroupIds);

  return useMemo(() => {
    if (!data) return { nodes: [] as GraphNode[], edges: [] as GraphEdge[] };

    const nodes: GraphNode[] = [];
    const edges: GraphEdge[] = [];

    const materialMap = new Map(data.materials.map((m) => [m.id, m]));

    // Build tier hierarchy
    const topTiers = data.tiers.filter((t) => !t.parent_id).sort((a, b) => a.sort_order - b.sort_order);
    const childTiersMap = new Map<string, Tier[]>();
    for (const t of data.tiers) {
      if (t.parent_id) {
        const siblings = childTiersMap.get(t.parent_id) ?? [];
        siblings.push(t);
        childTiersMap.set(t.parent_id, siblings);
      }
    }
    // Sort child tiers
    for (const [k, v] of childTiersMap) {
      childTiersMap.set(k, v.sort((a, b) => a.sort_order - b.sort_order));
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

    // Count all companies recursively under a tier (for collapsed display)
    function countCompaniesDeep(tierId: string): number {
      let count = (companiesByTier.get(tierId) ?? []).length;
      for (const child of childTiersMap.get(tierId) ?? []) {
        count += countCompaniesDeep(child.id);
      }
      return count;
    }

    // Calculate the size an expanded group needs for its children
    function calcGroupSize(tierId: string): { w: number; h: number } {
      const isExpanded = expandedGroupIds.has(tierId);
      if (!isExpanded) {
        return { w: 260, h: 50 };
      }

      const children = childTiersMap.get(tierId) ?? [];
      const companies = companiesByTier.get(tierId) ?? [];

      // If has sub-tiers, lay them out vertically
      if (children.length > 0) {
        let totalH = GROUP_HEADER;
        let maxW = 260;
        for (const child of children) {
          const childSize = calcGroupSize(child.id);
          maxW = Math.max(maxW, childSize.w + GROUP_PADDING * 2);
          totalH += childSize.h + CHILD_GAP_Y;
        }
        // Also add companies directly in this tier
        if (companies.length > 0) {
          const rows = Math.ceil(companies.length / COLS);
          totalH += rows * (COMPANY_H + CHILD_GAP_Y);
          maxW = Math.max(maxW, COLS * (COMPANY_W + CHILD_GAP_X) + GROUP_PADDING * 2);
        }
        return { w: maxW, h: totalH + GROUP_PADDING };
      }

      // Leaf tier: just companies in a grid
      if (companies.length > 0) {
        const cols = Math.min(companies.length, COLS);
        const rows = Math.ceil(companies.length / COLS);
        return {
          w: cols * (COMPANY_W + CHILD_GAP_X) + GROUP_PADDING * 2 - CHILD_GAP_X,
          h: GROUP_HEADER + rows * (COMPANY_H + CHILD_GAP_Y) + GROUP_PADDING,
        };
      }

      return { w: 260, h: 50 };
    }

    // Recursively add tier nodes with proper sizing and child positioning
    function addTierNodes(tiers: Tier[], rfParentId?: string) {
      for (const tier of tiers) {
        const subTiers = childTiersMap.get(tier.id) ?? [];
        const companies = companiesByTier.get(tier.id) ?? [];
        const isExpanded = expandedGroupIds.has(tier.id);
        const tierColor = TIER_COLORS[tier.depth] ?? TIER_COLORS[0];
        const size = calcGroupSize(tier.id);
        const totalCompanies = countCompaniesDeep(tier.id);

        const nodeId = `tier-${tier.id}`;

        nodes.push({
          id: nodeId,
          type: "group",
          position: { x: 0, y: 0 }, // Will be set by dagre or parent layout
          data: {
            label: tier.name,
            tier,
            companyCount: totalCompanies,
            tierColor,
            isExpanded,
          },
          ...(rfParentId ? { parentId: rfParentId, extent: "parent" as const } : {}),
          style: {
            width: size.w,
            height: size.h,
          },
        });

        if (isExpanded) {
          let yOffset = GROUP_HEADER;

          // Add sub-tier groups inside this group
          for (const child of subTiers) {
            const childSize = calcGroupSize(child.id);
            // We'll add the child, then fix its position
            const childNodeId = `tier-${child.id}`;
            addTierNodes([child], nodeId);
            // Find the node we just added and set its position relative to parent
            const childNode = nodes.find((n) => n.id === childNodeId);
            if (childNode) {
              childNode.position = { x: GROUP_PADDING, y: yOffset };
            }
            yOffset += childSize.h + CHILD_GAP_Y;
          }

          // Add company nodes inside this group
          for (let i = 0; i < companies.length; i++) {
            const company = companies[i];
            const col = i % COLS;
            const row = Math.floor(i / COLS);
            nodes.push({
              id: `company-${company.id}`,
              type: "company",
              position: {
                x: GROUP_PADDING + col * (COMPANY_W + CHILD_GAP_X),
                y: yOffset + row * (COMPANY_H + CHILD_GAP_Y),
              },
              parentId: nodeId,
              extent: "parent" as const,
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

    // Layout top-level tier groups with dagre (vertical flow)
    const topLevelNodes = nodes.filter((n) => !n.parentId);
    const g = new dagre.graphlib.Graph();
    g.setDefaultEdgeLabel(() => ({}));
    g.setGraph({ rankdir: "TB", nodesep: 40, ranksep: 60 });

    for (const node of topLevelNodes) {
      const w = (node.style?.width as number) ?? 260;
      const h = (node.style?.height as number) ?? 50;
      g.setNode(node.id, { width: w, height: h });
    }

    // Add edges between top-level tiers for ordering (sequential supply chain flow)
    for (let i = 0; i < topLevelNodes.length - 1; i++) {
      g.setEdge(topLevelNodes[i].id, topLevelNodes[i + 1].id);
    }

    dagre.layout(g);

    for (const node of topLevelNodes) {
      const pos = g.node(node.id);
      if (pos) {
        const w = (node.style?.width as number) ?? 260;
        const h = (node.style?.height as number) ?? 50;
        node.position = { x: pos.x - w / 2, y: pos.y - h / 2 };
      }
    }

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

    return { nodes, edges };
  }, [data, expandedGroupIds]);
}
