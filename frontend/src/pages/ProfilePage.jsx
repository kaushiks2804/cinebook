import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiKey, FiLogOut, FiUser } from 'react-icons/fi';
import { authApi, bookingApi } from '../services/cinebookApi';
import { extractErrorMessage } from '../services/api';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import { formatCurrency, formatDate } from '../utils/formatters';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProfilePage() {
  const { logout, refreshProfile } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({ fullName: '', email: '', phone: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [recentBookings, setRecentBookings] = useState([]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    Promise.all([authApi.getProfile(), bookingApi.getMyBookings()])
      .then(([prof, bookings]) => {
        setProfileForm({
          fullName: prof.fullName || '',
          email: prof.email || '',
          phone: prof.phone || '',
        });
        setRecentBookings(bookings.slice(0, 5));
      })
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load profile.')))
      .finally(() => setLoading(false));
  }, [toast]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await authApi.updateProfile({
        fullName: profileForm.fullName,
        phone: profileForm.phone,
      });
      await refreshProfile();
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      await authApi.changePassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '' });
      toast.success('Password changed successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to change password.'));
    } finally {
      setSavingPw(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading your profile..." />;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-cinema-text">Account Profile</h1>
          <p className="mt-1 text-sm text-cinema-muted">
            Manage personal details, security credentials, and booking history
          </p>
        </div>
        <button type="button" onClick={logout} className="btn-secondary">
          <FiLogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <form onSubmit={handleProfileSave} className="cinema-card space-y-4 p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-cinema-text">
            <FiUser className="h-5 w-5 text-cinema-gold" />
            Personal Information
          </h2>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
              Full Name
            </label>
            <input
              type="text"
              required
              value={profileForm.fullName}
              onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
              className="cinema-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={profileForm.email}
              className="cinema-input cursor-not-allowed opacity-60"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
              Phone Number
            </label>
            <input
              type="tel"
              required
              value={profileForm.phone}
              onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
              className="cinema-input"
            />
          </div>

          <button type="submit" disabled={savingProfile} className="btn-primary w-full justify-center">
            {savingProfile ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </form>

        <form onSubmit={handlePasswordChange} className="cinema-card space-y-4 p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-cinema-text">
            <FiKey className="h-5 w-5 text-cinema-red" />
            Change Password
          </h2>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
              Current Password
            </label>
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
              className="cinema-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
              className="cinema-input"
            />
          </div>

          <button type="submit" disabled={savingPw} className="btn-gold w-full justify-center">
            {savingPw ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      </div>

      <div className="cinema-card space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-cinema-text">Recent Booking History</h2>
          <Link to="/my-bookings" className="text-xs font-semibold text-cinema-red hover:underline">
            View All →
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <p className="text-sm text-cinema-muted">No bookings yet.</p>
        ) : (
          <div className="divide-y divide-cinema-border">
            {recentBookings.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-semibold text-cinema-text">{b.movieTitle}</p>
                  <p className="text-xs text-cinema-muted">
                    {b.bookingReference} • {formatDate(b.showDate)} • {b.theatreName}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-cinema-red">{formatCurrency(b.totalAmount)}</span>
                  <span className="rounded bg-cinema-surface px-2 py-0.5 text-xs font-semibold text-cinema-text/80">
                    {b.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
