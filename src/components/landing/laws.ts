// src/components/landing/laws.ts
// ⚠️ PENDIENTE de la revisión del abogado: es requisito para desplegar.
// Una sola lista para la landing, Escuelas y Empresas, así la revisión se hace en un sitio.

/**
 * La tercera columna dice a quién aplica. Las páginas de Escuelas y Empresas
 * enseñan cada una SU parte de esta misma lista (por `who`), así que la
 * revisión del abogado se hace en un solo sitio.
 */
export const LAWS: [string, string, string][] = [
  ['Ley General de Educación (convivencia escolar, art. 74)', 'Un canal para que alumnos y familias reporten, y el registro de cada caso', 'Escuelas'],
  ['Ley General de los Derechos de Niñas, Niños y Adolescentes', 'Reportes anónimos y seguimiento hasta el cierre', 'Escuelas'],
  ['Leyes estatales de convivencia escolar', 'Expediente exportable por caso', 'Escuelas'],
  ['NOM-035-STPS-2018, numeral 8.1 b)', 'Canal para el personal, anónimo si lo prefieren', 'Todo centro de trabajo, de cualquier tamaño'],
  ['Ley Federal del Trabajo, art. 132 fr. XXXI', 'Recepción y seguimiento documentado de cada caso', 'Todo empleador'],
  ['Ley General de Responsabilidades Administrativas, art. 25', 'Canal de denuncias con registro', 'Proveedores del gobierno'],
  ['ISO 37002', 'Confidencialidad, seguimiento y evidencia', 'Quien busque certificarse'],
];
