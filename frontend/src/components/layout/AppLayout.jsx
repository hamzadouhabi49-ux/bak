import Sidebar from "./Sidebar";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../lib/auth";

export default function AppLayout({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-neutral-400">
        <div className="shimmer px-6 py-3 rounded-md">Chargement...</div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return (
    <div className="min-h-screen flex bg-black text-white">
      <Sidebar />
      <main className="flex-1 ml-64 p-6 lg:p-10 relative z-10" data-testid="main-content">
        {children}
      </main>
    </div>
  );
}
