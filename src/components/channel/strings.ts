// Los textos que comparten el formulario público y la consulta por código.
// Los dos idiomas van a la par: un texto nuevo necesita su pareja.
import type { RecordType } from '../../types/complaint.types';

export type Lang = 'es' | 'en';

const es = {
  language: 'Idioma',
  langName: { es: 'Español', en: 'English' },
  loading: 'Cargando…',
  // El título de la pestaña: el mismo en el formulario, la confirmación y la
  // consulta, para que el historial no diga qué se hizo.
  channelTitle: (company: string) => `Canal de ${company}`,
  confidentialOf: (company: string) => `Canal confidencial de ${company}`,
  privacy: 'Política de privacidad',
  terms: 'Términos y condiciones',
  newTab: '(se abre en otra pestaña)',
  poweredBy: 'Con tecnología de',
  notFound: 'Canal no encontrado',
  notFoundDesc: 'El canal que busca no existe o ha sido eliminado. Verifique el enlace o consulte a la empresa que se lo compartió.',
  channelBy: 'Canal de denuncia por',
  unavailable: 'No pudimos cargar el canal',
  unavailableDesc: 'Puede ser la conexión o un problema de nuestro lado. Intente de nuevo en unos momentos.',
  retry: 'Intentar de nuevo',
  recordType: { complaint: 'Denuncia', grievance: 'Queja', suggestion: 'Sugerencia' } as Record<RecordType, string>,
};

const en: typeof es = {
  language: 'Language',
  langName: { es: 'Español', en: 'English' },
  loading: 'Loading…',
  channelTitle: (company: string) => `${company} channel`,
  confidentialOf: (company: string) => `Confidential channel of ${company}`,
  privacy: 'Privacy policy',
  terms: 'Terms and conditions',
  newTab: '(opens in a new tab)',
  poweredBy: 'Powered by',
  notFound: 'Channel not found',
  notFoundDesc: 'The channel you are looking for does not exist or has been removed. Please verify the link or contact the company that shared it with you.',
  channelBy: 'Whistleblower channel by',
  unavailable: 'We could not load the channel',
  unavailableDesc: 'It may be the connection or a problem on our side. Please try again in a few moments.',
  retry: 'Try again',
  recordType: { complaint: 'Complaint', grievance: 'Grievance', suggestion: 'Suggestion' },
};

export const CHROME: Record<Lang, typeof es> = { es, en };
