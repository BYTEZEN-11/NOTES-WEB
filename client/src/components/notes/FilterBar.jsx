import { NOTE_COLORS } from '../../utils/colors.js';

export default function FilterBar({ filters, tags, colors, onChange }) {
  return (
    <div className="filter-bar">
      <div className="filter-bar-header">
        <span className="filter-icon">🎨</span>
        <h3 className="filter-title">Filter & Sort</h3>
      </div>
      
      <div className="filter-groups">
        <div className="filter-group">
          <label>🎨 Color</label>
          <select
            value={filters.color}
            onChange={(e) => onChange({ color: e.target.value })}
          >
            <option value="all">All Colors</option>
            {(colors?.length ? colors : NOTE_COLORS.map((c) => c.id)).map((c) => (
              <option key={c} value={c}>
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>📌 Status</label>
          <select
            value={filters.isPinned}
            onChange={(e) => onChange({ isPinned: e.target.value })}
          >
            <option value="all">All Notes</option>
            <option value="true">📌 Pinned Only</option>
            <option value="false">📍 Unpinned Only</option>
          </select>
        </div>

        <div className="filter-group">
          <label>🏷️ Tag</label>
          <select
            value={filters.tag}
            onChange={(e) => onChange({ tag: e.target.value })}
          >
            <option value="">All Tags</option>
            {(tags || []).map((t) => (
              <option key={t} value={t}>#{t}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>🔢 Sort By</label>
          <select
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value })}
          >
            <option value="updatedAt">🕐 Last Updated</option>
            <option value="createdAt">📅 Date Created</option>
            <option value="title">🔤 Title (A–Z)</option>
          </select>
        </div>
      </div>
    </div>
  );
}
