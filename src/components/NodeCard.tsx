import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { CountryChip } from "./CountryChip";
import { MaterialChip } from "./MaterialChip";
import { useAppStore } from "@/lib/store";
import type { CompanyNodeData } from "@/hooks/useGraphLayout";

export const NodeCard = memo(function NodeCard({
  data,
}: {
  data: CompanyNodeData;
}) {
  const { selectedNodeIds, selectNode } = useAppStore();
  const isSelected = selectedNodeIds.has(data.company.id);

  return (
    <div
      className={`node-card ${data.isChokepoint ? "chokepoint" : ""} ${isSelected ? "selected" : ""}`}
      style={{ borderLeftColor: data.tierColor }}
      onClick={(e) => {
        e.stopPropagation();
        selectNode(data.company.id, e.shiftKey);
      }}
    >
      <Handle type="target" position={Position.Top} />
      <div className="node-name">{data.label}</div>
      <div className="node-chips">
        <CountryChip code={data.countryCode} />
        {data.materials.slice(0, 2).map((m) => (
          <MaterialChip key={m.id} material={m} />
        ))}
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
});
