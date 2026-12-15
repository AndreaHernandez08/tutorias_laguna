import mongoose from 'mongoose';
import { ROLES } from '../constants/catalogos.js';

const userSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
      minlength: [2, 'El nombre debe tener al menos 2 caracteres'],
      maxlength: [80, 'El nombre no puede pasar de 80 caracteres']
    },
    email: {
      type: String,
      required: [true, 'El correo es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'El correo no es válido']
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    rol: {
      type: String,
      enum: { values: ROLES, message: 'Rol no válido' },
      default: 'usuario'
    }
  },
  { timestamps: true }
);

userSchema.methods.toPublic = function () {
  return { id: this._id, nombre: this.nombre, email: this.email, rol: this.rol };
};

export default mongoose.model('User', userSchema);
