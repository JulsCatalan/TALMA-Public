// Por qué falló un envío, en el idioma elegido. El servidor manda `error_code`
// y un `message` en español; aquí se traduce por el código y, si el código no
// se conoce, se enseña el mensaje tal cual (un servidor anterior no manda código).
import type { SubmitError } from '../../api/complaint.api';
import type { Lang } from './strings';

export type SubmitFailure = Pick<SubmitError, 'kind' | 'status' | 'code' | 'message'>;

const es = {
  offline: 'No hay conexión con el servidor. Revise su internet e intente de nuevo; lo escrito sigue aquí.',
  stalled: 'El envío se detuvo porque la conexión dejó de avanzar. Revise su internet e intente de nuevo; lo escrito sigue aquí.',
  maybe_received: 'No llegó la respuesta del servidor, y puede que su reporte ya se haya recibido. Si lo envía de nuevo para tener un código de seguimiento, podría quedar duplicado.',
  cancelled: 'Canceló el envío. Lo escrito sigue aquí.',
  rateLimited: 'Recibimos demasiados envíos desde su conexión. Espere un momento y vuelva a intentarlo.',
  generic: 'No se pudo enviar. Intente de nuevo.',
  fileNotAllowedNamed: (name: string) => `«${name}» no se pudo aceptar. Quítelo e intente de nuevo.`,
  codes: {
    CHANNEL_NOT_FOUND: 'Este canal ya no existe. Consulte a la empresa por otro medio.',
    CHANNEL_CLOSED: 'Este canal está desactivado por ahora. Si necesita hacer un reporte, consulte a la empresa por otro medio.',
    CHANNEL_UNAVAILABLE: 'El canal no está disponible en este momento. Intente de nuevo en unos minutos; lo escrito sigue aquí.',
    INVALID_RECORD_TYPE: 'Este canal no recibe ese tipo de reporte. Elija otro e intente de nuevo.',
    RECORD_TYPE_NOT_ALLOWED: 'Este canal no recibe ese tipo de reporte. Elija otro e intente de nuevo.',
    ANONYMOUS_NOT_ALLOWED: 'Este canal no recibe reportes anónimos. Su reporte no se envió.',
    MISSING_FIELDS: 'Escriba un título y una descripción.',
    MISSING_IDENTITY: 'Escriba su nombre y su correo, o marque el envío como anónimo.',
    INVALID_EMAIL: 'Revise su correo: no parece una dirección válida.',
    INVALID_DATE: 'Revise la fecha del incidente: no es válida o es futura.',
    INVALID_CATEGORY: 'Elija una categoría.',
    INVALID_TYPE: 'Elija un tipo de denuncia.',
    INVALID_FIELD: 'Uno de los campos no es válido. Revíselo e intente de nuevo.',
    FIELD_TOO_LONG: 'Uno de los campos es demasiado largo. Acórtelo e intente de nuevo.',
    FILES_NOT_ALLOWED: 'Este canal no recibe archivos adjuntos. Quítelos e intente de nuevo.',
    FILE_TYPE_NOT_ALLOWED: 'Uno de los archivos no es de un tipo que este canal acepte. Quítelo e intente de nuevo.',
    FILE_NOT_ALLOWED: 'Uno de los archivos no se pudo aceptar. Quítelo e intente de nuevo.',
    TOO_MANY_FILES: 'Adjuntó más archivos de los que acepta este canal. Quite alguno e intente de nuevo.',
    FILE_TOO_LARGE: 'Uno de los archivos pesa más de lo permitido. Quítelo e intente de nuevo.',
    UPLOAD_TOO_LARGE: 'El envío pesa más de lo permitido. Quite algún archivo e intente de nuevo.',
    UPLOAD_IN_PROGRESS: 'Ya hay archivos subiéndose desde su conexión. Espere a que terminen e intente de nuevo.',
    UPLOADS_BUSY: 'En este momento se están recibiendo muchos archivos. Intente de nuevo en unos minutos; lo escrito sigue aquí.',
    BAD_UPLOAD: 'El envío llegó incompleto. Intente de nuevo.',
    LENGTH_REQUIRED: 'El envío llegó incompleto. Intente de nuevo.',
    UNEXPECTED_FILE: 'El envío llegó incompleto. Intente de nuevo.',
    NOT_SAVED: 'No pudimos guardar su reporte. Intente de nuevo en unos minutos; lo escrito sigue aquí.',
  } as Record<string, string>,
};

