import { useEffect, useState } from 'react';
import { adminApi } from '../../services/cinebookApi';
import { extractErrorMessage } from '../../services/api';
import useToast from '../../hooks/useToast';
import { formatDateTime } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminUsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getUsers();
      setUsers(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load users.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleStatus = async (user) => {
    try {
      await adminApi.updateUserStatus(user.id, !user.enabled);
      toast.success(`User ${user.email} ${user.enabled ? 'disabled' : 'enabled'}.`);
      await loadUsers();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to update user status.'));
    }
  };

  if (loading) return <LoadingSpinner label="Loading registered users..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-cinema-text">User Management</h1>
        <p className="mt-1 text-sm text-cinema-muted">
          View registered accounts and manage access permissions
        </p>
      </div>

      <div className="cinema-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-cinema-surface text-xs uppercase text-cinema-muted">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Phone</th>
              <th className="px-5 py-3">Roles</th>
              <th className="px-5 py-3">Joined</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cinema-border">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-cinema-surface/60">
                <td className="px-5 py-3 font-semibold text-cinema-text">{u.fullName}</td>
                <td className="px-5 py-3 text-cinema-text/80">{u.email}</td>
                <td className="px-5 py-3 text-cinema-muted">{u.phone}</td>
                <td className="px-5 py-3">
                  <div className="flex flex-wrap gap-1">
                    {(u.roles || []).map((r) => (
                      <span
                        key={r}
                        className="rounded bg-cinema-surface px-2 py-0.5 text-[11px] font-semibold text-cinema-red"
                      >
                        {r.replace('ROLE_', '')}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-3 text-xs text-cinema-muted">{formatDateTime(u.createdAt)}</td>
                <td className="px-5 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      u.enabled
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-red-500/15 text-red-700 dark:text-red-300'
                    }`}
                  >
                    {u.enabled ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(u)}
                    className="btn-secondary py-1 text-xs"
                  >
                    {u.enabled ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
