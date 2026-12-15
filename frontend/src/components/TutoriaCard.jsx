import { Link } from 'react-router-dom';

const DIAS_CORTOS = {
  Lunes: 'Lun', Martes: 'Mar', 'Miércoles': 'Mié', Jueves: 'Jue', Viernes: 'Vie', 'Sábado': 'Sáb'
};

// Fila de la lista de tutorías
export default function TutoriaCard({ tutoria }) {
  const dias = tutoria.dias.map((d) => DIAS_CORTOS[d] || d).join(', ');

  return (
    <Link to={`/tutorias/${tutoria._id}`} className="fila">
      <div className="fila-principal">
        <span className="fila-materia">{tutoria.materia}</span>
        <span className="fila-titulo">{tutoria.titulo}</span>
        <span className="fila-tutor">{tutoria.tutorNombre} · {tutoria.campus}</span>
      </div>

      <div className="fila-dato">
        <span className="fila-etiqueta">Horario</span>
        <span>{dias}</span>
        <span className="fila-sub">{tutoria.horario}</span>
      </div>

      <div className="fila-dato">
        <span className="fila-etiqueta">Modalidad</span>
        <span>{tutoria.modalidad}</span>
        <span className="fila-sub">Cupo: {tutoria.cupo}</span>
      </div>

      <div className="fila-costo">
        {tutoria.costo > 0 ? <>${tutoria.costo}<small> / sesión</small></> : <span className="gratis">Gratis</span>}
      </div>
    </Link>
  );
}
