// Script de datos de ejemplo: npm run seed
// Crea un admin, un usuario y tutorías con sabor lagunero.
// Las contraseñas se leen del .env (no se suben al repo).
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Tutoria from '../models/Tutoria.js';

const {
  SEED_ADMIN_NOMBRE = 'Administrador',
  SEED_ADMIN_EMAIL,
  SEED_ADMIN_PASSWORD,
  SEED_USER_NOMBRE = 'Usuario Demo',
  SEED_USER_EMAIL,
  SEED_USER_PASSWORD
} = process.env;

if (!SEED_ADMIN_EMAIL || !SEED_ADMIN_PASSWORD || !SEED_USER_EMAIL || !SEED_USER_PASSWORD) {
  console.error('Define SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_USER_EMAIL y SEED_USER_PASSWORD en .env');
  process.exit(1);
}

async function upsertUser(nombre, email, password, rol) {
  const passwordHash = await bcrypt.hash(password, 10);
  return User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { nombre, email: email.toLowerCase(), passwordHash, rol },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );
}

const tutorias = (adminId, userId) => [
  {
    titulo: 'Repaso de derivadas para el primer parcial',
    materia: 'Cálculo Diferencial',
    modalidad: 'Presencial',
    campus: 'ITL Torreón',
    tutorNombre: 'Mariana López Ibarra',
    carrera: 'Ing. Industrial',
    semestre: 5,
    descripcion: 'Resolvemos ejercicios de límites, regla de la cadena y derivadas implícitas tipo examen. Nos vemos en la biblioteca del Tec; trae tu calculadora y apuntes.',
    dias: ['Martes', 'Jueves'],
    horario: '16:00 - 18:00',
    cupo: 8,
    costo: 0,
    contacto: 'mariana.lopez@correo.itlalaguna.edu.mx',
    creadoPor: adminId
  },
  {
    titulo: 'POO en Java desde cero: clases, herencia e interfaces',
    materia: 'Programación Orientada a Objetos',
    modalidad: 'En línea',
    campus: 'Solo en línea',
    tutorNombre: 'Diego Arias Gómez',
    carrera: 'Ing. en Sistemas Computacionales',
    semestre: 7,
    descripcion: 'Sesiones por Meet donde armamos un mini proyecto (inventario de una tienda de abarrotes) aplicando encapsulamiento, herencia, polimorfismo e interfaces.',
    dias: ['Lunes', 'Miércoles'],
    horario: '19:00 - 20:30',
    cupo: 15,
    costo: 0,
    contacto: 'WhatsApp 871 123 4567',
    creadoPor: userId
  },
  {
    titulo: 'Integrales por partes y fracciones parciales',
    materia: 'Cálculo Integral',
    modalidad: 'Híbrida',
    campus: 'UAdeC Torreón',
    tutorNombre: 'Andrea Sofía Rodríguez',
    carrera: 'Ing. Mecatrónica',
    semestre: 6,
    descripcion: 'Una sesión presencial en la Facultad de Ingeniería y otra en línea para dudas. Enfoque en técnicas de integración y aplicaciones de área y volumen.',
    dias: ['Viernes'],
    horario: '12:00 - 14:00',
    cupo: 10,
    costo: 50,
    contacto: 'andrea.rodriguez@uadec.edu.mx',
    creadoPor: userId
  },
  {
    titulo: 'Normalización y consultas SQL para examen',
    materia: 'Bases de Datos',
    modalidad: 'Presencial',
    campus: 'ITL Torreón',
    tutorNombre: 'Giovanni García Favela',
    carrera: 'Ing. en Sistemas Computacionales',
    semestre: 7,
    descripcion: 'Practicamos 1FN, 2FN y 3FN con casos reales (una tortillería, un taller mecánico) y luego hacemos consultas con JOIN, GROUP BY y subconsultas en MySQL.',
    dias: ['Miércoles'],
    horario: '13:00 - 15:00',
    cupo: 12,
    costo: 0,
    contacto: 'WhatsApp 871 765 4321',
    creadoPor: adminId
  },
  {
    titulo: 'Inglés conversacional nivel B1',
    materia: 'Inglés',
    modalidad: 'En línea',
    campus: 'Solo en línea',
    tutorNombre: 'Fernanda Castañeda',
    carrera: 'Lic. en Lenguas',
    semestre: 8,
    descripcion: 'Practica speaking con temas cotidianos y preparación para el examen de liberación de inglés. Grupos pequeños para que todos participen.',
    dias: ['Martes', 'Sábado'],
    horario: '10:00 - 11:00',
    cupo: 6,
    costo: 80,
    contacto: 'fer.castaneda@gmail.com',
    creadoPor: userId
  },
  {
    titulo: 'Subneteo y configuración de routers en Packet Tracer',
    materia: 'Redes de Computadoras',
    modalidad: 'Presencial',
    campus: 'UTT Torreón',
    tutorNombre: 'Luis Ángel Hernández',
    carrera: 'TSU en TI',
    semestre: 4,
    descripcion: 'Aprende a calcular subredes con VLSM y configura routers y switches en Packet Tracer. Llevamos laptops al laboratorio de redes de la UTT.',
    dias: ['Jueves'],
    horario: '17:00 - 19:00',
    cupo: 10,
    costo: 0,
    contacto: 'luis.hernandez@utt.edu.mx',
    creadoPor: adminId
  },
  {
    titulo: 'Probabilidad para Ingeniería: distribuciones y ejercicios',
    materia: 'Probabilidad y Estadística',
    modalidad: 'Híbrida',
    campus: 'UJED Gómez Palacio',
    tutorNombre: 'Karla Reyes Soto',
    carrera: 'Ing. Química',
    semestre: 5,
    descripcion: 'Distribución binomial, Poisson y normal con ejemplos de control de calidad en la industria lagunera. Incluye guía de ejercicios resueltos.',
    dias: ['Lunes', 'Viernes'],
    horario: '15:00 - 16:30',
    cupo: 9,
    costo: 30,
    contacto: 'WhatsApp 871 222 3344',
    creadoPor: userId
  },
  {
    titulo: 'Física I: cinemática y leyes de Newton',
    materia: 'Física',
    modalidad: 'Presencial',
    campus: 'Tec de Monterrey Laguna',
    tutorNombre: 'Ricardo Montes',
    carrera: 'Ing. Civil',
    semestre: 3,
    descripcion: 'Resolvemos problemas de tiro parabólico, planos inclinados y diagramas de cuerpo libre. Ideal si vas atrasado para el segundo parcial.',
    dias: ['Martes'],
    horario: '18:00 - 20:00',
    cupo: 7,
    costo: 0,
    contacto: 'ricardo.montes@tec.mx',
    creadoPor: adminId
  },
  {
    titulo: 'Estructuras de datos: listas, pilas, colas y árboles',
    materia: 'Estructura de Datos',
    modalidad: 'En línea',
    campus: 'Solo en línea',
    tutorNombre: 'Paola Martínez',
    carrera: 'Ing. en Sistemas Computacionales',
    semestre: 6,
    descripcion: 'Implementamos cada estructura en C++ y en Python, con ejercicios tipo examen y explicación de complejidad. Se comparte el código en GitHub.',
    dias: ['Miércoles', 'Sábado'],
    horario: '11:00 - 12:30',
    cupo: 20,
    costo: 0,
    contacto: 'paola.mtz.dev@gmail.com',
    creadoPor: userId
  },
  {
    titulo: 'Contabilidad básica: asientos y estados financieros',
    materia: 'Contabilidad',
    modalidad: 'Presencial',
    campus: 'UANE Torreón',
    tutorNombre: 'Jorge Valdés',
    carrera: 'Lic. en Contaduría',
    semestre: 6,
    descripcion: 'Partida doble, catálogo de cuentas, balanza de comprobación y estado de resultados con el ejemplo de una carnicería de la colonia Torreón Jardín.',
    dias: ['Jueves'],
    horario: '09:00 - 11:00',
    cupo: 8,
    costo: 40,
    contacto: 'WhatsApp 871 909 1122',
    creadoPor: adminId
  }
];

try {
  await connectDB(process.env.MONGODB_URI);

  const admin = await upsertUser(SEED_ADMIN_NOMBRE, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, 'admin');
  const user = await upsertUser(SEED_USER_NOMBRE, SEED_USER_EMAIL, SEED_USER_PASSWORD, 'usuario');

  await Tutoria.deleteMany({});
  const creadas = await Tutoria.insertMany(tutorias(admin._id, user._id));

  console.log(`Usuarios listos: ${admin.email} (admin), ${user.email} (usuario)`);
  console.log(`Tutorías insertadas: ${creadas.length}`);
} catch (err) {
  console.error('Error en el seed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
