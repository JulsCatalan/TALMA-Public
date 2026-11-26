// src/components/shared/solutions.ts
// Los giros de «Soluciones», en un solo sitio: el menú del navbar, el pie y la
// página 404 los leen de aquí. Antes cada uno tenía su lista, y una página
// nueva había que darla de alta en tres ficheros.
export const SOLUTIONS = [
  { to: '/escuelas', label: 'Escuelas', text: 'Alumnos, familias y docentes, en un mismo canal.' },
  // Guion que no se parte: «NOM-» y «035» en dos líneas no se leen como una norma.
  { to: '/empresas', label: 'Empresas', text: 'El canal confidencial que pide la NOM‑035.' },
  { to: '/clinicas-y-hospitales', label: 'Clínicas y hospitales', text: 'Pacientes, familiares y personal médico.' },
  { to: '/hoteles-y-restaurantes', label: 'Hoteles y restaurantes', text: 'Huéspedes, comensales y su personal.' },
];
