// src/types/channel.types.ts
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

// ✅ v4.5: Solo categorías de delitos (aplican únicamente a record_type = 'complaint')
export interface ComplaintCategories {
  harassment: ComplaintCategory;
  discrimination: ComplaintCategory;
  fraud_corruption: ComplaintCategory;
  theft_damage: ComplaintCategory;
  safety_violations: ComplaintCategory;
  other_crime: ComplaintCategory;
}

export type ComplaintCategoryKey = keyof ComplaintCategories;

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
  complaint_categories: ComplaintCategories;
  enabled_record_types: RecordType[];
  allow_anonymous_complaints: boolean;
  allow_file_attachments: boolean;
  max_files: number;
  max_file_size_mb: number;
  allowed_file_types: string[];
  /**
   * Topes por familia que aplica el servidor (imagen/video/audio, en MB).
   * Llega del backend para que el formulario avise ANTES de subir; el
   * servidor aplica el MENOR de este y `max_file_size_mb`. Opcional porque
   * un backend anterior a este cambio no lo manda.
   */
  file_size_limits_mb?: { image: number; video: number; audio: number };
  custom_fields: CustomField[];
  can_receive_complaints: true;
  subscription_message: null;
}

export type PublicChannelConfig =
  | PublicChannelConfigActive
  | PublicChannelConfigInactive;