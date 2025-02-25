import React, { useState, useEffect } from 'react';
import { Package, Plus, Search, Tag, Clock, Eye, Edit2, Trash2, Filter, X, ChevronDown, ChevronUp } from 'lucide-react';
import { productService } from '../services/productService';
import type { Product } from '../types/product';
import { useAuth } from '../contexts/AuthContext';
import CreateProductModal from './modals/CreateProductModal';
import ViewProductModal from './modals/ViewProductModal';
import EditProductModal from './modals/EditProductModal';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import { PRODUCT_STATUS_COLORS, PRODUCT_STATUS_LABELS } from '../types/product';

const Products: React.FC = () => {
  const { userProfile } = useAuth();
  const isSuperAdmin = userProfile?.role === 'superadmin';
  const isViewer = userProfile?.role === 'viewer';

  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // États des filtres
  const [filters, setFilters] = useState({
    status: [] as Product['status'][],
    priority: [] as ('low' | 'medium' | 'high')[],
    complexity: [] as ('low' | 'medium' | 'high')[],
    category: [] as string[],
    client: [] as string[],
    dateRange: {
      start: '',
      end: ''
    },
    teamSize: {
      min: '',
      max: ''
    },
    technologies: [] as string[],
    tags: [] as string[]
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [viewProduct, setViewProduct] = useState<Product | null>(null);
  const [editProduct, setEditProduct] = useState<Product | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [products, searchQuery, filters]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await productService.getAllProducts();
      setProducts(data);
      setFilteredProducts(data);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...products];

    // Recherche textuelle
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category?.toLowerCase().includes(query) ||
        product.metadata?.client?.toLowerCase().includes(query) ||
        product.metadata?.technologies?.some(tech => tech.toLowerCase().includes(query)) ||
        product.metadata?.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Filtres de statut
    if (filters.status.length > 0) {
      filtered = filtered.filter(product => filters.status.includes(product.status));
    }

    // Filtres de priorité
    if (filters.priority.length > 0) {
      filtered = filtered.filter(product => 
        product.metadata?.priority && filters.priority.includes(product.metadata.priority)
      );
    }

    // Filtres de complexité
    if (filters.complexity.length > 0) {
      filtered = filtered.filter(product => 
        product.metadata?.complexity && filters.complexity.includes(product.metadata.complexity)
      );
    }

    // Filtres de catégorie
    if (filters.category.length > 0) {
      filtered = filtered.filter(product => 
        product.category && filters.category.includes(product.category)
      );
    }

    // Filtres de client
    if (filters.client.length > 0) {
      filtered = filtered.filter(product => 
        product.metadata?.client && filters.client.includes(product.metadata.client)
      );
    }

    // Filtre de date
    if (filters.dateRange.start) {
      filtered = filtered.filter(product => 
        new Date(product.startDate.toDate()) >= new Date(filters.dateRange.start)
      );
    }
    if (filters.dateRange.end) {
      filtered = filtered.filter(product => 
        new Date(product.startDate.toDate()) <= new Date(filters.dateRange.end)
      );
    }

    // Filtre de technologies
    if (filters.technologies.length > 0) {
      filtered = filtered.filter(product => 
        product.metadata?.technologies?.some(tech => 
          filters.technologies.includes(tech)
        )
      );
    }

    // Filtre de tags
    if (filters.tags.length > 0) {
      filtered = filtered.filter(product => 
        product.metadata?.tags?.some(tag => 
          filters.tags.includes(tag)
        )
      );
    }

    setFilteredProducts(filtered);
  };

  const handleCreateProduct = async (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setLoading(true);
      const newProduct = await productService.createProduct(productData);
      setProducts(prev => [newProduct, ...prev]);
      setShowAddModal(false);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditProduct = async (productId: string, productData: Partial<Product>) => {
    try {
      setLoading(true);
      await productService.updateProduct(productId, productData);
      setProducts(prev => prev.map(product => 
        product.id === productId ? { ...product, ...productData } : product
      ));
      setEditProduct(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce projet ?')) {
      return;
    }

    try {
      setLoading(true);
      await productService.deleteProduct(productId);
      setProducts(prev => prev.filter(product => product.id !== productId));
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      status: [],
      priority: [],
      complexity: [],
      category: [],
      client: [],
      dateRange: { start: '', end: '' },
      teamSize: { min: '', max: '' },
      technologies: [],
      tags: []
    });
    setSearchQuery('');
  };

  if (loading && !products.length) {
    return <LoadingState message="Chargement des projets..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadProducts} />;
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-900 dark:to-indigo-900 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Package className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Projets</h2>
              <p className="text-blue-100 dark:text-blue-200">Gérez et suivez vos projets</p>
            </div>
          </div>
          {!isViewer && (
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 bg-white text-blue-600 dark:bg-white/90 dark:text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-white/80 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Nouveau projet
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="text-lg mb-1">Total</div>
            <div className="text-3xl font-bold">{products.length}</div>
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="text-lg mb-1">En cours</div>
            <div className="text-3xl font-bold">
              {products.filter(p => p.status === 'in_development').length}
            </div>
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="text-lg mb-1">En retard</div>
            <div className="text-3xl font-bold">
              {products.filter(p => {
                const endDate = p.endDate?.toDate();
                return endDate && endDate < new Date() && p.status !== 'deployed';
              }).length}
            </div>
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="text-lg mb-1">Déployés</div>
            <div className="text-3xl font-bold">
              {products.filter(p => p.status === 'deployed').length}
            </div>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un projet..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
              />
            </div>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <Filter className="w-4 h-4" />
            Filtres
            {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Panneau de filtres */}
        {showFilters && (
          <div className="mt-4 p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium text-gray-900 dark:text-white">Filtres avancés</h3>
              <button
                onClick={resetFilters}
                className="text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                Réinitialiser les filtres
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Statut */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Statut
                </label>
                <div className="space-y-2">
                  {Object.entries(PRODUCT_STATUS_LABELS).map(([value, label]) => (
                    <label key={value} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={filters.status.includes(value as Product['status'])}
                        onChange={() => {
                          const newStatus = filters.status.includes(value as Product['status'])
                            ? filters.status.filter(s => s !== value)
                            : [...filters.status, value as Product['status']];
                          setFilters(prev => ({ ...prev, status: newStatus }));
                        }}
                        className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-700"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Technologies */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Technologies
                </label>
                <select
                  multiple
                  value={filters.technologies}
                  onChange={(e) => {
                    const values = Array.from(e.target.selectedOptions, option => option.value);
                    setFilters(prev => ({ ...prev, technologies: values }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  {Array.from(new Set(products.flatMap(p => p.metadata?.technologies || []))).map(tech => (
                    <option key={tech} value={tech}>{tech}</option>
                  ))}
                </select>
              </div>

              {/* Dates */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Période
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={filters.dateRange.start}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      dateRange: { ...prev.dateRange, start: e.target.value }
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                  <input
                    type="date"
                    value={filters.dateRange.end}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      dateRange: { ...prev.dateRange, end: e.target.value }
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Liste des projets */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
        <div className="p-6">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">Aucun projet ne correspond aux critères de recherche</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="border border-gray-100 dark:border-gray-700 rounded-lg p-4 hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-black/5 transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex gap-4">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">{product.name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300">{product.description}</p>
                        
                        <div className="flex items-center gap-4 mt-3">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              Mis à jour le {product.updatedAt.toDate().toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        PRODUCT_STATUS_COLORS[product.status]?.bg || 'bg-gray-100 dark:bg-gray-700'
                      } ${PRODUCT_STATUS_COLORS[product.status]?.text || 'text-gray-800 dark:text-gray-200'}`}>
                        {PRODUCT_STATUS_LABELS[product.status]}
                      </span>

                      {/* Actions */}
                      <div className="flex items-center gap-2 ml-4">
                        <button
                          onClick={() => setViewProduct(product)}
                          className="p-1 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 rounded-lg"
                          title="Voir"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {!isViewer && (
                          <button
                            onClick={() => setEditProduct(product)}
                            className="p-1 text-gray-400 hover:text-green-600 dark:text-gray-500 dark:hover:text-green-400 rounded-lg"
                            title="Modifier"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        {isSuperAdmin && (
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="p-1 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 rounded-lg"
                            title="Supprimer"
                            disabled={loading}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showAddModal && (
        <CreateProductModal
          onClose={() => setShowAddModal(false)}
          onSubmit={handleCreateProduct}
          loading={loading}
        />
      )}

      {viewProduct && (
        <ViewProductModal
          product={viewProduct}
          onClose={() => setViewProduct(null)}
        />
      )}

      {editProduct && (
        <EditProductModal
          product={editProduct}
          onClose={() => setEditProduct(null)}
          onSubmit={handleEditProduct}
          loading={loading}
        />
      )}
    </div>
  );
};

export default Products;