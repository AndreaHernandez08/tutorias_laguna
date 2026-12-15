import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Header() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const salir = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          Tutorías Laguna
        </Link>

        <nav className="nav-links">
          <NavLink to="/tutorias" end>Tutorías</NavLink>
          <NavLink to="/tutorias/nueva">Publicar</NavLink>

          {user ? (
            <>
              <span className="nav-user">
                {user.nombre}
                <span className={`badge ${isAdmin ? 'badge-admin' : ''}`}>{user.rol}</span>
              </span>
              <button className="btn btn-ghost" onClick={salir}>Salir</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Entrar</NavLink>
              <Link to="/registro" className="btn btn-primary btn-sm">Registrarse</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
