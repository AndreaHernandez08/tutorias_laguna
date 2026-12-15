import { Routes, Route } from 'react-router-dom';
import Header from './components/Header.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Inicio from './pages/Inicio.jsx';
import TutoriasLista from './pages/TutoriasLista.jsx';
import TutoriaDetalle from './pages/TutoriaDetalle.jsx';
import TutoriaNueva from './pages/TutoriaNueva.jsx';
import TutoriaEditar from './pages/TutoriaEditar.jsx';
import Login from './pages/Login.jsx';
import Registro from './pages/Registro.jsx';
import NoEncontrado from './pages/NoEncontrado.jsx';

export default function App() {
  return (
    <>
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/tutorias" element={<TutoriasLista />} />
          {/* /tutorias/nueva va antes de /tutorias/:id */}
          <Route
            path="/tutorias/nueva"
            element={
              <ProtectedRoute>
                <TutoriaNueva />
              </ProtectedRoute>
            }
          />
          <Route path="/tutorias/:id" element={<TutoriaDetalle />} />
          <Route
            path="/tutorias/:id/editar"
            element={
              <ProtectedRoute>
                <TutoriaEditar />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="*" element={<NoEncontrado />} />
        </Routes>
      </main>
      <footer className="footer">
        Tutorías Laguna · Desarrollo Web Fullstack I · Proyecto #7
      </footer>
    </>
  );
}
