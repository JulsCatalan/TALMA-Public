// src/components/shared/links.ts
// Los enlaces al panel de Cliente, en un solo sitio. Estaban escritos a mano en
// cuatro ficheros, y apuntaban a `/registro` cuando el panel ya había movido el
// alta a `/crear-cuenta` (`/registro` queda como redirección vieja).
export const APP_URL = 'https://cliente.talmatech.com';
export const LOGIN_URL = `${APP_URL}/iniciar-sesion`;
export const SIGNUP_URL = `${APP_URL}/crear-cuenta`;

/**
 * Nosotros sale al público cuando tenga su texto: la está escribiendo Juls y va
 * en lorem ipsum. Juls, 25-nov-2026, al desplegar: «ocultarla». En desarrollo
 * se sigue viendo (con su aviso de provisional) para poder llenarla; en
 * producción no hay enlace ni ruta, y /nosotros da la 404. Al tener el texto:
 * `true` aquí y `/nosotros` de vuelta en public/sitemap.xml.
 */
export const SHOW_ABOUT = import.meta.env.DEV;
