'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, Mail, ArrowRight, User, Shield } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

export default function LoginPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  
  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('Compliance_Officer');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const endpoint = isSignUp ? '/api/v1/auth/register' : '/api/v1/auth/login';
    const payload = isSignUp 
      ? { email, password, name, role } 
      : { email, password };

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        localStorage.setItem('auth_token', data.token);
        localStorage.setItem('user_role', data.user.role);
        router.push('/');
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch (err: any) {
      setError(err.message || 'Server connection error');
    } finally {
      setLoading(false);
    }
  };

  const setDemoCredentials = () => {
    setIsSignUp(false);
    setEmail('compliance@regcore.com');
    setPassword('RegCore@2026!');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full space-y-6 shadow-2xl">
        
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex bg-indigo-600 p-3 rounded-2xl shadow-lg shadow-indigo-500/30">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white">RegCore Platform Access</h1>
          <p className="text-xs text-slate-400">Institutional Regulatory & QA Control Center</p>
        </div>

        {/* Error Alert Box */}
        {error && (
          <div className="p-3 bg-rose-950/80 border border-rose-800 rounded-xl text-xs font-mono text-rose-300">
            {error}
          </div>
        )}

        {/* Form Controls */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <>
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sarah Jenkins"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1">Assign Platform Role</label>
                <div className="relative">
                  <Shield className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono appearance-none"
                  >
                    <option value="Compliance_Officer">Compliance Officer</option>
                    <option value="Risk_Manager">Risk Manager</option>
                    <option value="Trading_Desk">Trading Desk</option>
                    <option value="Auditor">Auditor</option>
                    <option value="System_Admin">System Admin</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-mono text-slate-400 block mb-1">Institutional Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="compliance@regcore.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-mono text-slate-400 block mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition cursor-pointer"
          >
            {loading 
              ? (isSignUp ? 'Creating Account...' : 'Authenticating...') 
              : (isSignUp ? 'Create New Account' : 'Sign In to Platform')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Mode Switcher Footer */}
        <div className="pt-4 border-t border-slate-800 flex flex-col gap-3 text-center">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
            }}
            className="text-xs text-indigo-400 hover:text-indigo-300 transition font-medium cursor-pointer"
          >
            {isSignUp ? 'Already have an account? Sign In' : 'Need an institutional account? Sign Up'}
          </button>

          {/* Quick Demo Autofill Badge */}
          {!isSignUp && (
            <button
              type="button"
              onClick={setDemoCredentials}
              className="text-[11px] font-mono bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white py-1.5 px-3 rounded-lg transition"
            >
              Autofill Seeded Demo Account
            </button>
          )}
        </div>

      </div>
    </div>
  );
}