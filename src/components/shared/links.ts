// src/components/shared/links.ts
// Los enlaces al panel de Cliente, en un solo sitio.
export const APP_URL = 'https://cliente.talmatech.com';
export const LOGIN_URL = `${APP_URL}/iniciar-sesion`;
export const SIGNUP_URL = `${APP_URL}/crear-cuenta`;

/** Nosotros sale al público cuando tenga su texto: */
export const SHOW_ABOUT = import.meta.env.DEV;
