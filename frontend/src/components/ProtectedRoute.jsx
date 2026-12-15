import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Estado from './Estado.jsx';

// Si no hay sesión, manda a /login y después regresa a donde iba
export default function ProtectedRoute({ children }) {
  const { user, cargando } = useAuth();
  const location = useLocation();

  if (cargando) return <Estado tipo="loading" mensaje="Verificando sesión..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}
