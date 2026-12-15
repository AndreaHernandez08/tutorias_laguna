import { MATERIAS, MODALIDADES, CAMPUS } from '../constants/catalogos.js';

// Validación rápida antes de llegar al controlador.
// En POST revisa obligatorios; en PUT solo valida lo que venga.
export function validarTutoria(req, res, next) {
    const body = req.body || {};
    const esAlta = req.method === 'POST';
    const { titulo, materia, modalidad, campus } = body;

    if (esAlta && (!titulo || !materia || !modalidad || !campus)) {
        return res.status(400).json({ error: 'titulo, materia, modalidad y campus son obligatorios' });
    }
    if (materia !== undefined && !MATERIAS.includes(materia)) {
        return res.status(400).json({ error: `materia inválida. Utiliza: ${MATERIAS.join(', ')}` });
    }
    if (modalidad !== undefined && !MODALIDADES.includes(modalidad)) {
        return res.status(400).json({ error: `modalidad inválida. Utiliza: ${MODALIDADES.join(', ')}` });
    }
    if (campus !== undefined && !CAMPUS.includes(campus)) {
        return res.status(400).json({ error: `campus inválido. Utiliza: ${CAMPUS.join(', ')}` });
    }
    next();
}
