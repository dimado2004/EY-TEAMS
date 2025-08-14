import React, { useState, useEffect } from 'react';
import { Package, Filter, Search, ChevronUp, ChevronDown, List, Grid, Clock, Eye, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import { productService } from '../services/productService';
import type { Product } from '../types/product';
import { useAuth } from '../contexts/AuthContext';
import { Timestamp } from 'firebase/firestore';
import CreateProductModal from './modals/CreateProductModal';
import ViewProductModal from './modals/ViewProductModal';
import EditProductModal from './modals/EditProductModal';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import ProductHeader from './products/ProductHeader';
import ProductFilters from './products/ProductFilters';
import ProductGrid from './products/ProductGrid';
import ProductList from './products/ProductList';
import ProductTable from './products/ProductTable';
import { toast } from 'react-hot-toast';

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
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'table'>('table');
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // États des filtres
  const [filters, setFilters] = useState({
    status: [] as Product['status'][],
    technologies: [] as string[],
    dateRange: {
      start: '',
      end: ''
    }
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

    // Filtre de technologies
    if (filters.technologies.length > 0) {
      filtered = filtered.filter(product => 
        product.metadata?.technologies?.some(tech => 
          filters.technologies.includes(tech)
        )
      );
    }

    // Filtre de date
    if (filters.dateRange.start) {
      const startFilterDate = new Date(filters.dateRange.start);
      filtered = filtered.filter(product => {
        if (!product.startDate) return false;
        const productStartDate = product.startDate instanceof Timestamp 
          ? product.startDate.toDate() 
          : new Date(product.startDate);
        return productStartDate >= startFilterDate;
      });
    }
    
    if (filters.dateRange.end) {
      const endFilterDate = new Date(filters.dateRange.end);
      filtered = filtered.filter(product => {
        if (!product.startDate) return false;
        const productStartDate = product.startDate instanceof Timestamp 
          ? product.startDate.toDate() 
          : new Date(product.startDate);
        return productStartDate <= endFilterDate;
      });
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

  //Edition d'un produit
  const handleEditProduct = async (productId: string, productData: Partial<Product>) => {
    try {
      setLoading(true);
      await productService.updateProduct(productId, productData);
      
      // Mettre à jour le state en conservant les Timestamps
      setProducts(prev => prev.map(product => {
        if (product.id === productId) {
          // S'assurer que les dates sont des Timestamps valides
          let updatedStartDate = product.startDate;
          let updatedEndDate = product.endDate;

          if (productData.startDate) {
            updatedStartDate = productData.startDate instanceof Date 
              ? Timestamp.fromDate(productData.startDate)
              : productData.startDate;
          }

          if (productData.endDate) {
            updatedEndDate = productData.endDate instanceof Date 
              ? Timestamp.fromDate(productData.endDate)
              : productData.endDate;
          }

          return {
            ...product,
            ...productData,
            startDate: updatedStartDate,
            endDate: updatedEndDate
          };
        }
        return product;
      }));
      
      setEditProduct(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    setProductToDelete(product);
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;

    try {
      setLoading(true);
      await productService.deleteProduct(productToDelete.id);
      setProducts(prev => prev.filter(product => product.id !== productToDelete.id));
      setProductToDelete(null);
      toast.success('✨ Projet supprimé avec succès');
    } catch (err) {
      console.error('Erreur lors de la suppression:', err);
      toast.error('❌ Erreur lors de la suppression du projet');
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      status: [],
      technologies: [],
      dateRange: { start: '', end: '' }
    });
    setSearchQuery('');
  };

  if (loading && !products.length) {
    return <LoadingState message="Chargement des projets..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadProducts} />;
  }

  const stats = {
    total: products.length,
    inDevelopment: products.filter(p => p.status === 'in_development').length,
    delayed: products.filter(p => {
      // Safely handle endDate with or without toDate method
      if (!p.endDate) return false;
      
      let endDate: Date;
      if (typeof p.endDate.toDate === 'function') {
        endDate = p.endDate.toDate();
      } else {
        endDate = new Date(p.endDate);
      }
      
      return endDate < new Date() && p.status !== 'deployed';
    }).length,
    deployed: products.filter(p => p.status === 'deployed').length
  };

  return (
    <div className="space-y-6">
      <ProductHeader
        totalProducts={stats.total}
        inDevelopment={stats.inDevelopment}
        delayedProducts={stats.delayed}
        deployedProducts={stats.deployed}
        isViewer={isViewer}
        onAddProduct={() => setShowAddModal(true)}
      />

      <ProductFilters
        filters={filters}
        searchQuery={searchQuery}
        showFilters={showFilters}
        viewMode={viewMode}
        onSearchChange={setSearchQuery}
        onFiltersChange={setFilters}
        onToggleFilters={() => setShowFilters(!showFilters)}
        onViewModeChange={setViewMode}
        onReset={resetFilters}
        products={products}
      />

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
        <div className="p-6">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-8">
              <Package className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">Aucun projet ne correspond aux critères de recherche</p>
            </div>
          ) : viewMode === 'table' ? (
            <ProductTable
              products={filteredProducts}
              isViewer={isViewer}
              isSuperAdmin={isSuperAdmin}
              onView={setViewProduct}
              onEdit={setEditProduct}
              onDelete={handleDeleteProduct}
            />
          ) : viewMode === 'grid' ? (
            <ProductGrid
              products={filteredProducts}
              isViewer={isViewer}
              isSuperAdmin={isSuperAdmin}
              onView={setViewProduct}
              onEdit={setEditProduct}
              onDelete={handleDeleteProduct}
            />
          ) : (
            <ProductList
              products={filteredProducts}
              isViewer={isViewer}
              isSuperAdmin={isSuperAdmin}
              onView={setViewProduct}
              onEdit={setEditProduct}
              onDelete={handleDeleteProduct}
            />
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

      {/* Modal de confirmation de suppression */}
      {productToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Confirmer la suppression
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Cette action est irréversible
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <p className="text-gray-700 dark:text-gray-300">
                Vous êtes sur le point de supprimer le projet "{productToDelete.name}". Cette action ne pourra pas être annulée.
              </p>
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    Les données du projet seront définitivement supprimées
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    Les dépendances avec d'autres projets seront retirées
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    Les tâches associées seront supprimées
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-gray-700/30 rounded-b-lg">
              <button
                onClick={() => setProductToDelete(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                disabled={loading}
              >
                Annuler
              </button>
              <button
                onClick={confirmDeleteProduct}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                {loading ? 'Suppression...' : 'Supprimer le projet'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;