import { useState } from 'react';
import { Plus, X, Wand2 } from 'lucide-react';
import type { DigitalKeyCreate, KeyType } from '../types';
import { KeyType as KeyTypeValues } from '../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface CreateKeyFormProps {
  onSubmit: (keyData: DigitalKeyCreate) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

// Mock data templates for quick testing
const mockDataTemplates = [
  {
    name: "API Gateway Key",
    description: "Authentication key for API gateway access control",
    key_type: KeyTypeValues.ACCESS_KEY,
    key_data: "api_gateway_key_2024_secure_access_token_abcd1234",
    metadata: { environment: "staging", service: "api_gateway", team: "platform" },
    expires_at: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16) // 6 months
  },
  {
    name: "File Encryption Key",
    description: "AES-256 key for encrypting sensitive user files",
    key_type: KeyTypeValues.ENCRYPTION_KEY,
    key_data: "file_encrypt_aes256_quantum_safe_key_xyz789",
    metadata: { purpose: "file_encryption", algorithm: "AES-256-GCM", compliance: "HIPAA" },
    expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16) // 1 year
  },
  {
    name: "Contract Signing Key",
    description: "Digital signature key for legal document authentication",
    key_type: KeyTypeValues.SIGNING_KEY,
    key_data: "contract_sign_rsa4096_legal_docs_key_def456",
    metadata: { document_type: "legal", authority: "legal_dept", compliance: "eIDAS" },
    expires_at: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16) // 2 years
  },
  {
    name: "Mobile App Auth",
    description: "JWT signing key for mobile application user authentication",
    key_type: KeyTypeValues.AUTHENTICATION_KEY,
    key_data: "mobile_jwt_hs512_user_auth_token_ghi123",
    metadata: { platform: "mobile", issuer: "mobile_auth_service", audience: "mobile_app" },
    expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16) // 3 months
  }
];

export function CreateKeyForm({ onSubmit, onCancel, loading = false }: CreateKeyFormProps) {
  const [formData, setFormData] = useState<DigitalKeyCreate>({
    name: '',
    description: '',
    key_type: KeyTypeValues.ACCESS_KEY,
    key_data: '',
    metadata: {},
    expires_at: ''
  });

  const [metadataKey, setMetadataKey] = useState('');
  const [metadataValue, setMetadataValue] = useState('');
  const [showMockData, setShowMockData] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      description: formData.description || undefined,
      expires_at: formData.expires_at || undefined,
      metadata: Object.keys(formData.metadata || {}).length > 0 ? formData.metadata : undefined
    };

    await onSubmit(submitData);
  };

  const addMetadata = () => {
    if (metadataKey && metadataValue) {
      setFormData(prev => ({
        ...prev,
        metadata: {
          ...prev.metadata,
          [metadataKey]: metadataValue
        }
      }));
      setMetadataKey('');
      setMetadataValue('');
    }
  };

  const removeMetadata = (key: string) => {
    setFormData(prev => {
      const newMetadata = { ...prev.metadata };
      delete newMetadata[key];
      return { ...prev, metadata: newMetadata };
    });
  };

  const loadMockData = (template: typeof mockDataTemplates[0]) => {
    setFormData({
      name: template.name,
      description: template.description,
      key_type: template.key_type,
      key_data: template.key_data,
      metadata: template.metadata,
      expires_at: template.expires_at
    });
    setShowMockData(false);
  };

  return (
    <div className="px-6 py-8">
      <Card className="w-full max-w-3xl mx-auto shadow-xl border-gray-200">
        <CardHeader className="text-center pb-6">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-50 to-purple-50 rounded-full flex items-center justify-center mb-4">
            <Plus className="w-8 h-8 text-blue-600" />
          </div>
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Create New Digital Key
          </CardTitle>
          <CardDescription className="text-gray-600 text-lg mt-2">
            Create a new quantum-resistant digital key with Post-Quantum Cryptography protection.
          </CardDescription>
          <div className="mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowMockData(!showMockData)}
              className="text-blue-600 border-blue-200 hover:bg-blue-50"
            >
              <Wand2 className="w-4 h-4 mr-2" />
              {showMockData ? 'Hide' : 'Load'} Mock Data Templates
            </Button>
          </div>
        </CardHeader>
      
      <CardContent>
        {/* Mock Data Templates */}
        {showMockData && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="text-sm font-semibold text-blue-900 mb-3">Quick Start Templates</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {mockDataTemplates.map((template, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => loadMockData(template)}
                  className="text-left p-3 bg-white rounded-lg border border-blue-200 hover:border-blue-400 hover:shadow-sm transition-all duration-200"
                >
                  <div className="font-medium text-blue-900 text-sm">{template.name}</div>
                  <div className="text-xs text-blue-600 mt-1">{template.description}</div>
                  <div className="text-xs text-blue-500 mt-1 capitalize">
                    {template.key_type.replace('_', ' ')}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              Name *
            </label>
            <Input
              id="name"
              type="text"
              placeholder="Enter key name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <Input
              id="description"
              type="text"
              placeholder="Enter key description (optional)"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="key_type" className="text-sm font-medium">
              Key Type *
            </label>
            <select
              id="key_type"
              value={formData.key_type}
              onChange={(e) => setFormData(prev => ({ ...prev, key_type: e.target.value as KeyType }))}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              required
            >
              <option value={KeyTypeValues.ACCESS_KEY}>Access Key</option>
              <option value={KeyTypeValues.ENCRYPTION_KEY}>Encryption Key</option>
              <option value={KeyTypeValues.SIGNING_KEY}>Signing Key</option>
              <option value={KeyTypeValues.AUTHENTICATION_KEY}>Authentication Key</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="key_data" className="text-sm font-medium">
              Key Data *
            </label>
            <textarea
              id="key_data"
              placeholder="Enter the secret key data"
              value={formData.key_data}
              onChange={(e) => setFormData(prev => ({ ...prev, key_data: e.target.value }))}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="expires_at" className="text-sm font-medium">
              Expiration Date
            </label>
            <Input
              id="expires_at"
              type="datetime-local"
              value={formData.expires_at}
              onChange={(e) => setFormData(prev => ({ ...prev, expires_at: e.target.value }))}
            />
          </div>

          <div className="space-y-4">
            <label className="text-sm font-medium">Metadata</label>
            
            <div className="flex space-x-2">
              <Input
                placeholder="Key"
                value={metadataKey}
                onChange={(e) => setMetadataKey(e.target.value)}
              />
              <Input
                placeholder="Value"
                value={metadataValue}
                onChange={(e) => setMetadataValue(e.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                onClick={addMetadata}
                disabled={!metadataKey || !metadataValue}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {Object.entries(formData.metadata || {}).length > 0 && (
              <div className="space-y-2">
                {Object.entries(formData.metadata || {}).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-2 bg-muted rounded-md">
                    <span className="text-sm">
                      <strong>{key}:</strong> {String(value)}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeMetadata(key)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !formData.name || !formData.key_data}
            >
              {loading ? 'Creating...' : 'Create Key'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
  );
}
