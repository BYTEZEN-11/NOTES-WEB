export default function SearchBar({ value, onChange }) {
  return (
    <div className="search-bar">
      <div className="search-icon">🔍</div>
      <input
        type="search"
        placeholder="Search notes by title, content, or tags..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search notes"
      />
      {value && (
        <button 
          className="search-clear" 
          onClick={() => onChange('')} 
          aria-label="Clear search"
          title="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
}
