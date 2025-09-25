import { useState } from 'react';
import { Eye, EyeOff, Copy, Download, Trash2, Edit, Shield, Clock } from 'lucide-react';
import type { DigitalKey, KeyStatus } from '../types';
import { KeyStatus as KeyStatusValues } from '../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { formatDate, formatKeyType, formatStatus, copyToClipboard, downloadAsFile } from '../lib/utils';
import { useDigitalKey } from '../hooks/useDigitalKeys';

interface DigitalKeyCardProps {
  digitalKey: DigitalKey;
  onEdit?: (key: DigitalKey) => void;
  onDelete?: (keyId: string) => void;
}

export function DigitalKeyCard({ digitalKey, onEdit, onDelete }: DigitalKeyCardProps) {
  const [showKeyData, setShowKeyData] = useState(false);
  const [copied, setCopied] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<string | null>(null);

  const { keyWithData, loading, decryptKey, verifySignature } = useDigitalKey(digitalKey.id);

  const handleDecrypt = async () => {
    if (!showKeyData) {
      await decryptKey();
    }
    setShowKeyData(!showKeyData);
  };

  const handleCopy = async (text: string) => {
    try {
      await copyToClipboard(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleDownload = () => {
    if (keyWithData) {
      downloadAsFile(
        keyWithData.key_data,
        `${digitalKey.name.replace(/\s+/g, '_')}_key.txt`,
        'text/plain'
      );
    }
  };

  const handleVerify = async () => {
    setVerifying(true);
    setVerificationResult(null);

    const result = await verifySignature();

    if (result.error) {
      setVerificationResult(`❌ Verification failed: ${result.error.message}`);
    } else {
      setVerificationResult('✅ Signature verified successfully!');
    }

    setVerifying(false);

    // Clear the result after 3 seconds
    setTimeout(() => {
      setVerificationResult(null);
    }, 3000);
  };

  const getStatusColor = (status: KeyStatus) => {
    switch (status) {
      case KeyStatusValues.ACTIVE:
        return 'default';
      case KeyStatusValues.INACTIVE:
        return 'secondary';
      case KeyStatusValues.REVOKED:
        return 'destructive';
      case KeyStatusValues.EXPIRED:
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const isExpired = digitalKey.expires_at && new Date(digitalKey.expires_at) < new Date();

  return (
    <Card className="w-full hover:shadow-lg transition-all duration-200 border-gray-200 bg-white">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1 min-w-0">
            <CardTitle className="text-xl font-semibold text-gray-900 truncate">
              {digitalKey.name}
            </CardTitle>
            <CardDescription className="text-gray-600 line-clamp-2">
              {digitalKey.description || 'No description provided'}
            </CardDescription>
          </div>
          <div className="flex flex-col items-end space-y-2 ml-4">
            <Badge
              variant={getStatusColor(digitalKey.status)}
              className="text-xs font-medium"
            >
              {formatStatus(digitalKey.status)}
            </Badge>
            <div className="flex items-center space-x-1">
              {digitalKey.signature_verified && (
                <Badge variant="default" className="bg-green-50 text-green-700 border-green-200 text-xs">
                  <Shield className="w-3 h-3 mr-1" />
                  Verified
                </Badge>
              )}
              {isExpired && (
                <Badge variant="destructive" className="bg-red-50 text-red-700 border-red-200 text-xs">
                  <Clock className="w-3 h-3 mr-1" />
                  Expired
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Type</span>
            <p className="text-sm font-semibold text-gray-900 mt-1">{formatKeyType(digitalKey.key_type)}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Size</span>
            <p className="text-sm font-semibold text-gray-900 mt-1">{digitalKey.encrypted_size} bytes</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Created</span>
            <p className="text-sm font-semibold text-gray-900 mt-1">{formatDate(digitalKey.created_at)}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Updated</span>
            <p className="text-sm font-semibold text-gray-900 mt-1">{formatDate(digitalKey.updated_at)}</p>
          </div>
        </div>

        {digitalKey.expires_at && (
          <div className="text-sm">
            <span className="font-medium text-muted-foreground">Expires:</span>
            <p className={isExpired ? 'text-destructive' : ''}>
              {formatDate(digitalKey.expires_at)}
            </p>
          </div>
        )}

        {Object.keys(digitalKey.metadata).length > 0 && (
          <div className="text-sm">
            <span className="font-medium text-muted-foreground">Metadata:</span>
            <div className="mt-1 space-y-1">
              {Object.entries(digitalKey.metadata).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-muted-foreground">{key}:</span>
                  <span>{String(value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {showKeyData && keyWithData && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-medium text-muted-foreground">Decrypted Key Data:</span>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy(keyWithData.key_data)}
                  disabled={copied}
                >
                  <Copy className="w-4 h-4 mr-1" />
                  {copied ? 'Copied!' : 'Copy'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownload}
                >
                  <Download className="w-4 h-4 mr-1" />
                  Download
                </Button>
              </div>
            </div>
            <div className="p-3 bg-muted rounded-md font-mono text-sm break-all">
              {keyWithData.key_data}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDecrypt}
              disabled={loading}
            >
              {showKeyData ? (
                <>
                  <EyeOff className="w-4 h-4 mr-1" />
                  Hide Key
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4 mr-1" />
                  {loading ? 'Decrypting...' : 'Show Key'}
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleVerify}
              disabled={verifying}
            >
              {verifying ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-1"></div>
                  Verifying...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 mr-1" />
                  Verify
                </>
              )}
            </Button>
          </div>
          
          <div className="flex space-x-2">
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(digitalKey)}
              >
                <Edit className="w-4 h-4 mr-1" />
                Edit
              </Button>
            )}
            {onDelete && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onDelete(digitalKey.id)}
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Delete
              </Button>
            )}
          </div>
        </div>

        {/* Verification Result */}
        {verificationResult && (
          <div className="mt-4 p-3 rounded-lg bg-gray-50 border">
            <p className="text-sm font-medium text-gray-700">{verificationResult}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
