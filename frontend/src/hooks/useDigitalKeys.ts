import { useState, useEffect, useCallback } from 'react';
import { DigitalKeyAPI, handleApiCall } from '../lib/api';
import type {
  DigitalKey,
  DigitalKeyWithData,
  DigitalKeyCreate,
  DigitalKeyUpdate,
  ApiResponse
} from '../types';

export interface UseDigitalKeysOptions {
  page?: number;
  pageSize?: number;
  keyType?: string;
  status?: string;
  search?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export function useDigitalKeys(options: UseDigitalKeysOptions = {}) {
  const [keys, setKeys] = useState<DigitalKey[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: options.page || 1,
    pageSize: options.pageSize || 20,
    totalPages: 0
  });

  const fetchKeys = useCallback(async () => {
    setLoading(true);
    setError(null);

    const result = await handleApiCall(() =>
      DigitalKeyAPI.getDigitalKeys({
        page: pagination.page,
        page_size: pagination.pageSize,
        key_type: options.keyType,
        status: options.status,
        search: options.search
      })
    );

    if (result.error) {
      setError(result.error.message);
    } else if (result.data) {
      setKeys(result.data.keys);
      setPagination(prev => ({
        ...prev,
        total: result.data!.total,
        totalPages: result.data!.total_pages
      }));
    }

    setLoading(false);
  }, [pagination.page, pagination.pageSize, options.keyType, options.status, options.search]);

  const createKey = async (keyData: DigitalKeyCreate): Promise<ApiResponse<DigitalKey>> => {
    const result = await handleApiCall(() => DigitalKeyAPI.createDigitalKey(keyData));
    if (result.data) {
      await fetchKeys(); // Refresh the list
    }
    return result;
  };

  const updateKey = async (keyId: string, updateData: DigitalKeyUpdate): Promise<ApiResponse<DigitalKey>> => {
    const result = await handleApiCall(() => DigitalKeyAPI.updateDigitalKey(keyId, updateData));
    if (result.data) {
      await fetchKeys(); // Refresh the list
    }
    return result;
  };

  const deleteKey = async (keyId: string): Promise<ApiResponse<void>> => {
    const result = await handleApiCall(() => DigitalKeyAPI.deleteDigitalKey(keyId));
    if (!result.error) {
      await fetchKeys(); // Refresh the list
    }
    return result;
  };

  const setPage = (page: number) => {
    setPagination(prev => ({ ...prev, page }));
  };

  const setPageSize = (pageSize: number) => {
    setPagination(prev => ({ ...prev, pageSize, page: 1 }));
  };

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  // Auto-refresh functionality
  useEffect(() => {
    if (options.autoRefresh && options.refreshInterval) {
      const interval = setInterval(fetchKeys, options.refreshInterval);
      return () => clearInterval(interval);
    }
  }, [options.autoRefresh, options.refreshInterval, fetchKeys]);

  return {
    keys,
    loading,
    error,
    pagination,
    fetchKeys,
    createKey,
    updateKey,
    deleteKey,
    setPage,
    setPageSize
  };
}

export function useDigitalKey(keyId: string | null) {
  const [key, setKey] = useState<DigitalKey | null>(null);
  const [keyWithData, setKeyWithData] = useState<DigitalKeyWithData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchKey = useCallback(async () => {
    if (!keyId) return;

    setLoading(true);
    setError(null);

    const result = await handleApiCall(() => DigitalKeyAPI.getDigitalKey(keyId));

    if (result.error) {
      setError(result.error.message);
    } else if (result.data) {
      setKey(result.data);
    }

    setLoading(false);
  }, [keyId]);

  const decryptKey = async (): Promise<ApiResponse<DigitalKeyWithData>> => {
    if (!keyId) {
      return { error: { error: 'invalid_key_id', message: 'No key ID provided' } };
    }

    setLoading(true);
    const result = await handleApiCall(() => DigitalKeyAPI.decryptDigitalKey(keyId));

    if (result.data) {
      setKeyWithData(result.data);
    }

    setLoading(false);
    return result;
  };

  const verifySignature = async (): Promise<ApiResponse<any>> => {
    if (!keyId) {
      return { error: { error: 'invalid_key_id', message: 'No key ID provided' } };
    }

    return await handleApiCall(() => DigitalKeyAPI.verifyKeySignature(keyId));
  };

  useEffect(() => {
    fetchKey();
  }, [fetchKey]);

  return {
    key,
    keyWithData,
    loading,
    error,
    fetchKey,
    decryptKey,
    verifySignature
  };
}
