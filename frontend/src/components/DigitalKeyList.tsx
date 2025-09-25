import { useState } from 'react';
import { Search, Plus, Filter, RefreshCw } from 'lucide-react';
import type { DigitalKey } from '../types';
import { KeyType as KeyTypeValues, KeyStatus as KeyStatusValues } from '../types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { DigitalKeyCard } from './DigitalKeyCard';
import { useDigitalKeys } from '../hooks/useDigitalKeys';

interface DigitalKeyListProps {
  onCreateNew: () => void;
  onEdit: (key: DigitalKey) => void;
  onDelete: (keyId: string) => void;
}

export function DigitalKeyList({ onCreateNew, onEdit, onDelete }: DigitalKeyListProps) {
  const [search, setSearch] = useState('');
  const [keyTypeFilter, setKeyTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);

  const {
    keys,
    loading,
    error,
    pagination,
    fetchKeys,
    setPage
  } = useDigitalKeys({
    search,
    keyType: keyTypeFilter || undefined,
    status: statusFilter || undefined,
    autoRefresh: true,
    refreshInterval: 30000 // Refresh every 30 seconds
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const clearFilters = () => {
    setSearch('');
    setKeyTypeFilter('');
    setStatusFilter('');
  };

  const hasActiveFilters = search || keyTypeFilter || statusFilter;

  return (
    <div className="space-y-8 px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Digital Keys
          </h1>
          <p className="text-gray-600 text-lg">
            Manage your quantum-resistant digital keys
          </p>
          {pagination && (
            <p className="text-sm text-gray-500">
              {pagination.total} {pagination.total === 1 ? 'key' : 'keys'} total
            </p>
          )}
        </div>
        <Button
          onClick={onCreateNew}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200"
          size="lg"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create New Key
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search keys by name or description..."
              value={search}
              onChange={handleSearchChange}
              className="pl-12 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="h-12 px-6 border-gray-200 hover:bg-gray-50"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
          <Button
            variant="outline"
            onClick={fetchKeys}
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
            <div className="space-y-2">
              <label className="text-sm font-medium">Key Type</label>
              <select
                value={keyTypeFilter}
                onChange={(e) => setKeyTypeFilter(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">All Types</option>
                <option value={KeyTypeValues.ACCESS_KEY}>Access Key</option>
                <option value={KeyTypeValues.ENCRYPTION_KEY}>Encryption Key</option>
                <option value={KeyTypeValues.SIGNING_KEY}>Signing Key</option>
                <option value={KeyTypeValues.AUTHENTICATION_KEY}>Authentication Key</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">All Statuses</option>
                <option value={KeyStatusValues.ACTIVE}>Active</option>
                <option value={KeyStatusValues.INACTIVE}>Inactive</option>
                <option value={KeyStatusValues.REVOKED}>Revoked</option>
                <option value={KeyStatusValues.EXPIRED}>Expired</option>
              </select>
            </div>

            <div className="flex items-end">
              {hasActiveFilters && (
                <Button variant="outline" onClick={clearFilters} className="w-full">
                  Clear Filters
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
          <p className="text-destructive font-medium">Error loading keys</p>
          <p className="text-destructive/80 text-sm">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading && keys.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-xl border border-gray-200">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
            <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Loading digital keys...</h3>
          <p className="text-gray-500">Please wait while we fetch your keys</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && keys.length === 0 && !error && (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-50 to-purple-50 rounded-full flex items-center justify-center mb-6">
            <Plus className="w-10 h-10 text-blue-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-3">No digital keys found</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            {hasActiveFilters
              ? 'No keys match your current filters. Try adjusting your search criteria.'
              : 'Get started by creating your first quantum-resistant digital key.'
            }
          </p>
          {!hasActiveFilters && (
            <Button
              onClick={onCreateNew}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
              size="lg"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Your First Key
            </Button>
          )}
        </div>
      )}

      {/* Keys Grid */}
      {keys.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {keys.map((key) => (
            <div key={key.id} className="animate-slide-up">
              <DigitalKeyCard
                digitalKey={key}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing {((pagination.page - 1) * pagination.pageSize) + 1} to{' '}
            {Math.min(pagination.page * pagination.pageSize, pagination.total)} of{' '}
            {pagination.total} keys
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(pagination.page - 1)}
              disabled={pagination.page <= 1}
            >
              Previous
            </Button>
            
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                const pageNum = i + 1;
                return (
                  <Button
                    key={pageNum}
                    variant={pageNum === pagination.page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
