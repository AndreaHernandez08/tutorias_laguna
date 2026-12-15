import { useNavigate } from 'react-router-dom';
import { createTutoria } from '../services/api.js';
import TutoriaForm from '../components/TutoriaForm.jsx';

export default function TutoriaNueva() {
  const navigate = useNavigate();

  const guardar = async (datos) => {
    const nueva = await createTutoria(datos);
    navigate(`/tutorias/${nueva._id}`); // tras crear, redirige al detalle
  };

  return (
    <section className="narrow">
      <h1>Publicar una tutoría</h1>
      <p className="muted">Los campos con * son obligatorios.</p>
      <TutoriaForm onSubmit={guardar} />
    </section>
  );
}
