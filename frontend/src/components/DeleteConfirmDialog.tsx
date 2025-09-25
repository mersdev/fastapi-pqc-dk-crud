import { useState } from 'react';
import { Trash2, AlertTriangle, X } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface DeleteConfirmDialogProps {
  isOpen: boolean;
  keyName: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export function DeleteConfirmDialog({ 
  isOpen, 
  keyName, 
  onConfirm, 
  onCancel, 
  loading = false 
}: DeleteConfirmDialogProps) {
  const [confirmText, setConfirmText] = useState('');
  const expectedText = 'DELETE';
  const canDelete = confirmText === expectedText;

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (canDelete) {
      onConfirm();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md shadow-2xl animate-slide-up">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
          <CardTitle className="text-xl font-bold text-red-600">
            Delete Digital Key
          </CardTitle>
          <CardDescription className="text-gray-600">
            This action cannot be undone. This will permanently delete the key and all associated data.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="p-3 bg-gray-50 rounded-lg border">
            <p className="text-sm text-gray-600 mb-1">Key to delete:</p>
            <p className="font-medium text-gray-900 truncate">{keyName}</p>
          </div>

          <div>
            <label htmlFor="confirmText" className="block text-sm font-medium text-gray-700 mb-2">
              Type <span className="font-mono bg-gray-100 px-1 rounded">DELETE</span> to confirm:
            </label>
            <input
              id="confirmText"
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Type DELETE to confirm"
              disabled={loading}
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <Button
              onClick={handleConfirm}
              disabled={!canDelete || loading}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Key
                </>
              )}
            </Button>
            <Button
              onClick={onCancel}
              variant="outline"
              disabled={loading}
              className="flex-1"
            >
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
