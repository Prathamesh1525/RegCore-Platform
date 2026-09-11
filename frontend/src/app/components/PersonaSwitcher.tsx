'use client';

import React, { useState, useEffect } from 'react';
import { UserCheck, ShieldAlert, Eye } from 'lucide-react';

export type Role = 'Compliance_Officer' | 'Risk_Analyst' | 'External_Auditor';

export default function PersonaSwitcher() {
  const [role, setRole] = useState<Role>('Compliance_Officer');

  useEffect(() => {
    const saved = (localStorage.getItem('user_role') as Role) || 'Compliance_Officer';
    setRole(saved);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value as Role;
    setRole(newRole);
    localStorage.setItem('user_role', newRole);
    window.dispatchEvent(new CustomEvent('personaChanged', { detail: newRole }));
  };

  return (
    <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-xl">
      {role === 'Compliance_Officer' && <UserCheck className="w-4 h-4 text-emerald-400" />}
      {role === 'Risk_Analyst' && <ShieldAlert className="w-4 h-4 text-amber-400" />}
      {role === 'External_Auditor' && <Eye className="w-4 h-4 text-sky-400" />}

      <select
        value={role}
        onChange={handleChange}
        className="bg-slate-950 text-slate-100 font-mono text-xs font-bold rounded-lg px-3 py-1 border border-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
      >
        <option value="Compliance_Officer">Compliance Officer (Admin)</option>
        <option value="Risk_Analyst">Risk Analyst (Restricted)</option>
        <option value="External_Auditor">External Auditor (Read Only)</option>
      </select>
    </div>
  );
}