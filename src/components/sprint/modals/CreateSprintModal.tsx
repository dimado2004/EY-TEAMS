import React, { useState, useEffect } from 'react';
import { X, Calendar, Package, Target, Save, Search } from 'lucide-react';
import type { Product } from '../../../types/product';
import type { Sprint } from '../../../types/sprint';
import { Timestamp } from 'firebase/firestore';

interface CreateSprintModalProps {
  onClose: () => void;
  onSubmit: (data: Omit<Sprint, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  products: Product[];
}

// Fonction pour générer le nom du sprint
const generateSprintName = (startDate: Date): string => {
  const weekNumber = getWeekNumber(startDate);
  const year = startDate.getFullYear();
  const weekStr = weekNumber.toString().padStart(2, '0');
  return `EY-S${weekStr}-${year}`;
};

// Fonction pour obtenir le numéro de la semaine
const getWeekNumber = (date: Date): number => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
};

const CreateSprintModal: React.FC<CreateSprintModalProps> = ({
  onClose,
  onSubmit,
  products
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Calculer les dates de début et fin par défaut
  const today = new Date();
  const twoWeeksLater = new Date(today);
  twoWeeksLater.setDate(twoWeeksLater.getDate() + 14);
  
  const [formData, setFormData] = useState({
    name: generateSprintName(today),
    goal: '',
    productIds: [] as string[],
    mainProductId: '',
    startDate: today.toISOString().split('T')[0],
    endDate: twoWeeksLater.toISOString().split('T')[0],
    status: 'planning' as Sprint['status'],
    capacity: 0,
    progress: 0,
    tasks: []
  });

  // Mettre à jour le nom du sprint quand la date de début change
  useEffect(() => {
    const startDate = new Date(formData.startDate);
    setFormData(prev => ({
      ...prev,
      name: generateSprintName(startDate)
    }));
  }, [formData.startDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.goal || !formData.mainProductId || !formData.startDate || !formData.endDate) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }
    
    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    
    if (startDate >= endDate) {
      setError('La date de fin doit être postérieure à la date de début');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      await onSubmit({
        ...formData,
        productId: formData.mainProductId,
        startDate: Timestamp.fromDate(startDate),
        endDate: Timestamp.fromDate(endDate),
        metadata: {
          additionalProductIds: formData.productIds.filter(id => id !== formData.mainProductId)
        }
      });
    } catch (err) {
      console.error('Error creating sprint:', err);
      setError('Une erreur est survenue lors de la création du sprint');
    } finally {
      setLoading(false);
    }
  };

  // Filter products based on search query
  const filteredProducts = products.filter(product => {
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    return (
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.category?.toLowerCase().includes(query)
    );
  });

  // Toggle product selection
  const toggleProductSelection = (productId: string) => {
    // Update productIds list
    setFormData(prev => {
      const newProductIds = prev.productIds.includes(productId) 
        ? prev.productIds.filter(id => id !== productId)
        : [...prev.productIds, productId];
      
      // If we're removing the main product, clear the mainProductId
      const newMainProductId = prev.mainProductId === productId && !newProductIds.includes(productId) 
        ? ''
        : prev.mainProductId;
      
      // If no main product is selected but we have product IDs, set the first one as main
      const finalMainProductId = !newMainProductId && newProductIds.length > 0
        ? newProductIds[0]
        : newMainProductId;
        
      return {
        ...prev,
        productIds: newProductIds,
        mainProductId: finalMainProductId
      };
    });
  };

  // Set a product as the main product
  const setMainProduct = (productId: string) => {
    // Ensure this product is also in the productIds list
    if (!formData.productIds.includes(productId)) {
      setFormData(prev => ({
        ...prev,
        productIds: [...prev.productIds, productId],
        mainProductId: productId
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        mainProductId: productId
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Target className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Créer un nouveau sprint</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-lg text-sm text-red-800 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Nom du sprint (désactivé car généré automatiquement) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nom du sprint
            </label>
            <input
              type="text"
              value={formData.name}
              disabled
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Le nom du sprint est généré automatiquement en fonction de la date de début
            </p>
          </div>

          {/* Produits */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                Produits ({formData.productIds.length} sélectionné{formData.productIds.length !== 1 ? 's' : ''})
              </div>
            </label>
            
            {/* Search */}
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un produit..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Product list */}
            <div className="border border-gray-300 dark:border-gray-600 rounded-lg max-h-48 overflow-y-auto">
              {filteredProducts.length > 0 ? (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredProducts.map(product => (
                    <div 
                      key={product.id} 
                      className={`p-3 hover:bg-gray-50 dark:hover:bg-gray-700/30 ${
                        formData.productIds.includes(product.id) ? 'bg-purple-50 dark:bg-purple-900/20' : ''
                      }`}
                    >
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id={`product-${product.id}`}
                          checked={formData.productIds.includes(product.id)}
                          onChange={() => toggleProductSelection(product.id)}
                          className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500 dark:border-gray-600 dark:bg-gray-700"
                        />
                        <label
                          htmlFor={`product-${product.id}`}
                          className="ml-3 flex-1 cursor-pointer text-sm"
                        >
                          <div className="font-medium text-gray-900 dark:text-white">{product.name}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{product.category || 'Sans catégorie'}</div>
                        </label>
                        
                        {/* Main product selection */}
                        {formData.productIds.includes(product.id) && (
                          <div className="ml-2">
                            <input
                              type="radio"
                              id={`main-product-${product.id}`}
                              name="mainProductId"
                              checked={formData.mainProductId === product.id}
                              onChange={() => setMainProduct(product.id)}
                              className="h-4 w-4 border-gray-300 text-purple-600 focus:ring-purple-500 dark:border-gray-600 dark:bg-gray-700"
                            />
                            <label 
                              htmlFor={`main-product-${product.id}`}
                              className="ml-1 text-xs text-gray-500 dark:text-gray-400"
                            >
                              Principal
                            </label>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                  Aucun produit ne correspond à votre recherche
                </div>
              )}
            </div>
            
            {formData.productIds.length > 0 && !formData.mainProductId && (
              <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                Veuillez sélectionner un produit principal pour ce sprint
              </p>
            )}
            
            {formData.productIds.length === 0 && (
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Sélectionnez au moins un produit pour ce sprint
              </p>
            )}
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                  Date de début
                </div>
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                  Date de fin
                </div>
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
          </div>

          {/* Objectif du sprint */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                Objectif du sprint
              </div>
            </label>
            <textarea
              value={formData.goal}
              onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
              placeholder="Décrivez l'objectif principal de ce sprint..."
              required
            />
          </div>

          {/* Boutons d'action */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading || formData.productIds.length === 0 || !formData.mainProductId}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Création...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Créer le sprint</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateSprintModal;
