'use client';

import React, { useState, useEffect } from 'react';
import { ShieldCheck, UserCheck, RefreshCw, AlertCircle, CheckCircle, ShieldAlert } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeIdentity, setActiveIdentity] = useState<string>('SUPER_ADMIN');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const role = localStorage.getItem('user_role') || 'SUPER_ADMIN';
    setActiveIdentity(role);

    const handleStorageChange = () => {
      const updatedRole = localStorage.getItem('user_role') || 'SUPER_ADMIN';
      setActiveIdentity(updatedRole);
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/users`, { cache: 'no-store' });
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setUsers(json.data);
      }
    } catch (err: any) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId: string, newRole: string) => {
    setStatusMsg(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/users/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': activeIdentity,
        },
        body: JSON.stringify({ role: newRole }),
      });

      const json = await res.json();

      if (res.ok && json.success) {
        setStatusMsg({ type: 'success', text: `Successfully updated user permissions to ${newRole}` });
        setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
      } else {
        setStatusMsg({
          type: 'error',
          text: json.error || `FORBIDDEN: Role '${activeIdentity}' lacks privileges to modify permissions.`,
        });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: 'Network exception updating role' });
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const isSuperAdmin = activeIdentity === 'SUPER_ADMIN' || activeIdentity === 'System_Admin';

  if (!isSuperAdmin) {
    return (
      <div className="p-8 max-w-4xl mx-auto my-12 text-center space-y-4">
        <div className="bg-rose-950/40 border border-rose-800 p-8 rounded-2xl text-rose-300 font-mono text-sm space-y-3 shadow-2xl">
          <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-xl font-bold text-white uppercase tracking-wider">403 Forbidden: Access Restricted</h2>
          <p className="text-xs text-rose-300 max-w-md mx-auto">
            The User Management & RBAC Permissions panel is locked. You must be authenticated as <strong>SUPER_ADMIN</strong> to manage institutional identities.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
      {/* Header & Role Badge Display */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-400" /> User Management & RBAC Permissions
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Institutional Role-Based Access Control (RBAC) & Audit Security Trail
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 font-mono">Active Identity:</span>
          <span className="px-3 py-1 rounded-xl bg-indigo-950 border border-indigo-500/40 text-indigo-300 font-mono text-xs font-bold">
            {activeIdentity}
          </span>
        </div>
      </div>

      {/* Status Alert Toast */}
      {statusMsg && (
        <div
          className={`p-4 rounded-xl border font-mono text-xs flex items-center gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
              : 'bg-rose-950/40 border-rose-800 text-rose-300'
          }`}
        >
          {statusMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {statusMsg.text}
        </div>
      )}

      {/* User Management Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex justify-between items-center border-b border-slate-800 pb-4">
          <h3 className="text-sm font-bold text-white uppercase font-mono flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-indigo-400" /> Institutional Identities ({users.length})
          </h3>
          <button
            onClick={fetchUsers}
            className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-mono font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Users
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase">
                <th className="py-3 px-4">User ID</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Current Role</th>
                <th className="py-3 px-4">Role Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/30">
                  <td className="py-3.5 px-4 text-indigo-300 font-bold">{u.id}</td>
                  <td className="py-3.5 px-4 text-white font-sans font-semibold">{u.name}</td>
                  <td className="py-3.5 px-4 text-slate-400">{u.email}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-md bg-indigo-950 border border-indigo-800 text-indigo-300 font-bold">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={u.role}
                      onChange={(e) => updateUserRole(u.id, e.target.value)}
                      className="bg-slate-950 border border-slate-800 text-slate-300 rounded-lg px-2 py-1 outline-none text-xs focus:border-indigo-500"
                    >
                      <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                      <option value="RISK_MANAGER">RISK_MANAGER</option>
                      <option value="COMPLIANCE_OFFICER">COMPLIANCE_OFFICER</option>
                      <option value="AUDITOR">AUDITOR</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}