// Espejo de las reglas de adjuntos del servidor (`TALMA-Cliente/src/utils/fileTypes.js`
// y `middleware/publicUpload.js`): sirve para avisar antes de subir nada, no
// autoriza nada. Si cambian allí, cambian aquí.

export type FileFamily = 'image' | 'video' | 'audio';

const MB = 1024 * 1024;

/** Archivos por registro: lo que acepta el servidor aunque el canal diga más. */
export const MAX_FILES = 10;
const DEFAULT_FILE_MB = 10;
const FAMILY_MB: Record<FileFamily, number> = { image: 25, video: 500, audio: 100 };
const FAMILIES: FileFamily[] = ['image', 'video', 'audio'];

/** Tipo canónico → su familia y las extensiones que el servidor acepta con él. */
const TYPES: Record<string, { family: FileFamily; ext: string[] }> = {
  'image/jpeg': { family: 'image', ext: ['.jpg', '.jpeg'] },
  'image/png': { family: 'image', ext: ['.png'] },
  'image/webp': { family: 'image', ext: ['.webp'] },
  'image/gif': { family: 'image', ext: ['.gif'] },
  'image/heic': { family: 'image', ext: ['.heic', '.heif'] },
  'video/mp4': { family: 'video', ext: ['.mp4', '.m4v'] },
  'video/quicktime': { family: 'video', ext: ['.mov'] },
  'video/webm': { family: 'video', ext: ['.webm'] },
  'video/x-msvideo': { family: 'video', ext: ['.avi'] },
  'audio/mpeg': { family: 'audio', ext: ['.mp3'] },
  'audio/mp4': { family: 'audio', ext: ['.m4a'] },
  'audio/aac': { family: 'audio', ext: ['.aac'] },
  'audio/wav': { family: 'audio', ext: ['.wav'] },
  'audio/ogg': { family: 'audio', ext: ['.ogg', '.oga', '.opus'] },
  'audio/webm': { family: 'audio', ext: ['.weba'] },
  'audio/flac': { family: 'audio', ext: ['.flac'] },
};

/** Otros nombres con que navegadores y sistemas etiquetan esos mismos tipos. */
const ALIASES: Record<string, string> = {
  'image/jpg': 'image/jpeg',
  'image/pjpeg': 'image/jpeg',
  'image/heif': 'image/heic',
  'video/x-m4v': 'video/mp4',
  'video/avi': 'video/x-msvideo',
  'video/msvideo': 'video/x-msvideo',
  'audio/mp3': 'audio/mpeg',
  'audio/x-m4a': 'audio/mp4',
  'audio/m4a': 'audio/mp4',
  'audio/x-aac': 'audio/aac',
  'audio/x-wav': 'audio/wav',
  'audio/wave': 'audio/wav',
  'audio/vnd.wave': 'audio/wav',
  'audio/opus': 'audio/ogg',
  'audio/x-flac': 'audio/flac',
};

const UNTYPED = new Set(['', 'application/octet-stream', 'binary/octet-stream']);

const extensionOf = (name: string): string => {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot).toLowerCase() : '';
};

const byExtension = (name: string): string | null => {
  const ext = extensionOf(name);
  return (ext && Object.keys(TYPES).find((type) => TYPES[type].ext.includes(ext))) || null;
};

/**
 * El nombre oficial del tipo de un archivo, o null si no es imagen, video ni
 * audio. Si el navegador no lo sabe o le da un nombre raro (Windows llama
 * `audio/vnd.dlna.adts` al AAC), manda la extensión; el servidor revisa los bytes.
 */
export function canonicalType(file: { name: string; type: string }): string | null {
  const mime = file.type.split(';')[0].trim().toLowerCase();
  const type = ALIASES[mime] ?? mime;
  if (!UNTYPED.has(mime) && Object.hasOwn(TYPES, type)) return type;
  return byExtension(file.name);
}

export interface FileRules {
  maxFiles: number;
  /** Tipos canónicos que acepta el canal. */
  types: string[];
  /** Tope por archivo de cada familia, ya con el del canal aplicado. */
  maxMb: Record<FileFamily, number>;
}

interface FileConfig {
  allow_file_attachments?: boolean;
  max_files?: number | null;
  max_file_size_mb?: number | null;
  allowed_file_types?: unknown;
  file_size_limits_mb?: Partial<Record<FileFamily, number>> | null;
}

/** La lista del canal en tipos canónicos. Vacía o rota cae a la del sistema, nunca a «cualquiera». */
function channelTypes(stored: unknown): string[] {
  let list = stored;
  if (typeof list === 'string') {
    try { list = JSON.parse(list); } catch { list = null; }
  }
  const valid = Array.isArray(list)
    ? list.map((t) => (typeof t === 'string' ? ALIASES[t] ?? t : '')).filter((t) => Object.hasOwn(TYPES, t))
    : [];
  return valid.length ? [...new Set(valid)] : Object.keys(TYPES);
}

/** El servidor aplica el menor de dos topes: el del canal y el de la familia. */
export function fileRules(config: FileConfig): FileRules {
  const maxFiles = config.allow_file_attachments ? Math.max(0, Math.min(config.max_files ?? MAX_FILES, MAX_FILES)) : 0;
  const channelMb = (config.max_file_size_mb ?? DEFAULT_FILE_MB) || 1;
  const limit = (f: FileFamily) => Math.min(channelMb, config.file_size_limits_mb?.[f] ?? FAMILY_MB[f]);
  return {
    maxFiles,
    types: channelTypes(config.allowed_file_types),
    maxMb: { image: limit('image'), video: limit('video'), audio: limit('audio') },
  };
}

export type FileProblem = { kind: 'type' } | { kind: 'too_large'; mb: number };

/** Lo mismo que comprueba el servidor, salvo los bytes. */
export function checkFile(file: { name: string; type: string; size: number }, rules: FileRules): FileProblem | null {
  const type = canonicalType(file);
  if (!type || !rules.types.includes(type) || !TYPES[type].ext.includes(extensionOf(file.name))) return { kind: 'type' };
  const mb = rules.maxMb[TYPES[type].family];
  return file.size > mb * MB ? { kind: 'too_large', mb } : null;
}

/** Para el `accept` del selector: tipos, sus alias y extensiones (hay sistemas que solo miran la extensión). */
export function acceptAttribute(rules: FileRules): string {
  const aliases = Object.keys(ALIASES).filter((alias) => rules.types.includes(ALIASES[alias]));
  const extensions = rules.types.flatMap((type) => TYPES[type].ext);
  return [...rules.types, ...aliases, ...extensions].join(',');
}

export function acceptedFamilies(rules: FileRules): FileFamily[] {
  return FAMILIES.filter((f) => rules.types.some((type) => TYPES[type].family === f));
}

/** El archivo con su tipo canónico: así el servidor lo reconoce aunque el navegador lo haya llamado de otra forma. */
export function withCanonicalType(file: File): Blob {
  const type = canonicalType(file);
  return type && type !== file.type ? file.slice(0, file.size, type) : file;
}
