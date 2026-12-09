"use client";

import { KeyRound, Plus, Search, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { JLPT_LEVELS } from "@/types/jlpt";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
const ROLES = [
  { id: "free", label: "Free", color: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300" },
  { id: "pro", label: "Pro", color: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" },
  { id: "lpk_student", label: "Siswa LPK", color: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300" },
  { id: "lpk_admin", label: "Sensei LPK", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" },
  { id: "admin", label: "Super Admin", color: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300" },
];

interface AdminUserRow {
  id: number;
  email: string;
  name: string;
  role: string;
  target_level: string;
  streak_days: number;
  xp: number;
  last_active_date: string | null;
}

export function AdminUsersTab({
  token,
  currentAdminId,
  onMutated,
}: {
  token: string;
  currentAdminId: number;
  onMutated: () => void;
}) {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPass, setNewPass] = useState("");
  const [newRole, setNewRole] = useState("pro");
  const [newLevel, setNewLevel] = useState("N4");

  // Password reset modal
  const [resetTarget, setResetTarget] = useState<AdminUserRow | null>(null);
  const [resetPass, setResetPass] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("q", search.trim());
      if (roleFilter !== "ALL") qs.set("role", roleFilter);
      const res = await fetch(`${API_BASE}/admin/users?${qs.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
        credentials: "include",
      });
      if (res.ok) setUsers(await res.json());
    } finally {
      setLoading(false);
    }
  }, [token, search, roleFilter]);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (u: AdminUserRow, role: string) => {
    setMsg(null);
    const res = await fetch(`${API_BASE}/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      credentials: "include",
      body: JSON.stringify({ role }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMsg(`Error: ${data.detail || "Gagal mengubah role."}`);
      return;
    }
    setMsg(`Role ${u.name} diubah menjadi ${role}.`);
    await fetchUsers();
    onMutated();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch(`${API_BASE}/admin/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      credentials: "include",
      body: JSON.stringify({
        name: newName,
        email: newEmail,
        password: newPass,
        role: newRole,
        target_level: newLevel,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMsg(`Error: ${data.detail || "Gagal membuat user."}`);
      return;
    }
    setCreateOpen(false);
    setNewName("");
    setNewEmail("");
    setNewPass("");
    setMsg(`User ${data.name} berhasil ditambahkan.`);
    await fetchUsers();
    onMutated();
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    const res = await fetch(`${API_BASE}/admin/users/${resetTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      credentials: "include",
      body: JSON.stringify({ new_password: resetPass }),
    });
    if (res.ok) {
      setMsg(`Kata sandi ${resetTarget.email} berhasil direset.`);
      setResetTarget(null);
      setResetPass("");
    }
  };

  const handleDelete = async (u: AdminUserRow) => {
    if (!window.confirm(`Hapus permanen user "${u.name}" (${u.email})?`)) return;
    const res = await fetch(`${API_BASE}/admin/users/${u.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
      credentials: "include",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMsg(`Error: ${data.detail || "Gagal menghapus user."}`);
      return;
    }
    setMsg(`User ${u.email} telah dihapus.`);
    await fetchUsers();
    onMutated();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900">
            <Search className="h-4 w-4 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau email user..."
              className="w-full bg-transparent text-xs outline-none dark:text-white"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold dark:border-zinc-800 dark:bg-zinc-900"
          >
            <option value="ALL">Semua Role</option>
            {ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" /> Tambah User
        </button>
      </div>

      {msg && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
          {msg}
        </div>
      )}

      <div className="overflow-x-auto rounded-3xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-100 bg-zinc-50 text-[11px] font-bold uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/60">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role / Paket</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">XP / Streak</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-zinc-400">
                  Memuat daftar pengguna...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-zinc-400">
                  Tidak ada user ditemukan.
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const isSelf = u.id === currentAdminId;
                return (
                  <tr key={u.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-zinc-900 dark:text-white">
                        {u.name} {isSelf && <span className="text-[10px] text-indigo-500">(Anda)</span>}
                      </p>
                      <p className="text-[11px] text-zinc-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        disabled={isSelf}
                        value={u.role}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                        className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-bold disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800"
                      >
                        {ROLES.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 font-bold">JLPT {u.target_level}</td>
                    <td className="px-4 py-3.5">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{u.xp} XP</span>
                      <span className="text-zinc-400"> • {u.streak_days}h</span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(u);
                            setResetPass("");
                          }}
                          className="rounded-lg bg-zinc-100 p-2 text-zinc-600 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-zinc-800 dark:text-zinc-300"
                          title="Reset Kata Sandi"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                        </button>
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => handleDelete(u)}
                            className="rounded-lg bg-zinc-100 p-2 text-zinc-600 hover:bg-red-100 hover:text-red-600 dark:bg-zinc-800 dark:text-zinc-300"
                            title="Hapus User"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Create User Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Buat Akun User / Pro / Admin</h3>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="h-4 w-4 text-zinc-400" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3 text-xs">
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nama lengkap"
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-700 dark:bg-zinc-800"
              />
              <input
                required
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Email"
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-700 dark:bg-zinc-800"
              />
              <input
                required
                type="password"
                minLength={6}
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Kata sandi (min 6 karakter)"
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-700 dark:bg-zinc-800"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 font-semibold dark:border-zinc-700 dark:bg-zinc-800"
                >
                  {ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value)}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 font-semibold dark:border-zinc-700 dark:bg-zinc-800"
                >
                  {JLPT_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      JLPT {l}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
              >
                Simpan User
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setResetTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-extrabold">Reset Password: {resetTarget.name}</h3>
            <p className="mt-1 text-xs text-zinc-500">{resetTarget.email}</p>
            <form onSubmit={handleResetPassword} className="mt-4 space-y-3">
              <input
                required
                type="password"
                minLength={6}
                value={resetPass}
                onChange={(e) => setResetPass(e.target.value)}
                placeholder="Kata sandi baru (min 6 karakter)"
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
              >
                Simpan Kata Sandi Baru
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
