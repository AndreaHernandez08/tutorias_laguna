import { Link } from 'react-router-dom';

export default function TutoriaCard({ tutoria }) {
  return (
    <Link to={`/tutorias/${tutoria._id}`} className="card tutoria-card">
      <div className="card-tags">
        <span className="tag">{tutoria.materia}</span>
        <span className={`tag tag-${tutoria.modalidad === 'En línea' ? 'online' : tutoria.modalidad === 'Híbrida' ? 'hibrida' : 'presencial'}`}>
          {tutoria.modalidad}
        </span>
      </div>
      <h3>{tutoria.titulo}</h3>
      <p className="muted">
        {tutoria.tutorNombre} · {tutoria.campus}
      </p>
      <p className="card-meta">
        <span>{tutoria.dias.join(', ')}</span>
        <span>{tutoria.horario}</span>
      </p>
      <p className="precio">{tutoria.costo > 0 ? `$${tutoria.costo} MXN / sesión` : 'Gratis'}</p>
    </Link>
  );
}
