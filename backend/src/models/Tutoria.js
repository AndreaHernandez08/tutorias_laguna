import mongoose from 'mongoose';
import { MATERIAS, MODALIDADES, CAMPUS, DIAS } from '../constants/catalogos.js';

const tutoriaSchema = new mongoose.Schema(
  {
    titulo: {
      type: String,
      required: [true, 'El título es obligatorio'],
      trim: true,
      minlength: [5, 'El título debe tener al menos 5 caracteres'],
      maxlength: [100, 'El título no puede pasar de 100 caracteres']
    },
    materia: {
      type: String,
      required: [true, 'La materia es obligatoria'],
      enum: { values: MATERIAS, message: 'Materia no válida: {VALUE}' }
    },
    modalidad: {
      type: String,
      required: [true, 'La modalidad es obligatoria'],
      enum: { values: MODALIDADES, message: 'Modalidad no válida: {VALUE}' }
    },
    campus: {
      type: String,
      required: [true, 'El campus es obligatorio'],
      enum: { values: CAMPUS, message: 'Campus no válido: {VALUE}' }
    },
    tutorNombre: {
      type: String,
      required: [true, 'El nombre del tutor es obligatorio'],
      trim: true,
      maxlength: [80, 'El nombre del tutor no puede pasar de 80 caracteres']
    },
    carrera: {
      type: String,
      trim: true,
      maxlength: [80, 'La carrera no puede pasar de 80 caracteres']
    },
    semestre: {
      type: Number,
      min: [1, 'El semestre mínimo es 1'],
      max: [12, 'El semestre máximo es 12']
    },
    descripcion: {
      type: String,
      required: [true, 'La descripción es obligatoria'],
      trim: true,
      minlength: [20, 'La descripción debe tener al menos 20 caracteres'],
      maxlength: [1000, 'La descripción no puede pasar de 1000 caracteres']
    },
    dias: {
      type: [{ type: String, enum: { values: DIAS, message: 'Día no válido: {VALUE}' } }],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Selecciona al menos un día'
      }
    },
    horario: {
      type: String,
      required: [true, 'El horario es obligatorio'],
      trim: true,
      maxlength: [40, 'El horario no puede pasar de 40 caracteres']
    },
    cupo: {
      type: Number,
      default: 5,
      min: [1, 'El cupo mínimo es 1'],
      max: [30, 'El cupo máximo es 30']
    },
    costo: {
      type: Number,
      default: 0,
      min: [0, 'El costo no puede ser negativo']
    },
    contacto: {
      type: String,
      required: [true, 'El contacto es obligatorio (correo o WhatsApp)'],
      trim: true,
      maxlength: [100, 'El contacto no puede pasar de 100 caracteres']
    },
    creadoPor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

tutoriaSchema.index({ materia: 1, modalidad: 1, campus: 1 });

export default mongoose.model('Tutoria', tutoriaSchema);
