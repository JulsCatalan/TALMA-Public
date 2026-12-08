// Los enlaces al panel de Cliente, en un solo sitio.
export const APP_URL = 'https://cliente.talmatech.com';
export const LOGIN_URL = `${APP_URL}/iniciar-sesion`;
export const SIGNUP_URL = `${APP_URL}/crear-cuenta`;

/** Nosotros sale al público cuando tenga su texto; en desarrollo se ve para poder llenarla. */
export const SHOW_ABOUT = import.meta.env.DEV;

/** ¿Es una página del canal de denuncias? Ahí no hay navbar, ni correo de soporte, ni buscadores. */
export const isChannelPath = (pathname: string) => /^\/canal(\/|$)/i.test(pathname);
