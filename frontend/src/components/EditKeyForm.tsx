import { useState, useEffect } from 'react';
import { Edit, X, Save } from 'lucide-react';
import type { DigitalKey, DigitalKeyUpdate, KeyType } from '../types';
import { KeyType as KeyTypeValues } from '../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';

interface EditKeyFormProps {
  digitalKey: DigitalKey;
  onSubmit: (keyId: string, updateData: DigitalKeyUpdate) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export function EditKeyForm({ digitalKey, onSubmit, onCancel, loading = false }: EditKeyFormProps) {
  const [formData, setFormData] = useState<DigitalKeyUpdate>({
    name: digitalKey.name,
    description: digitalKey.description,
    key_type: digitalKey.key_type,
    metadata: digitalKey.metadata || {}
  });
  const [metadataKey, setMetadataKey] = useState('');
  const [metadataValue, setMetadataValue] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(digitalKey.id, formData);
  };

  const addMetadata = () => {
    if (metadataKey.trim() && metadataValue.trim()) {
      setFormData({
        ...formData,
        metadata: {
          ...formData.metadata,
          [metadataKey.trim()]: metadataValue.trim()
        }
      });
      setMetadataKey('');
      setMetadataValue('');
    }
  };

  const removeMetadata = (key: string) => {
    const newMetadata = { ...formData.metadata };
    delete newMetadata[key];
    setFormData({ ...formData, metadata: newMetadata });
  };

  return (
    <div className="max-w-2xl mx-auto animate-slide-up">
      <Card className="shadow-xl border-0 bg-white/95 backdrop-blur">
        <CardHeader className="text-center pb-6">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-orange-50 to-red-50 rounded-full flex items-center justify-center mb-4">
            <Edit className="w-8 h-8 text-orange-600" />
          </div>
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
            Edit Digital Key
          </CardTitle>
          <CardDescription className="text-gray-600 text-lg mt-2">
            Update the details of your quantum-resistant digital key.
          </CardDescription>
        </CardHeader>
      
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name Field */}
            <div>
              <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                Key Name *
              </label>
              <input
                type="text"
                id="name"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                placeholder="Enter a descriptive name for your key"
                required
              />
            </div>

            {/* Description Field */}
            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                Description
              </label>
              <textarea
                id="description"
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 resize-none"
                placeholder="Describe the purpose and usage of this key"
              />
            </div>

            {/* Key Type Field */}
            <div>
              <label htmlFor="key_type" className="block text-sm font-semibold text-gray-700 mb-2">
                Key Type *
              </label>
              <select
                id="key_type"
                value={formData.key_type || ''}
                onChange={(e) => setFormData({ ...formData, key_type: e.target.value as KeyType })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                required
              >
                <option value="">Select key type</option>
                <option value={KeyTypeValues.ACCESS_KEY}>Access Key</option>
                <option value={KeyTypeValues.ENCRYPTION_KEY}>Encryption Key</option>
                <option value={KeyTypeValues.SIGNING_KEY}>Signing Key</option>
                <option value={KeyTypeValues.AUTHENTICATION_KEY}>Authentication Key</option>
              </select>
            </div>

            {/* Metadata Section */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Metadata
              </label>
              
              {/* Add Metadata */}
              <div className="flex space-x-2 mb-3">
                <input
                  type="text"
                  value={metadataKey}
                  onChange={(e) => setMetadataKey(e.target.value)}
                  placeholder="Key"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                <input
                  type="text"
                  value={metadataValue}
                  onChange={(e) => setMetadataValue(e.target.value)}
                  placeholder="Value"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                <Button
                  type="button"
                  onClick={addMetadata}
                  variant="outline"
                  className="px-4"
                >
                  Add
                </Button>
              </div>

              {/* Display Metadata */}
              <div className="space-y-2">
                {Object.entries(formData.metadata || {}).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg">
                    <span className="text-sm">
                      <span className="font-medium text-gray-700">{key}:</span>{' '}
                      <span className="text-gray-600">{String(value)}</span>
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
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-6">
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Update Key
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={loading}
                className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold py-3 px-6 rounded-lg transition-all duration-200"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
