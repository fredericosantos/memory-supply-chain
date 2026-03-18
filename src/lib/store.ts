import { create } from "zustand";

export type ViewMode = "graph" | "map" | "split";

interface AppState {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;

  selectedNodeIds: Set<string>;
  selectNode: (id: string, multi?: boolean) => void;
  clearSelection: () => void;

  expandedGroupIds: Set<string>;
  toggleGroup: (id: string) => void;

  showChokepoints: boolean;
  toggleChokepoints: () => void;

  searchQuery: string;
  setSearchQuery: (q: string) => void;

  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  viewMode: "split",
  setViewMode: (mode) => set({ viewMode: mode }),

  selectedNodeIds: new Set(),
  selectNode: (id, multi) =>
    set((s) => {
      const next = new Set(multi ? s.selectedNodeIds : []);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { selectedNodeIds: next };
    }),
  clearSelection: () => set({ selectedNodeIds: new Set() }),

  expandedGroupIds: new Set(),
  toggleGroup: (id) =>
    set((s) => {
      const next = new Set(s.expandedGroupIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { expandedGroupIds: next };
    }),

  showChokepoints: false,
  toggleChokepoints: () => set((s) => ({ showChokepoints: !s.showChokepoints })),

  searchQuery: "",
  setSearchQuery: (q) => set({ searchQuery: q }),

  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}));
