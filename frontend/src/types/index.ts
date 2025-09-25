// API Types for Digital Key Management

export interface DigitalKey {
  id: string;
  name: string;
  description?: string;
  key_type: KeyType;
  status: KeyStatus;
  metadata: Record<string, any>;
  encrypted_size: number;
  signature_verified: boolean;
  created_at: string;
  updated_at: string;
  expires_at?: string;
}

export interface DigitalKeyWithData extends DigitalKey {
  key_data: string;
}

export interface DigitalKeyCreate {
  name: string;
  description?: string;
  key_type: KeyType;
  key_data: string;
  metadata?: Record<string, any>;
  expires_at?: string;
}

export interface DigitalKeyUpdate {
  name?: string;
  description?: string;
  key_type?: KeyType;
  key_data?: string;
  metadata?: Record<string, any>;
  expires_at?: string;
  status?: KeyStatus;
}

export interface DigitalKeyList {
  keys: DigitalKey[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface HealthResponse {
  status: string;
  timestamp: string;
  version: string;
  pqc_algorithms: Record<string, string>;
}

export interface ErrorResponse {
  error: string;
  message: string;
  details?: Record<string, any>;
}

export interface PQCInfo {
  algorithms: Record<string, string>;
  public_keys: Record<string, string>;
}

export const KeyType = {
  ACCESS_KEY: "access_key",
  ENCRYPTION_KEY: "encryption_key",
  SIGNING_KEY: "signing_key",
  AUTHENTICATION_KEY: "authentication_key"
} as const;

export type KeyType = typeof KeyType[keyof typeof KeyType];

export const KeyStatus = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  REVOKED: "revoked",
  EXPIRED: "expired"
} as const;

export type KeyStatus = typeof KeyStatus[keyof typeof KeyStatus];

export interface ApiResponse<T> {
  data?: T;
  error?: ErrorResponse;
}
