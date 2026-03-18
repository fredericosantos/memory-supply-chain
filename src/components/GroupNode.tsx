import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { useAppStore } from "@/lib/store";
import type { GroupNodeData } from "@/hooks/useGraphLayout";

export const GroupNode = memo(function GroupNode({
  data,
}: {
  data: GroupNodeData;
}) {
  const toggleGroup = useAppStore((s) => s.toggleGroup);
  const isExpanded = data.isExpanded;

  return (
    <div
      className={`group-node ${isExpanded ? "expanded" : "collapsed"}`}
      style={{
        borderColor: data.tierColor,
        width: "100%",
        height: "100%",
      }}
    >
      <Handle type="target" position={Position.Top} />
      <div
        className="group-header"
        onClick={(e) => {
          e.stopPropagation();
          toggleGroup(data.tier.id);
        }}
      >
        <span className="group-expand-icon">{isExpanded ? "\u25BC" : "\u25B6"}</span>
        <span className="group-label">{data.label}</span>
        {!isExpanded && (
          <span className="group-count">{data.companyCount} companies</span>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
});
