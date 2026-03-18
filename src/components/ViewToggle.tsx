import { useAppStore, type ViewMode } from "@/lib/store";

const modes: { key: ViewMode; label: string; shortcut: string }[] = [
  { key: "graph", label: "Graph", shortcut: "1" },
  { key: "map", label: "Map", shortcut: "2" },
  { key: "split", label: "Split", shortcut: "3" },
];

export function ViewToggle() {
  const { viewMode, setViewMode } = useAppStore();

  return (
    <div className="view-toggle">
      {modes.map((m) => (
        <button
          key={m.key}
          className={`toggle-btn ${viewMode === m.key ? "active" : ""}`}
          onClick={() => setViewMode(m.key)}
          title={`Cmd+${m.shortcut}`}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
