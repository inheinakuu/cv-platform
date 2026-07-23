import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { Role } from '../../api/auth.api';
import { deleteUser, fetchUsers, setUserBlocked, setUserRole } from '../../api/users.api';
import { DataTable } from '../../components/common/DataTable';
import { Toolbar } from '../../components/common/Toolbar';
import { useAuth } from '../../auth/AuthContext';

const ROLES: Role[] = ['CANDIDATE', 'RECRUITER', 'ADMIN'];

export function UserManagementPage() {
  const { t } = useTranslation();
  const { user: me } = useAuth();
  const queryClient = useQueryClient();
  const { data: users } = useQuery({ queryKey: ['users'], queryFn: fetchUsers });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = (users ?? []).find((u) => u.id === selectedId);

  function invalidate() {
    return queryClient.invalidateQueries({ queryKey: ['users'] });
  }

  async function handleRoleChange(role: Role) {
    if (!selected) return;
    await setUserRole(selected.id, role);
    await invalidate();
  }

  async function handleToggleBlocked() {
    if (!selected) return;
    await setUserBlocked(selected.id, !selected.blocked);
    await invalidate();
  }

  async function handleDelete() {
    if (!selected) return;
    if (!window.confirm(`Delete user ${selected.email}? This cannot be undone.`)) return;
    await deleteUser(selected.id);
    setSelectedId(null);
    await invalidate();
  }

  const isSelf = selected?.id === me?.id;

  return (
    <div>
      <h1>{t('admin.userManagement')}</h1>

      <Toolbar
        hasSelection={!!selected}
        onDelete={!isSelf ? handleDelete : undefined}
        extra={
          selected && (
            <>
              <select
                className="form-select form-select-sm"
                style={{ width: 'auto' }}
                value={selected.role}
                onChange={(e) => handleRoleChange(e.target.value as Role)}
                disabled={isSelf}
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
              <button className="btn btn-sm btn-outline-warning" onClick={handleToggleBlocked} disabled={isSelf}>
                {selected.blocked ? t('admin.unblock') : t('admin.block')}
              </button>
              <Link className="btn btn-sm btn-outline-secondary" to={`/admin/users/${selected.id}/profile`}>
                {t('admin.editProfile')}
              </Link>
            </>
          )
        }
      />

      <DataTable
        columns={[
          {
            key: 'name',
            header: t('common.name'),
            render: (u) => (u.profile ? `${u.profile.firstName} ${u.profile.lastName}` : '—'),
          },
          { key: 'email', header: t('auth.email'), render: (u) => u.email },
          { key: 'role', header: t('admin.role'), render: (u) => u.role },
          { key: 'blocked', header: t('common.status'), render: (u) => (u.blocked ? t('admin.blocked') : t('admin.active')) },
          { key: 'createdAt', header: t('admin.joined'), render: (u) => new Date(u.createdAt).toLocaleDateString() },
        ]}
        rows={users ?? []}
        getRowId={(u) => u.id}
        selectedId={selectedId}
        onSelectRow={setSelectedId}
        emptyMessage="No users yet."
      />
    </div>
  );
}
