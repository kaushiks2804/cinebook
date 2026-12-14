export default function FilterPanel({
  genres = [],
  languages = [],
  filters,
  onChange,
  onReset,
}) {
  return (
    <div className="cinema-card grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-5">
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
          Category
        </label>
        <select
          value={filters.status}
          onChange={(e) => onChange('status', e.target.value)}
          className="cinema-input"
        >
          <option value="">All Movies</option>
          <option value="NOW_SHOWING">Now Showing</option>
          <option value="UPCOMING">Upcoming</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
          Genre
        </label>
        <select
          value={filters.genre}
          onChange={(e) => onChange('genre', e.target.value)}
          className="cinema-input"
        >
          <option value="">All Genres</option>
          {genres.map((g) => (
            <option key={g.id} value={g.name}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
          Language
        </label>
        <select
          value={filters.language}
          onChange={(e) => onChange('language', e.target.value)}
          className="cinema-input"
        >
          <option value="">All Languages</option>
          {languages.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
          Sort By
        </label>
        <select
          value={filters.sortBy}
          onChange={(e) => onChange('sortBy', e.target.value)}
          className="cinema-input"
        >
          <option value="featured">Featured</option>
          <option value="rating">Highest Rating</option>
          <option value="release_date">Newest Release</option>
          <option value="release_date_asc">Earliest Release</option>
        </select>
      </div>

      <div className="flex items-end">
        <button type="button" onClick={onReset} className="btn-secondary w-full justify-center">
          Reset Filters
        </button>
      </div>
    </div>
  );
}
