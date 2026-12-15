import { Router } from 'express';
import {
    catalogos,
    listar,
    obtenerPorId,
    crear,
    actualizar,
    eliminar,
} from '../controllers/tutorias.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validarTutoria } from '../middleware/validarTutoria.js';

const router = Router();

// Públicas
router.get('/catalogos', catalogos); // va antes de /:id
router.get('/', listar);
router.get('/:id', obtenerPorId);

// Protegidas
router.post('/', requireAuth, validarTutoria, crear);
router.put('/:id', requireAuth, validarTutoria, actualizar);
router.delete('/:id', requireAuth, requireRole('admin'), eliminar);

export default router;
