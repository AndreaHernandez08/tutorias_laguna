import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getTutoria, updateTutoria } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import TutoriaForm from '../components/TutoriaForm.jsx';
import Estado from '../components/Estado.jsx';

export default function TutoriaEditar() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [inicial, setInicial] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancel = false;
    getTutoria(id)
      .then((t) => {
        if (cancel) return;
        if (t.creadoPor?._id !== user.id && !isAdmin) {
          setError('Solo el autor o un administrador puede editar esta tutoría.');
          return;
        }
        setInicial({
          titulo: t.titulo,
          materia: t.materia,
          modalidad: t.modalidad,
          campus: t.campus,
          tutorNombre: t.tutorNombre,
          carrera: t.carrera || '',
          semestre: t.semestre ?? '',
          descripcion: t.descripcion,
          dias: t.dias,
          horario: t.horario,
          cupo: t.cupo,
          costo: t.costo,
          contacto: t.contacto
        });
      })
      .catch((err) => { if (!cancel) setError(err.message); });
    return () => {
      cancel = true;
    };
  }, [id, user.id, isAdmin]);

  const guardar = async (datos) => {
    await updateTutoria(id, datos);
    navigate(`/tutorias/${id}`);
  };

  if (error) {
    return (
      <Estado tipo="error" mensaje={error}>
        <Link to={`/tutorias/${id}`} className="btn btn-ghost">Volver</Link>
      </Estado>
    );
  }
  if (!inicial) return <Estado tipo="loading" mensaje="Cargando tutoría..." />;

  return (
    <section className="narrow">
      <h1>Editar tutoría</h1>
      <TutoriaForm inicial={inicial} onSubmit={guardar} textoBoton="Guardar cambios" />
    </section>
  );
}
