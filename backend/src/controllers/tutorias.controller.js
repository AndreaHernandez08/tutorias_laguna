import Tutoria from '../models/Tutoria.js';
import { MATERIAS, MODALIDADES, CAMPUS, DIAS } from '../constants/catalogos.js';

// Campos que el cliente puede mandar (evita que modifiquen creadoPor, _id, etc.)
const CAMPOS_EDITABLES = [
    'titulo', 'materia', 'modalidad', 'campus', 'tutorNombre', 'carrera',
    'semestre', 'descripcion', 'dias', 'horario', 'cupo', 'costo', 'contacto',
];

function tomarCampos(body = {}) {
    const datos = {};
    for (const campo of CAMPOS_EDITABLES) {
        if (body[campo] !== undefined) datos[campo] = body[campo];
    }
    return datos;
}

function escaparRegex(texto) {
    return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/tutorias/catalogos
export function catalogos(_req, res) {
    res.json({ data: { materias: MATERIAS, modalidades: MODALIDADES, campus: CAMPUS, dias: DIAS } });
}

// GET /api/tutorias?materia=&modalidad=&campus=&q=
export async function listar(req, res, next) {
    try {
        const filtro = {};

        if (req.query.materia) filtro.materia = String(req.query.materia);
        if (req.query.modalidad) filtro.modalidad = String(req.query.modalidad);
        if (req.query.campus) filtro.campus = String(req.query.campus);

        if (req.query.q && String(req.query.q).trim()) {
            const rx = new RegExp(escaparRegex(String(req.query.q).trim()), 'i');
            filtro.$or = [{ titulo: rx }, { tutorNombre: rx }, { descripcion: rx }];
        }

        const data = await Tutoria.find(filtro)
            .sort({ createdAt: -1 })
            .populate('creadoPor', 'nombre');
        res.json({ data });
    } catch (err) {
        next(err);
    }
}

// GET /api/tutorias/:id
export async function obtenerPorId(req, res, next) {
    try {
        const item = await Tutoria.findById(req.params.id).populate('creadoPor', 'nombre');
        if (!item) {
            return res.status(404).json({ error: 'Tutoría no encontrada' });
        }
        res.json({ data: item });
    } catch (err) {
        next(err);
    }
}

// POST /api/tutorias  (requiere login)
export async function crear(req, res, next) {
    try {
        const item = await Tutoria.create({ ...tomarCampos(req.body), creadoPor: req.user.id });
        res.status(201).json({ data: item });
    } catch (err) {
        next(err);
    }
}

// PUT /api/tutorias/:id  (requiere login; solo el autor o un admin)
export async function actualizar(req, res, next) {
    try {
        const item = await Tutoria.findById(req.params.id);
        if (!item) {
            return res.status(404).json({ error: 'Tutoría no encontrada' });
        }

        const esAutor = item.creadoPor.toString() === req.user.id;
        if (!esAutor && req.user.rol !== 'admin') {
            return res.status(403).json({ error: 'Solo el autor o un administrador puede editar esta tutoría' });
        }

        Object.assign(item, tomarCampos(req.body));
        await item.save(); // corre las validaciones del esquema
        res.json({ data: item });
    } catch (err) {
        next(err);
    }
}

// DELETE /api/tutorias/:id  (solo admin, lo controla el middleware de la ruta)
export async function eliminar(req, res, next) {
    try {
        const item = await Tutoria.findByIdAndDelete(req.params.id);
        if (!item) {
            return res.status(404).json({ error: 'Tutoría no encontrada' });
        }
        res.json({ ok: true, mensaje: 'Tutoría eliminada' });
    } catch (err) {
        next(err);
    }
}
