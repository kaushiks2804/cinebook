import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2, FiUpload } from 'react-icons/fi';
import { adminApi, movieApi } from '../../services/cinebookApi';
import { extractErrorMessage } from '../../services/api';
import useToast from '../../hooks/useToast';
import LoadingSpinner from '../../components/LoadingSpinner';

const EMPTY_FORM = {
  title: '',
  description: '',
  director: '',
  castMembers: '',
  language: 'English',
  durationMinutes: 135,
  releaseDate: new Date().toISOString().slice(0, 10),
  rating: '8.2',
  posterUrl: '',
  backdropUrl: '',
  trailerUrl: '',
  status: 'NOW_SHOWING',
  featured: false,
  genres: ['Action'],
};

export default function AdminMoviesPage() {
  const toast = useToast();
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [m, g] = await Promise.all([movieApi.getMovies(), movieApi.getGenres()]);
      setMovies(m);
      setGenres(g);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load movies.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (movie) => {
    setEditingId(movie.id);
    setForm({
      title: movie.title,
      description: movie.description,
      director: movie.director,
      castMembers: movie.castMembers,
      language: movie.language,
      durationMinutes: movie.durationMinutes,
      releaseDate: movie.releaseDate,
      rating: String(movie.rating),
      posterUrl: movie.posterUrl,
      backdropUrl: movie.backdropUrl,
      trailerUrl: movie.trailerUrl || '',
      status: movie.status,
      featured: movie.featured,
      genres: movie.genres?.length ? movie.genres : ['Action'],
    });
    setShowModal(true);
  };

  const handleUpload = async (field, file) => {
    if (!file) return;
    try {
      const res = await adminApi.uploadImage(file);
      setForm((prev) => ({ ...prev, [field]: res.url }));
      toast.success('Image uploaded successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Image upload failed.'));
    }
  };

  const toggleGenre = (genreName) => {
    setForm((prev) => {
      const exists = prev.genres.includes(genreName);
      if (exists && prev.genres.length === 1) return prev;
      return {
        ...prev,
        genres: exists
          ? prev.genres.filter((g) => g !== genreName)
          : [...prev.genres, genreName],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        durationMinutes: Number(form.durationMinutes),
        rating: Number(form.rating),
      };
      if (editingId) {
        await movieApi.update(editingId, payload);
        toast.success('Movie updated.');
      } else {
        await movieApi.create(payload);
        toast.success('Movie added.');
      }
      setShowModal(false);
      await loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save movie.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this movie?')) return;
    try {
      await movieApi.remove(id);
      toast.success('Movie deleted.');
      await loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Cannot delete movie with active shows.'));
    }
  };

  if (loading) return <LoadingSpinner label="Loading movies..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-cinema-text">
            Movies Management
          </h1>
          <p className="mt-1 text-sm text-cinema-muted">
            Add, edit, upload posters/backdrops, and control movie release status
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <FiPlus className="h-4 w-4" />
          Add Movie
        </button>
      </div>

      <div className="cinema-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-cinema-surface text-xs uppercase text-cinema-muted">
            <tr>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Language</th>
              <th className="px-5 py-3">Duration</th>
              <th className="px-5 py-3">Rating</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cinema-border">
            {movies.map((m) => (
              <tr key={m.id} className="hover:bg-cinema-surface/60">
                <td className="px-5 py-3 font-semibold text-cinema-text">{m.title}</td>
                <td className="px-5 py-3 text-cinema-text/80">{m.language}</td>
                <td className="px-5 py-3 text-cinema-text/80">{m.durationMinutes} min</td>
                <td className="px-5 py-3 font-semibold text-cinema-gold">{Number(m.rating).toFixed(1)}</td>
                <td className="px-5 py-3">
                  <span className="rounded bg-cinema-surface px-2 py-0.5 text-xs font-semibold text-cinema-text">
                    {m.status}
                  </span>
                </td>
                <td className="px-5 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      className="rounded border border-cinema-border p-1.5 text-cinema-text/80 hover:border-cinema-red hover:text-cinema-red"
                    >
                      <FiEdit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(m.id)}
                      className="rounded border border-cinema-border p-1.5 text-cinema-text/80 hover:border-red-500 hover:text-red-500"
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="cinema-card my-8 w-full max-w-2xl space-y-4 p-6"
          >
            <h2 className="font-display text-xl font-bold text-cinema-text">
              {editingId ? 'Edit Movie' : 'Add New Movie'}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-cinema-muted">Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="cinema-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-cinema-muted">Director</label>
                <input
                  required
                  value={form.director}
                  onChange={(e) => setForm({ ...form, director: e.target.value })}
                  className="cinema-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-cinema-muted">Language</label>
                <input
                  required
                  value={form.language}
                  onChange={(e) => setForm({ ...form, language: e.target.value })}
                  className="cinema-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-cinema-muted">
                  Duration (min)
                </label>
                <input
                  type="number"
                  min={20}
                  max={500}
                  required
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                  className="cinema-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-cinema-muted">
                  Release Date
                </label>
                <input
                  type="date"
                  required
                  value={form.releaseDate}
                  onChange={(e) => setForm({ ...form, releaseDate: e.target.value })}
                  className="cinema-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-cinema-muted">
                  Rating (0-10)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  required
                  value={form.rating}
                  onChange={(e) => setForm({ ...form, rating: e.target.value })}
                  className="cinema-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-cinema-muted">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="cinema-input"
                >
                  <option value="NOW_SHOWING">NOW_SHOWING</option>
                  <option value="UPCOMING">UPCOMING</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-sm text-cinema-text">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 accent-cinema-red"
                  />
                  Featured on Hero Banner
                </label>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-cinema-muted">Cast Members</label>
              <input
                required
                value={form.castMembers}
                onChange={(e) => setForm({ ...form, castMembers: e.target.value })}
                className="cinema-input"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-cinema-muted">Description</label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="cinema-input"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cinema-muted">Genres</label>
              <div className="flex flex-wrap gap-2">
                {genres.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => toggleGenre(g.name)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                      form.genres.includes(g.name)
                        ? 'border-cinema-red bg-cinema-red text-white'
                        : 'border-cinema-border bg-cinema-surface text-cinema-text/80'
                    }`}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-cinema-muted">
                  Poster URL (or Upload)
                </label>
                <div className="flex gap-2">
                  <input
                    required
                    value={form.posterUrl}
                    onChange={(e) => setForm({ ...form, posterUrl: e.target.value })}
                    className="cinema-input"
                  />
                  <label className="btn-secondary cursor-pointer px-3">
                    <FiUpload className="h-4 w-4" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUpload('posterUrl', e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-cinema-muted">
                  Backdrop URL (or Upload)
                </label>
                <div className="flex gap-2">
                  <input
                    required
                    value={form.backdropUrl}
                    onChange={(e) => setForm({ ...form, backdropUrl: e.target.value })}
                    className="cinema-input"
                  />
                  <label className="btn-secondary cursor-pointer px-3">
                    <FiUpload className="h-4 w-4" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUpload('backdropUrl', e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-cinema-muted">Trailer URL</label>
              <input
                value={form.trailerUrl}
                onChange={(e) => setForm({ ...form, trailerUrl: e.target.value })}
                className="cinema-input"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : 'Save Movie'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
