import axios from 'axios';
import type { AxiosResponse } from 'axios';
import type {
  DigitalKey,
  DigitalKeyWithData,
  DigitalKeyCreate,
  DigitalKeyUpdate,
  DigitalKeyList,
  HealthResponse,
  PQCInfo,
  ApiResponse,
  ErrorResponse
} from '../types';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const API_V1_PREFIX = '/api/v1';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data) {
      return Promise.reject(error.response.data);
    }
    return Promise.reject({
      error: 'network_error',
      message: error.message || 'Network error occurred'
    });
  }
);

// API Client Class
export class DigitalKeyAPI {
  
  // Health and Info endpoints
  static async getHealth(): Promise<HealthResponse> {
    const response: AxiosResponse<HealthResponse> = await apiClient.get('/health');
    return response.data;
  }

  static async getPQCInfo(): Promise<PQCInfo> {
    const response: AxiosResponse<PQCInfo> = await apiClient.get(`${API_V1_PREFIX}/pqc-info`);
    return response.data;
  }

  // Digital Key CRUD operations
  static async createDigitalKey(keyData: DigitalKeyCreate): Promise<DigitalKey> {
    const response: AxiosResponse<DigitalKey> = await apiClient.post(
      `${API_V1_PREFIX}/keys/`,
      keyData
    );
    return response.data;
  }

  static async getDigitalKeys(params?: {
    page?: number;
    page_size?: number;
    key_type?: string;
    status?: string;
    search?: string;
  }): Promise<DigitalKeyList> {
    const response: AxiosResponse<DigitalKeyList> = await apiClient.get(
      `${API_V1_PREFIX}/keys/`,
      { params }
    );
    return response.data;
  }

  static async getDigitalKey(keyId: string): Promise<DigitalKey> {
    const response: AxiosResponse<DigitalKey> = await apiClient.get(
      `${API_V1_PREFIX}/keys/${keyId}`
    );
    return response.data;
  }

  static async decryptDigitalKey(keyId: string): Promise<DigitalKeyWithData> {
    const response: AxiosResponse<DigitalKeyWithData> = await apiClient.get(
      `${API_V1_PREFIX}/keys/${keyId}/decrypt`
    );
    return response.data;
  }

  static async updateDigitalKey(keyId: string, updateData: DigitalKeyUpdate): Promise<DigitalKey> {
    const response: AxiosResponse<DigitalKey> = await apiClient.put(
      `${API_V1_PREFIX}/keys/${keyId}`,
      updateData
    );
    return response.data;
  }

  static async deleteDigitalKey(keyId: string): Promise<void> {
    await apiClient.delete(`${API_V1_PREFIX}/keys/${keyId}`);
  }

  static async verifyKeySignature(keyId: string): Promise<{
    key_id: string;
    signature_valid: boolean;
    algorithm: string;
    verified_at: string;
  }> {
    const response = await apiClient.post(`${API_V1_PREFIX}/keys/${keyId}/verify`);
    return response.data;
  }
}

// Utility function for handling API responses with error handling
export async function handleApiCall<T>(
  apiCall: () => Promise<T>
): Promise<ApiResponse<T>> {
  try {
    const data = await apiCall();
    return { data };
  } catch (error) {
    return { error: error as ErrorResponse };
  }
}

export default DigitalKeyAPI;
