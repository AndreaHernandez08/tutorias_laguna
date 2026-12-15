import { Link } from 'react-router-dom';

export default function NoEncontrado() {
  return (
    <section className="estado">
      <h1 className="big">404</h1>
      <p>La página que buscas no existe.</p>
      <Link to="/" className="btn btn-primary">Ir al inicio</Link>
    </section>
  );
}
