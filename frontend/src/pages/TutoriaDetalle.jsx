import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteTutoria, getTutoria } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Estado from '../components/Estado.jsx';

export default function TutoriaDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [tutoria, setTutoria] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [errorAccion, setErrorAccion] = useState('');
  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    let cancel = false;
    setCargando(true);
    getTutoria(id)
      .then((t) => { if (!cancel) setTutoria(t); })
      .catch((err) => {
        if (!cancel) setError(err.status === 404 ? 'Esta tutoría no existe o fue eliminada.' : err.message);
      })
      .finally(() => { if (!cancel) setCargando(false); });
    return () => {
      cancel = true;
    };
  }, [id]);

  const eliminar = async () => {
    if (!window.confirm(`¿Eliminar "${tutoria.titulo}"? Esta acción no se puede deshacer.`)) return;
    setEliminando(true);
    setErrorAccion('');
    try {
      await deleteTutoria(id);
      navigate('/tutorias', { replace: true });
    } catch (err) {
      setErrorAccion(err.message);
      setEliminando(false);
    }
  };

  if (cargando) return <Estado tipo="loading" mensaje="Cargando tutoría..." />;
  if (error) {
    return (
      <Estado tipo="error" mensaje={error}>
        <Link to="/tutorias" className="btn btn-ghost">Volver al listado</Link>
      </Estado>
    );
  }

  const esAutor = user && tutoria.creadoPor?._id === user.id;
  const puedeEditar = esAutor || isAdmin;

  return (
    <article>
      <Link to="/tutorias" className="btn btn-link">← Volver al listado</Link>

      <div className="card detalle">
        <div className="card-tags">
          <span className="tag">{tutoria.materia}</span>
          <span className="tag">{tutoria.modalidad}</span>
          <span className="tag">{tutoria.campus}</span>
        </div>

        <h1>{tutoria.titulo}</h1>
        <p className="muted">
          Imparte <strong>{tutoria.tutorNombre}</strong>
          {tutoria.carrera && ` · ${tutoria.carrera}`}
          {tutoria.semestre && ` · ${tutoria.semestre}° semestre`}
        </p>

        <p className="descripcion">{tutoria.descripcion}</p>

        <dl className="datos">
          <div><dt>Días</dt><dd>{tutoria.dias.join(', ')}</dd></div>
          <div><dt>Horario</dt><dd>{tutoria.horario}</dd></div>
          <div><dt>Cupo</dt><dd>{tutoria.cupo} estudiantes</dd></div>
          <div><dt>Costo</dt><dd>{tutoria.costo > 0 ? `$${tutoria.costo} MXN por sesión` : 'Gratis'}</dd></div>
          <div><dt>Contacto</dt><dd>{tutoria.contacto}</dd></div>
          <div><dt>Publicado por</dt><dd>{tutoria.creadoPor?.nombre || '—'}</dd></div>
        </dl>

        {errorAccion && <div className="alert alert-error">{errorAccion}</div>}

        {(puedeEditar || isAdmin) && (
          <div className="acciones">
            {puedeEditar && (
              <Link to={`/tutorias/${id}/editar`} className="btn btn-ghost">Editar</Link>
            )}
            {/* Solo el admin ve el botón Eliminar */}
            {isAdmin && (
              <button className="btn btn-danger" onClick={eliminar} disabled={eliminando}>
                {eliminando ? 'Eliminando...' : 'Eliminar'}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
