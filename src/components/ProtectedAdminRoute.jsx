import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/authStore';

export function ProtectedAdminRoute({ children }) {
  const { loading, session, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[calc(100dvh-68px)] flex items-center justify-center bg-[#F6F6F3]">
        <span className="font-mono text-xs uppercase tracking-widest text-[#555B66]">
          Verifying Admin Session...
        </span>
      </div>
    );
  }

  if (!session || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