const en: typeof es = {
  offline: 'There is no connection to the server. Check your internet and try again; what you wrote is still here.',
  stalled: 'The submission stopped because the connection stopped moving. Check your internet and try again; what you wrote is still here.',
  maybe_received: 'The server’s response did not arrive, and your report may already have been received. If you send it again to get a tracking code, it could be duplicated.',
  cancelled: 'You cancelled the submission. What you wrote is still here.',
  rateLimited: 'We received too many submissions from your connection. Please wait a moment and try again.',
  generic: 'It could not be submitted. Please try again.',
  fileNotAllowedNamed: (name: string) => `"${name}" could not be accepted. Remove it and try again.`,
  codes: {
    CHANNEL_NOT_FOUND: 'This channel no longer exists. Please contact the company another way.',
    CHANNEL_CLOSED: 'This channel is turned off for now. If you need to make a report, please contact the company another way.',
    CHANNEL_UNAVAILABLE: 'The channel is not available right now. Please try again in a few minutes; what you wrote is still here.',
    INVALID_RECORD_TYPE: 'This channel does not accept that type of report. Choose another one and try again.',
    RECORD_TYPE_NOT_ALLOWED: 'This channel does not accept that type of report. Choose another one and try again.',
    ANONYMOUS_NOT_ALLOWED: 'This channel does not accept anonymous reports. Your report was not sent.',
    MISSING_FIELDS: 'Enter a title and a description.',
    MISSING_IDENTITY: 'Enter your name and email, or mark the submission as anonymous.',
    INVALID_EMAIL: 'Check your email: it does not look like a valid address.',
    INVALID_DATE: 'Check the incident date: it is not valid or it is in the future.',
    INVALID_CATEGORY: 'Choose a category.',
    INVALID_TYPE: 'Choose a complaint type.',
    INVALID_FIELD: 'One of the fields is not valid. Check it and try again.',
    FIELD_TOO_LONG: 'One of the fields is too long. Shorten it and try again.',
    FILES_NOT_ALLOWED: 'This channel does not accept attachments. Remove them and try again.',
    FILE_TYPE_NOT_ALLOWED: 'One of the files is not a type this channel accepts. Remove it and try again.',
    FILE_NOT_ALLOWED: 'One of the files could not be accepted. Remove it and try again.',
    TOO_MANY_FILES: 'You attached more files than this channel accepts. Remove some and try again.',
    FILE_TOO_LARGE: 'One of the files is larger than allowed. Remove it and try again.',
    UPLOAD_TOO_LARGE: 'The submission is larger than allowed. Remove a file and try again.',
    UPLOAD_IN_PROGRESS: 'Files are already being uploaded from your connection. Wait for them to finish and try again.',
    UPLOADS_BUSY: 'The channel is receiving many files right now. Please try again in a few minutes; what you wrote is still here.',
    BAD_UPLOAD: 'The submission arrived incomplete. Please try again.',
    LENGTH_REQUIRED: 'The submission arrived incomplete. Please try again.',
    UNEXPECTED_FILE: 'The submission arrived incomplete. Please try again.',
    NOT_SAVED: 'We could not save your report. Please try again in a few minutes; what you wrote is still here.',
  },
};

const TEXTS: Record<Lang, typeof es> = { es, en };

/** Códigos cuyo mensaje del servidor trae un detalle útil (qué campo, qué archivo, cuántos MB) y ya habla de usted. */
const DETAILED = new Set(['INVALID_FIELD', 'FIELD_TOO_LONG', 'INVALID_DATE', 'FILE_NOT_ALLOWED', 'TOO_MANY_FILES', 'FILE_TOO_LARGE', 'UPLOAD_TOO_LARGE']);

/** En anónimo los adjuntos viajan como `adjunto-N.ext`; quien envía reconoce el nombre que eligió. */
export function restoreFileNames(text: string, names: string[]): string {
  return text.replace(/adjunto-(\d+)(\.[a-z0-9]+)?/gi, (match, n: string) => names[Number(n) - 1] ?? match);
}

/** `lang` es el idioma real del texto: el mensaje del servidor llega siempre en español. */
export function explainFailure(failure: SubmitFailure, lang: Lang, names: string[] = []): { text: string; lang: Lang } {
  const t = TEXTS[lang];
  if (failure.kind !== 'rejected') return { text: t[failure.kind], lang };
  const { code, message, status } = failure;
  if (code) {
    if (lang === 'es' && DETAILED.has(code) && message) return { text: restoreFileNames(message, names), lang };
    const file = code === 'FILE_NOT_ALLOWED' ? message.match(/^"(.+?)":/)?.[1] : undefined;
    if (file) return { text: t.fileNotAllowedNamed(restoreFileNames(file, names)), lang };
    if (t.codes[code]) return { text: t.codes[code], lang };
    if (message) return { text: restoreFileNames(message, names), lang: 'es' };
  }
  // Sin código: los 429 de los limitadores y el 500 genérico tutean, así que van con texto propio.
  if (status === 429) return { text: t.rateLimited, lang };
  if (status >= 500 || !message) return { text: t.generic, lang };
  return { text: restoreFileNames(message, names), lang: 'es' };
}
