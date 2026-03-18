import { useAppStore } from "@/lib/store";
import { CATEGORY_COLORS } from "@/data/types";

export function Sidebar() {
  const {
    sidebarOpen,
    showChokepoints,
    toggleChokepoints,
    searchQuery,
    setSearchQuery,
  } = useAppStore();

  if (!sidebarOpen) return null;

  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <h3>Search</h3>
        <input
          type="text"
          className="search-input"
          placeholder="Search companies..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="sidebar-section">
        <h3>Filters</h3>
        <label className="filter-toggle">
          <input
            type="checkbox"
            checked={showChokepoints}
            onChange={toggleChokepoints}
          />
          Highlight chokepoints
        </label>
      </div>

      <div className="sidebar-section">
        <h3>Legend</h3>
        <div className="legend">
          {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
            <div key={cat} className="legend-item">
              <span className="legend-swatch" style={{ background: color }} />
              <span className="legend-label">{cat}</span>
            </div>
          ))}
        </div>
        <div className="legend" style={{ marginTop: 8 }}>
          <div className="legend-item">
            <span className="legend-line solid" />
            <span className="legend-label">Supply relationship</span>
          </div>
          <div className="legend-item">
            <span className="legend-line dashed" />
            <span className="legend-label">HQ / Facility link</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
