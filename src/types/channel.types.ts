import type { RecordType } from './complaint.types';

export interface ComplaintType {
  value: string;
  enabled: boolean;
  label: string;
}

export interface CustomField {
  id: string;
  label: string;
  type: 'text' | 'textarea';
}

export interface ComplaintCategory {
  label: string;
  enabled: boolean;
  complaints: ComplaintType[];
}

/**
 * Solo para denuncias. El servidor acepta estas seis claves, pero un canal
 * puede traer menos (el default de la base trae cuatro) o ninguna.
 */
export type ComplaintCategories = Partial<Record<
  'harassment' | 'discrimination' | 'fraud_corruption' | 'theft_damage' | 'safety_violations' | 'other_crime',
  ComplaintCategory
>>;

export interface PublicChannelConfigInactive {
  company_name: string;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  can_receive_complaints: false;
  subscription_message: string;
}

export interface PublicChannelConfigActive {
  company_name: string;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  form_title: string;
  welcome_message: string | null;
  confirmation_message: string | null;
  /** Puede llegar como texto JSON o vacío: se lee con tolerancia. */
  complaint_categories: ComplaintCategories | string | null;
  enabled_record_types: RecordType[];
  allow_anonymous_complaints: boolean;
  allow_file_attachments: boolean;
  max_files: number | null;
  max_file_size_mb: number | null;
  allowed_file_types: string[] | string | null;
  /** Topes por familia que aplica el servidor (imagen/video/audio, en MB). */
  file_size_limits_mb?: { image: number; video: number; audio: number };
  custom_fields: CustomField[] | string | null;
  can_receive_complaints: true;
  subscription_message: null;
}

export type PublicChannelConfig =
  | PublicChannelConfigActive
  | PublicChannelConfigInactive;