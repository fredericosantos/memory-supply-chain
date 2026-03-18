import { useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { GraphView } from "@/components/GraphView";
import { MapView } from "@/components/MapView";
import { ViewToggle } from "@/components/ViewToggle";
import { Sidebar } from "@/components/Sidebar";

export default function App() {
  const { viewMode, toggleSidebar } = useAppStore();

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey) {
        if (e.key === "1") {
          e.preventDefault();
          useAppStore.getState().setViewMode("graph");
        } else if (e.key === "2") {
          e.preventDefault();
          useAppStore.getState().setViewMode("map");
        } else if (e.key === "3") {
          e.preventDefault();
          useAppStore.getState().setViewMode("split");
        } else if (e.key === "b") {
          e.preventDefault();
          toggleSidebar();
        }
      }
      if (e.key === "Escape") {
        useAppStore.getState().clearSelection();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSidebar]);

  return (
    <div className="app">
      <header className="toolbar">
        <h1 className="app-title">Memory Supply Chain Explorer</h1>
        <ViewToggle />
      </header>
      <div className="main-layout">
        <Sidebar />
        <div className="views-container">
          {(viewMode === "graph" || viewMode === "split") && (
            <div className={`view-panel ${viewMode === "split" ? "half" : "full"}`}>
              <GraphView />
            </div>
          )}
          {(viewMode === "map" || viewMode === "split") && (
            <div className={`view-panel ${viewMode === "split" ? "half" : "full"}`}>
              <MapView />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
