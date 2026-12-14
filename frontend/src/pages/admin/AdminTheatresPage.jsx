import { useEffect, useState } from 'react';
import { FiEdit2, FiMonitor, FiPlus, FiTrash2 } from 'react-icons/fi';
import { adminApi, theatreApi } from '../../services/cinebookApi';
import { extractErrorMessage } from '../../services/api';
import useToast from '../../hooks/useToast';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminTheatresPage() {
  const toast = useToast();
  const [theatres, setTheatres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [theatreModal, setTheatreModal] = useState(false);
  const [editingTheatreId, setEditingTheatreId] = useState(null);
  const [theatreForm, setTheatreForm] = useState({
    name: '',
    city: '',
    address: '',
    phone: '',
    active: true,
  });

  const [screenModalTheatre, setScreenModalTheatre] = useState(null);
  const [screenForm, setScreenForm] = useState({
    name: '',
    screenType: 'IMAX LASER',
    rows: 8,
    seatsPerRow: 12,
    silverRows: 3,
    goldRows: 3,
  });

  const loadTheatres = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getAllTheatres();
      setTheatres(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load theatres.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTheatres();
  }, []);

  const openCreateTheatre = () => {
    setEditingTheatreId(null);
    setTheatreForm({ name: '', city: '', address: '', phone: '', active: true });
    setTheatreModal(true);
  };

  const openEditTheatre = (t) => {
    setEditingTheatreId(t.id);
    setTheatreForm({
      name: t.name,
      city: t.city,
      address: t.address,
      phone: t.phone,
      active: t.active,
    });
    setTheatreModal(true);
  };

  const handleSaveTheatre = async (e) => {
    e.preventDefault();
    try {
      if (editingTheatreId) {
        await theatreApi.update(editingTheatreId, theatreForm);
        toast.success('Theatre updated.');
      } else {
        await theatreApi.create(theatreForm);
        toast.success('Theatre added.');
      }
      setTheatreModal(false);
      await loadTheatres();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to save theatre.'));
    }
  };

  const handleDeleteTheatre = async (id) => {
    if (!window.confirm('Delete this theatre and its screens?')) return;
    try {
      await theatreApi.remove(id);
      toast.success('Theatre deleted.');
      await loadTheatres();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Cannot delete theatre with scheduled shows.'));
    }
  };

  const handleAddScreen = async (e) => {
    e.preventDefault();
    if (!screenModalTheatre) return;
    try {
      await theatreApi.createScreen(screenModalTheatre.id, {
        ...screenForm,
        rows: Number(screenForm.rows),
        seatsPerRow: Number(screenForm.seatsPerRow),
        silverRows: Number(screenForm.silverRows),
        goldRows: Number(screenForm.goldRows),
      });
      toast.success('Screen & seat layout created.');
      setScreenModalTheatre(null);
      await loadTheatres();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create screen.'));
    }
  };

  if (loading) return <LoadingSpinner label="Loading theatres..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-cinema-text">
            Theatres & Screens
          </h1>
          <p className="mt-1 text-sm text-cinema-muted">
            Manage multiplex locations, cinema screens, and Silver/Gold/Platinum seat grids
          </p>
        </div>
        <button type="button" onClick={openCreateTheatre} className="btn-primary">
          <FiPlus className="h-4 w-4" />
          Add Theatre
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {theatres.map((t) => (
          <div key={t.id} className="cinema-card space-y-4 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-cinema-text">{t.name}</h2>
                <p className="text-xs font-semibold text-cinema-red">{t.city}</p>
                <p className="mt-1 text-xs text-cinema-muted">{t.address}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openEditTheatre(t)}
                  className="rounded border border-cinema-border p-1.5 text-cinema-text/80 hover:border-cinema-red hover:text-cinema-red"
                >
                  <FiEdit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteTheatre(t.id)}
                  className="rounded border border-cinema-border p-1.5 text-cinema-text/80 hover:border-red-500 hover:text-red-500"
                >
                  <FiTrash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2 border-t border-cinema-border pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-cinema-muted">
                  Screens ({t.screens?.length || 0})
                </span>
                <button
                  type="button"
                  onClick={() => setScreenModalTheatre(t)}
                  className="text-xs font-semibold text-cinema-red hover:underline"
                >
                  + Add Screen & Seats
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(t.screens || []).map((sc) => (
                  <div
                    key={sc.id}
                    className="flex items-center justify-between rounded-lg border border-cinema-border bg-cinema-surface px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-cinema-text">{sc.name}</p>
                      <p className="text-cinema-muted">{sc.screenType}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-cinema-gold">
                      <FiMonitor className="h-3.5 w-3.5" />
                      {sc.totalSeats}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {theatreModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form onSubmit={handleSaveTheatre} className="cinema-card w-full max-w-md space-y-4 p-6">
            <h2 className="font-display text-xl font-bold text-cinema-text">
              {editingTheatreId ? 'Edit Theatre' : 'Add Theatre'}
            </h2>
            <input
              required
              placeholder="Theatre Name"
              value={theatreForm.name}
              onChange={(e) => setTheatreForm({ ...theatreForm, name: e.target.value })}
              className="cinema-input"
            />
            <input
              required
              placeholder="City"
              value={theatreForm.city}
              onChange={(e) => setTheatreForm({ ...theatreForm, city: e.target.value })}
              className="cinema-input"
            />
            <input
              required
              placeholder="Address"
              value={theatreForm.address}
              onChange={(e) => setTheatreForm({ ...theatreForm, address: e.target.value })}
              className="cinema-input"
            />
            <input
              required
              placeholder="Phone (+91-...)"
              value={theatreForm.phone}
              onChange={(e) => setTheatreForm({ ...theatreForm, phone: e.target.value })}
              className="cinema-input"
            />
            <label className="flex items-center gap-2 text-sm text-cinema-text">
              <input
                type="checkbox"
                checked={theatreForm.active}
                onChange={(e) => setTheatreForm({ ...theatreForm, active: e.target.checked })}
                className="h-4 w-4 accent-cinema-red"
              />
              Active
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setTheatreModal(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Save Theatre
              </button>
            </div>
          </form>
        </div>
      )}

      {screenModalTheatre && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form onSubmit={handleAddScreen} className="cinema-card w-full max-w-md space-y-4 p-6">
            <h2 className="font-display text-xl font-bold text-cinema-text">
              Add Screen to {screenModalTheatre.name}
            </h2>
            <input
              required
              placeholder="Screen Name (e.g. Screen 3 - Gold)"
              value={screenForm.name}
              onChange={(e) => setScreenForm({ ...screenForm, name: e.target.value })}
              className="cinema-input"
            />
            <input
              required
              placeholder="Screen Type (IMAX, DOLBY ATMOS, 4DX)"
              value={screenForm.screenType}
              onChange={(e) => setScreenForm({ ...screenForm, screenType: e.target.value })}
              className="cinema-input"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-cinema-muted">Total Rows</label>
                <input
                  type="number"
                  min={1}
                  max={16}
                  value={screenForm.rows}
                  onChange={(e) => setScreenForm({ ...screenForm, rows: e.target.value })}
                  className="cinema-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-cinema-muted">Seats / Row</label>
                <input
                  type="number"
                  min={4}
                  max={20}
                  value={screenForm.seatsPerRow}
                  onChange={(e) => setScreenForm({ ...screenForm, seatsPerRow: e.target.value })}
                  className="cinema-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-cinema-muted">Silver Rows</label>
                <input
                  type="number"
                  min={0}
                  value={screenForm.silverRows}
                  onChange={(e) => setScreenForm({ ...screenForm, silverRows: e.target.value })}
                  className="cinema-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-cinema-muted">Gold Rows</label>
                <input
                  type="number"
                  min={0}
                  value={screenForm.goldRows}
                  onChange={(e) => setScreenForm({ ...screenForm, goldRows: e.target.value })}
                  className="cinema-input"
                />
              </div>
            </div>
            <p className="text-xs text-cinema-muted">
              Remaining rows become Platinum seats ({Math.max(0, screenForm.rows - screenForm.silverRows - screenForm.goldRows)} rows).
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setScreenModalTheatre(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Create Screen
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
