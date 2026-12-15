// Catálogos (enums) del dominio. Se usan en el modelo para validar
// y se exponen en GET /api/tutorias/catalogos para que el frontend
// arme sus <select> sin duplicar listas.

export const MATERIAS = [
  'Cálculo Diferencial',
  'Cálculo Integral',
  'Cálculo Vectorial',
  'Álgebra Lineal',
  'Ecuaciones Diferenciales',
  'Probabilidad y Estadística',
  'Física',
  'Química',
  'Fundamentos de Programación',
  'Programación Orientada a Objetos',
  'Estructura de Datos',
  'Bases de Datos',
  'Redes de Computadoras',
  'Sistemas Operativos',
  'Contabilidad',
  'Inglés',
  'Otra'
];

export const MODALIDADES = ['Presencial', 'En línea', 'Híbrida'];

export const CAMPUS = [
  'ITL Torreón',
  'UAdeC Torreón',
  'UJED Gómez Palacio',
  'Tec de Monterrey Laguna',
  'UTT Torreón',
  'UANE Torreón',
  'Solo en línea'
];

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export const ROLES = ['usuario', 'admin'];
