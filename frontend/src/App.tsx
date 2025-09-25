import { useState, useEffect } from 'react';
import { Shield, Key, AlertCircle } from 'lucide-react';
import type { DigitalKey, DigitalKeyCreate, DigitalKeyUpdate, HealthResponse } from './types';
import { DigitalKeyList } from './components/DigitalKeyList';
import { CreateKeyForm } from './components/CreateKeyForm';
import { EditKeyForm } from './components/EditKeyForm';
import { EncryptionGuide } from './components/EncryptionGuide';
import { DeleteConfirmDialog } from './components/DeleteConfirmDialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { DigitalKeyAPI, handleApiCall } from './lib/api';

type View = 'list' | 'create' | 'edit' | 'encryption-guide';

function App() {
  const [currentView, setCurrentView] = useState<View>('list');
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [editingKey, setEditingKey] = useState<DigitalKey | null>(null);
  const [deletingKey, setDeletingKey] = useState<DigitalKey | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Check backend health on startup
  useEffect(() => {
    const checkHealth = async () => {
      const result = await handleApiCall(() => DigitalKeyAPI.getHealth());
      if (result.error) {
        setHealthError(result.error.message);
      } else if (result.data) {
        setHealth(result.data);
      }
    };

    checkHealth();
  }, []);

  const handleCreateKey = async (keyData: DigitalKeyCreate) => {
    const result = await handleApiCall(() => DigitalKeyAPI.createDigitalKey(keyData));

    if (result.error) {
      alert(`Error creating key: ${result.error.message}`);
    } else {
      setCurrentView('list');
    }
  };

  const handleEditKey = (key: DigitalKey) => {
    setEditingKey(key);
    setCurrentView('edit');
  };

  const handleUpdateKey = async (keyId: string, updateData: DigitalKeyUpdate) => {
    const result = await handleApiCall(() => DigitalKeyAPI.updateDigitalKey(keyId, updateData));

    if (result.error) {
      alert(`Error updating key: ${result.error.message}`);
    } else {
      setCurrentView('list');
      setEditingKey(null);
    }
  };

  const handleDeleteKey = async (keyId: string) => {
    // Find the key to show its name in the dialog
    const keyToDelete = await handleApiCall(() => DigitalKeyAPI.getDigitalKey(keyId));
    if (keyToDelete.data) {
      setDeletingKey(keyToDelete.data);
    }
  };

  const confirmDelete = async () => {
    if (!deletingKey) return;

    setDeleteLoading(true);
    const result = await handleApiCall(() => DigitalKeyAPI.deleteDigitalKey(deletingKey.id));

    if (result.error) {
      alert(`Error deleting key: ${result.error.message}`);
    } else {
      // Force a page refresh to update the list immediately
      window.location.reload();
    }

    setDeleteLoading(false);
    setDeletingKey(null);
  };

  const cancelDelete = () => {
    setDeletingKey(null);
  };

  const renderHeader = () => (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 shadow-sm">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl shadow-lg">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Quantum Key Manager
              </h1>
              <p className="text-sm text-gray-600 font-medium">Post-Quantum Cryptography</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              onClick={() => setCurrentView('encryption-guide')}
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            >
              <Shield className="w-4 h-4 mr-2" />
              How It Works
            </Button>
            {currentView !== 'list' && (
              <Button
                variant="ghost"
                onClick={() => setCurrentView('list')}
                className="text-gray-600 hover:text-gray-700 hover:bg-gray-50"
              >
                Back to Keys
              </Button>
            )}
            {health && (
              <Badge variant="default" className="bg-green-50 text-green-700 border-green-200 px-3 py-1">
                <Key className="w-3 h-3 mr-1.5" />
                {health.status === 'healthy' ? 'Connected' : 'Issues'}
              </Badge>
            )}
            {healthError && (
              <Badge variant="destructive" className="bg-red-50 text-red-700 border-red-200 px-3 py-1">
                <AlertCircle className="w-3 h-3 mr-1.5" />
                Backend Error
              </Badge>
            )}
          </div>
        </div>
      </div>
    </header>
  );

  const renderContent = () => {
    if (healthError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center px-6 py-12">
          <Card className="max-w-lg mx-auto shadow-xl border-red-100">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
              <CardTitle className="text-xl text-red-700">
                Backend Connection Error
              </CardTitle>
              <CardDescription className="text-gray-600">
                Unable to connect to the backend service.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-700 font-medium mb-2">Error Details:</p>
                <p className="text-sm text-red-600 font-mono bg-red-100 p-2 rounded">
                  {healthError}
                </p>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-700 font-medium mb-2">Quick Fix:</p>
                <p className="text-sm text-blue-600">
                  Ensure the FastAPI backend is running on <code className="bg-blue-100 px-1 rounded">http://localhost:8000</code>
                </p>
              </div>
              <Button
                onClick={() => window.location.reload()}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                Retry Connection
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    switch (currentView) {
      case 'create':
        return (
          <div className="container mx-auto px-4 py-8">
            <CreateKeyForm
              onSubmit={handleCreateKey}
              onCancel={() => setCurrentView('list')}
            />
          </div>
        );

      case 'edit':
        if (!editingKey) {
          setCurrentView('list');
          return null;
        }
        return (
          <div className="container mx-auto px-4 py-8">
            <EditKeyForm
              digitalKey={editingKey}
              onSubmit={handleUpdateKey}
              onCancel={() => {
                setCurrentView('list');
                setEditingKey(null);
              }}
            />
          </div>
        );

      case 'encryption-guide':
        return (
          <div className="container mx-auto px-4 py-8">
            <EncryptionGuide />
          </div>
        );

      default:
        return (
          <div className="container mx-auto px-4 py-8">
            <DigitalKeyList
              onCreateNew={() => setCurrentView('create')}
              onEdit={handleEditKey}
              onDelete={handleDeleteKey}
            />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex flex-col">
      {renderHeader()}
      <main className="animate-fade-in flex-1">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white/80 backdrop-blur mt-auto">
        <div className="container mx-auto px-6 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between text-sm text-gray-600">
            <div className="font-medium mb-2 sm:mb-0">
              Quantum-Resistant Digital Key Management Service
            </div>
            {health && (
              <div className="flex items-center space-x-4 text-xs">
                <span className="bg-gray-100 px-2 py-1 rounded">Version: {health.version}</span>
                <span className="hidden sm:inline">•</span>
                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">
                  Algorithms: ML-KEM-768, ML-DSA-65
                </span>
              </div>
            )}
          </div>
        </div>
      </footer>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        isOpen={!!deletingKey}
        keyName={deletingKey?.name || ''}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        loading={deleteLoading}
      />
    </div>
  );
}

export default App;
