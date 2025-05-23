import React, { useState } from 'react';
import { X, Save, ArrowRight, ArrowLeft } from 'lucide-react';
import { productService } from '../../services/productService';
import type { Product } from '../../types/product';

interface EditDependenciesModalProps {
  product: Product;
  allProducts: Product[];
  onClose: () => void;
  onSuccess: () => void;
}

const EditDependenciesModal: React.FC<EditDependenciesModalProps> = ({ product, allProducts, onClose, onSuccess }) => {
  const [dependencies_in, setDependenciesIn] = useState<string[]>(
    product.metadata?.dependencies_in || []
  );
  
  const [dependencies_out, setDependenciesOut] = useState<string[]>(
    product.metadata?.dependencies_out || []
  );
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filtrer les produits qui ne sont pas le produit actuel
  const otherProducts = allProducts
    .filter(p => p.id !== product.id)
    .filter(p => {
      if (!searchQuery) return true;
      
      const query = searchQuery.toLowerCase();
      return p.name.toLowerCase().includes(query) || 
             p.description.toLowerCase().includes(query) ||
             p.category?.toLowerCase().includes(query);
    });
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      console.log("Starting handleSubmit in EditDependenciesModal");
      console.log("dependencies_in:", dependencies_in);
      console.log("dependencies_out:", dependencies_out);
      
      // Créer un objet metadata sans valeurs undefined pour le log d'activité
      const logMetadata = {
        productId: product.id,
        productName: product.name,
        dependencies_in_count: dependencies_in.length,
        dependencies_out_count: dependencies_out.length
      };
      
      // Mettre à jour les métadonnées du produit
      await productService.updateProduct(product.id, {
        metadata: {
          ...product.metadata,
          dependencies_in,
          dependencies_out
        }
      });
      
      // Mettre à jour les dépendances des autres produits
      const updatePromises = [];
      
      // Pour chaque produit dont celui-ci dépend (dependencies_in), 
      // mettre à jour ses dependencies_out
      for (const depId of dependencies_in) {
        const depProduct = allProducts.find(p => p.id === depId);
        if (depProduct) {
          const currentDepsOut = depProduct.metadata?.dependencies_out || [];
          
          // S'assurer que le produit actuel est dans dependencies_out
          if (!currentDepsOut.includes(product.id)) {
            updatePromises.push(
              productService.updateProduct(depId, {
                metadata: {
                  ...depProduct.metadata,
                  dependencies_out: [...currentDepsOut, product.id]
                }
              })
            );
          }
        }
      }
      
      // Pour chaque produit qui dépend de celui-ci (dependencies_out),
      // mettre à jour ses dependencies_in
      for (const depId of dependencies_out) {
        const depProduct = allProducts.find(p => p.id === depId);
        if (depProduct) {
          const currentDepsIn = depProduct.metadata?.dependencies_in || [];
          
          // S'assurer que le produit actuel est dans dependencies_in
          if (!currentDepsIn.includes(product.id)) {
            updatePromises.push(
              productService.updateProduct(depId, {
                metadata: {
                  ...depProduct.metadata,
                  dependencies_in: [...currentDepsIn, product.id]
                }
              })
            );
          }
        }
      }
      
      console.log("Update promises:", updatePromises.length);
      
      // Attendre que toutes les mises à jour soient terminées
      await Promise.all(updatePromises);
      
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Erreur lors de la mise à jour des dépendances:', err);
      setError('Une erreur est survenue lors de la mise à jour des dépendances.');
    } finally {
      setLoading(false);
    }
  };
  
  const toggleDependencyIn = (productId: string) => {
    setDependenciesIn(prev => 
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };
  
  const toggleDependencyOut = (productId: string) => {
    setDependenciesOut(prev => 
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Gestion des dépendances : {product.name}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-6 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-800 dark:text-red-300">
              {error}
            </div>
          )}
          
          {/* Recherche */}
          <div className="mb-6">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un produit..."
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          
          {/* Graphique explicatif */}
          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
            <h3 className="text-lg font-medium text-blue-800 dark:text-blue-300 mb-2">
              Comment fonctionnent les dépendances
            </h3>
            <div className="flex flex-col md:flex-row justify-around items-center gap-6 mt-4">
              <div className="text-center">
                <div className="p-3 bg-blue-100 dark:bg-blue-800 rounded-lg inline-block mb-2">
                  <ArrowLeft className="w-6 h-6 text-blue-600 dark:text-blue-300" />
                </div>
                <p className="text-blue-800 dark:text-blue-300 text-sm">
                  <strong>Dépend de</strong><br />
                  (Ce produit a besoin de ces produits)
                </p>
              </div>
              
              <div className="text-center font-bold text-blue-800 dark:text-blue-300 text-lg">
                {product.name}
              </div>
              
              <div className="text-center">
                <div className="p-3 bg-purple-100 dark:bg-purple-800 rounded-lg inline-block mb-2">
                  <ArrowRight className="w-6 h-6 text-purple-600 dark:text-purple-300" />
                </div>
                <p className="text-purple-800 dark:text-purple-300 text-sm">
                  <strong>Utilisé par</strong><br />
                  (Ces produits ont besoin de ce produit)
                </p>
              </div>
            </div>
          </div>
          
          {/* Liste des produits */}
          <div className="space-y-4 mb-6">
            {otherProducts.map(otherProduct => (
              <div 
                key={otherProduct.id}
                className="p-4 cursor-pointer transition-all rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30"
              >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{otherProduct.name}</h4>
                    
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggleDependencyIn(otherProduct.id)}
                      className={`px-3 py-2 rounded-lg flex items-center gap-2 ${
                        dependencies_in.includes(otherProduct.id)
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Dépend de</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => toggleDependencyOut(otherProduct.id)}
                      className={`px-3 py-2 rounded-lg flex items-center gap-2 ${
                        dependencies_out.includes(otherProduct.id)
                          ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <span>Utilisé par</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            
            {otherProducts.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500 dark:text-gray-400">
                  {searchQuery 
                    ? "Aucun produit ne correspond à votre recherche" 
                    : "Aucun autre produit n'est disponible"}
                </p>
              </div>
            )}
          </div>
          
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                  <span>Enregistrement...</span>
                </span>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Enregistrer</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditDependenciesModal;