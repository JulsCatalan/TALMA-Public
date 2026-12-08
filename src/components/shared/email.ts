/** El mismo patrón que valida el servidor (`isValidEmail` en TALMA-Cliente): una sola dirección, sin comas ni espacios. */
export const EMAIL_PATTERN = /^[^\s@,;<>()"\\]+@[^\s@,;<>()"\\.]+(?:\.[^\s@,;<>()"\\.]+)+$/;
