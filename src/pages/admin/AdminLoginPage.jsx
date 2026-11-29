import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { LockKey, Warning } from '@phosphor-icons/react';
import { useAuth } from '../../contexts/authStore';

export function AdminLoginPage() {
  const { isAdmin, supabaseReady, signInWithPassword } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const { error: signInErr } = await signInWithPassword(email.trim(), password);
    setSubmitting(false);

    if (signInErr) {
      setError(signInErr.message || 'Sign-in failed.');
      return;
    }

    navigate('/admin', { replace: true });
  };

  return (
    <div className="bg-[#FFFFFF] min-h-[calc(100dvh-64px)] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full border border-[#E5E7EB] rounded-2xl p-8 space-y-6">
        <div className="space-y-2 border-b border-[#F3F4F6] pb-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#F4F5F7] text-[#111111] text-xs font-semibold rounded-full">
            <LockKey size={13} weight="bold" />
            Admin Portal
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111111]">
            Administrator Sign In
          </h1>
          <p className="text-xs text-[#6B7280]">
            Admin-only access. Roles are verified on the server via Supabase RLS.
          </p>
        </div>

        {!supabaseReady && (
          <div className="p-3.5 bg-[#F4F5F7] border border-[#E5E7EB] rounded-lg flex items-start gap-2.5 text-xs text-[#6B7280]">
            <Warning size={16} weight="bold" className="text-[#111111] shrink-0 mt-0.5" />
            <span>
              Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to{' '}
              <code>.env.local</code>, apply migrations, and promote your user in{' '}
              <code>public.profiles</code> to sign in.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="block text-xs font-semibold text-[#111111]">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D1D5DB] rounded-lg text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-[#111111]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D1D5DB] rounded-lg text-sm"
            />
          </div>

          {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}

          <button
            type="submit"
            disabled={submitting || !supabaseReady}
            className="w-full py-3 bg-[#111111] hover:bg-[#262626] disabled:opacity-50 text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
