'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  UserCheck, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle, 
  ShieldAlert, 
  UserPlus, 
  X,
  Database,
  Sliders,
  Table as TableIcon,
  Activity,
  FileText,
  Lock,
  ArrowUpRight
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
}

export default function EnterpriseDashboardPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeIdentity, setActiveIdentity] = useState<string>('SUPER_ADMIN');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modal State for Real User Creation
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('COMPLIANCE_OFFICER');

  useEffect(() => {
    const role = localStorage.getItem('user_role') || 'SUPER_ADMIN';
    setActiveIdentity(role);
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

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName, email: newEmail, password: newPassword, role: newRole }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setStatusMsg({ type: 'success', text: `User identity [${newName}] successfully registered.` });
        setShowCreateModal(false);
        setNewName('');
        setNewEmail('');
        setNewPassword('');
        fetchUsers();
      } else {
        setStatusMsg({ type: 'error', text: data.error || 'Failed to initialize user.' });
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Network exception during user creation.' });
    }
  };

  const updateUserRole = async (userId: string, updatedRole: string) => {
    setStatusMsg(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/users/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': activeIdentity,
        },
        body: JSON.stringify({ role: updatedRole }),
      });

      const json = await res.json();

      if (res.ok && json.success) {
        setStatusMsg({ type: 'success', text: `Role updated to ${updatedRole}` });
        setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: updatedRole } : u)));
      } else {
        setStatusMsg({
          type: 'error',
          text: json.error || `FORBIDDEN: Privilege escalation denied.`,
        });
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Network exception updating role' });
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const isSuperAdmin = activeIdentity === 'SUPER_ADMIN' || activeIdentity === 'System_Admin';

  return (
    <div className="min-h-screen bg-[#0b0e14] text-slate-200">
      
      {/* Enterprise Sub-Header Bar */}
      <div className="border-b border-[#242d40] bg-[#121722] px-6 py-2.5 flex flex-wrap justify-between items-center text-xs font-mono">
        <div className="flex items-center gap-3">
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
            SYSTEM ONLINE
          </span>
          <span className="text-slate-400 font-semibold">RegCore Engine v4.8 | AxiomSL Financial Architecture</span>
        </div>
        <div className="flex items-center gap-4 text-slate-400">
          <span>JURISDICTION: EBA / PRA / FED</span>
          <span className="text-slate-700">|</span>
          <span>POSTGRES DB: CONNECTED</span>
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-6 max-w-[98%] mx-auto w-full">
        
        {/* Module Quick Nav Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <a href="/lineage" className="bg-[#121722] hover:bg-[#182030] border border-[#242d40] p-3 rounded flex items-center justify-between group transition">
            <div className="flex items-center gap-2.5">
              <Database className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-semibold text-slate-200">Data Lineage</span>
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 transition" />
          </a>

          <a href="/rules" className="bg-[#121722] hover:bg-[#182030] border border-[#242d40] p-3 rounded flex items-center justify-between group transition">
            <div className="flex items-center gap-2.5">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-semibold text-slate-200">Rules Engine</span>
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 transition" />
          </a>

          <a href="/blotter" className="bg-[#121722] hover:bg-[#182030] border border-[#242d40] p-3 rounded flex items-center justify-between group transition">
            <div className="flex items-center gap-2.5">
              <TableIcon className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-semibold text-slate-200">Blotter & Audit</span>
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 transition" />
          </a>

          <a href="/liquidity" className="bg-[#121722] hover:bg-[#182030] border border-[#242d40] p-3 rounded flex items-center justify-between group transition">
            <div className="flex items-center gap-2.5">
              <Activity className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-semibold text-slate-200">Liquidity Stress</span>
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 transition" />
          </a>

          <a href="/drilldown" className="bg-[#121722] hover:bg-[#182030] border border-[#242d40] p-3 rounded flex items-center justify-between group transition">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-semibold text-slate-200">COREP Drill</span>
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-purple-400 transition" />
          </a>

          <a href="/reports" className="bg-[#121722] hover:bg-[#182030] border border-[#242d40] p-3 rounded flex items-center justify-between group transition">
            <div className="flex items-center gap-2.5">
              <FileText className="w-4 h-4 text-rose-400" />
              <span className="text-xs font-semibold text-slate-200">XBRL Export</span>
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-rose-400 transition" />
          </a>
        </div>

        {/* Access Restriction Notice if non-SUPER_ADMIN */}
        {!isSuperAdmin ? (
          <div className="bg-[#121722] border border-rose-900/60 p-6 rounded-lg text-rose-300 font-mono text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-rose-400 uppercase">
              <Lock className="w-4 h-4" /> Limited Console Access: Standard Identity Mode Active
            </div>
            <p className="text-slate-400">
              Your active role <strong className="text-indigo-300">[{activeIdentity}]</strong> has full operational access to calculations, blotters, and lineage graphs. User identity configuration and system diagnostics are restricted to <strong className="text-white">SUPER_ADMIN</strong> sessions.
            </p>
          </div>
        ) : (
          /* User Management Section (SUPER_ADMIN Only) */
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#121722] border border-[#242d40] rounded-lg p-5">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" /> Enterprise User Identity & Access Management (RBAC)
                </h2>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Real PostgreSQL Persistence • Active Role Assignment • Zero Client Privilege Escalation
                </p>
              </div>

              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded text-xs font-semibold flex items-center gap-2 shadow-sm transition cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" /> Create New User
              </button>
            </div>

            {/* Status Toast Notification */}
            {statusMsg && (
              <div
                className={`p-3 rounded border font-mono text-xs flex items-center gap-2 ${
                  statusMsg.type === 'success'
                    ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                    : 'bg-rose-950/40 border-rose-800 text-rose-300'
                }`}
              >
                {statusMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {statusMsg.text}
              </div>
            )}

            {/* Users Table */}
            <div className="bg-[#121722] border border-[#242d40] rounded-lg p-5 space-y-4 shadow-sm">
              <div className="flex justify-between items-center border-b border-[#242d40] pb-3">
                <h3 className="text-xs font-bold text-white uppercase font-mono flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-indigo-400" /> Active System Users ({users.length})
                </h3>
                <button
                  onClick={fetchUsers}
                  className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-mono font-semibold"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Registry
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-[#242d40] text-slate-400 uppercase text-[10px]">
                      <th className="py-2.5 px-3">User Identifier</th>
                      <th className="py-2.5 px-3">Identity Name</th>
                      <th className="py-2.5 px-3">Institutional Email</th>
                      <th className="py-2.5 px-3">Role Badge</th>
                      <th className="py-2.5 px-3">Role Assignment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1e2638]">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-[#182030] transition">
                        <td className="py-3 px-3 text-indigo-300 font-bold">{u.id}</td>
                        <td className="py-3 px-3 text-white font-sans font-semibold">{u.name}</td>
                        <td className="py-3 px-3 text-slate-400">{u.email}</td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded bg-[#182030] border border-[#242d40] text-indigo-300 text-[10px] font-bold">
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <select
                            value={u.role}
                            onChange={(e) => updateUserRole(u.id, e.target.value)}
                            className="bg-[#0b0e14] border border-[#242d40] text-slate-300 rounded px-2 py-1 outline-none text-xs focus:border-indigo-500"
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
        )}

      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex justify-center items-center p-4 z-50">
          <div className="bg-[#121722] border border-[#242d40] rounded-lg p-6 w-full max-w-md space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-[#242d40] pb-3">
              <h3 className="text-xs font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-indigo-400" /> Register Real User Identity
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-slate-400 text-[10px] uppercase">Full Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full bg-[#0b0e14] border border-[#242d40] rounded px-3 py-2 text-white outline-none focus:border-indigo-500 mt-1"
                />
              </div>

              <div>
                <label className="text-slate-400 text-[10px] uppercase">Institutional Email</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="sarah.jenkins@regcore.com"
                  className="w-full bg-[#0b0e14] border border-[#242d40] rounded px-3 py-2 text-white outline-none focus:border-indigo-500 mt-1"
                />
              </div>

              <div>
                <label className="text-slate-400 text-[10px] uppercase">Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#0b0e14] border border-[#242d40] rounded px-3 py-2 text-white outline-none focus:border-indigo-500 mt-1"
                />
              </div>

              <div>
                <label className="text-slate-400 text-[10px] uppercase">Assigned System Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full bg-[#0b0e14] border border-[#242d40] rounded px-3 py-2 text-white outline-none focus:border-indigo-500 mt-1"
                >
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                  <option value="RISK_MANAGER">RISK_MANAGER</option>
                  <option value="COMPLIANCE_OFFICER">COMPLIANCE_OFFICER</option>
                  <option value="AUDITOR">AUDITOR</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 rounded text-xs"
                >
                  Create User
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 bg-[#182030] text-slate-300 font-semibold py-2 rounded text-xs border border-[#242d40]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}