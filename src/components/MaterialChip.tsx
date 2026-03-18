import { CATEGORY_COLORS, type Material } from "@/data/types";

interface MaterialChipProps {
  material: Material;
}

export function MaterialChip({ material }: MaterialChipProps) {
  const color = CATEGORY_COLORS[material.category] ?? CATEGORY_COLORS.other;

  return (
    <span
      className="material-chip"
      style={{ borderColor: color, color }}
    >
      {material.name}
      {material.short_name && ` (${material.short_name})`}
    </span>
  );
}
