'use client';

import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ToastProvider';

export default function AdminUserRow({ user, sessionEmail }) {
  const router = useRouter();
  const { showToast } = useToast();

  async function removeUser() {
    if (user.email === sessionEmail) return;
    if (
      !window.confirm(`Remove user "${user.email}" from Vibe Buzz? This cannot be undone.`)
    )
      return;

    try {
      const response = await fetch(
        `/api/auth/users/${encodeURIComponent(user.email)}`,
        { method: 'DELETE' }
      );
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        showToast(data.error || 'Could not remove that user.');
        return;
      }

      showToast(`Removed ${user.email}.`);
      router.refresh();
    } catch {
      showToast('Could not remove that user. Try again.');
    }
  }

  return (
    <tr key={user.email}>
      <td>
        <span className="user-name">{user.name}</span>
        {user.email === sessionEmail ? <span className="user-you">You</span> : null}
      </td>
      <td>
        <span className="user-email">{user.email}</span>
      </td>
      <td>
        <span className={'role-badge role-' + user.role}>
          {user.role === 'admin' ? 'Admin' : 'Reader'}
        </span>
      </td>
      <td>{user.storyCount}</td>
      <td>
        {user.email === sessionEmail ? (
          <span className="admin-note" style={{ fontSize: '11px', color: 'var(--muted)' }}>
            {'\u2014'}
          </span>
        ) : (
          <button type="button" className="admin-delete" onClick={removeUser}>
            Remove
          </button>
        )}
      </td>
    </tr>
  );
}
