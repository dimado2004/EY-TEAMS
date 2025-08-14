import React, { useState } from 'react';
import { X, Save, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { productService } from '../../services/productService';
import { ENVIRONMENT_LABELS } from '../../types/product';
import type { Product } from '../../types/product';
import { Timestamp } from 'firebase/firestore';

interface EditDeploymentModalProps {
  product: Product;
  onClose: () => void;
  onSuccess: () => void;
}

const EditDeploymentModal: React.FC<EditDeploymentModalProps> = ({ product, onClose, onSuccess }) => {
  // Initialiser l'état avec les déploiements existants ou des valeurs par défaut
  const [deployments, setDeployments] = useState<Record<string, { 
    url: string; 
    version: string; 
    status: 'active' | 'inactive';
    label?: string;
  }>>(() => {
    const initialDeployments: Record<string, any> = {};
    
    // Pour chaque environnement prédéfini, initialiser avec les valeurs existantes ou vides
    Object.keys(ENVIRONMENT_LABELS).forEach(env => {
      const existingDeployment = product.metadata?.deployments?.[env];
      initialDeployments[env] = {
        url: existingDeployment?.url || '',
        version: existingDeployment?.version || '',
        status: existingDeployment?.status || 'inactive'
      };
    });
    
    // Ajouter les environnements personnalisés existants
    if (product.metadata?.deployments) {
      Object.entries(product.metadata.deployments).forEach(([env, deployment]) => {
        if (!Object.keys(ENVIRONMENT_LABELS).includes(env)) {
          initialDeployments[env] = {
            url: deployment?.url || '',
            version: deployment?.version || '',
            status: deployment?.status || 'inactive',
            label: deployment?.label || env
          };
        }
      });
    }
    
    return initialDeployments;
  });

  const [customEnvironments, setCustomEnvironments] = useState<string[]>(() => {
    // Récupérer les environnements personnalisés existants
    if (product.metadata?.deployments) {
      return Object.keys(product.metadata.deployments).filter(env => 
        !Object.keys(ENVIRONMENT_LABELS).includes(env)
      );
    }
    return [];
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Starting handleSubmit in EditDeploymentModal");
    console.log("Current deployments state:", deployments);
    
    try {
      setLoading(true);
      setError(null);

      // Filtrer les environnements qui ont des données de déploiement valides
      const filteredDeployments: Record<string, any> = {};
      
      Object.entries(deployments).forEach(([env, data]) => {
        // Si l'URL ou la version est spécifiée, inclure cet environnement
        if (data.url.trim() || data.version.trim()) {
          filteredDeployments[env] = {
            ...data,
            url: data.url.trim(),
            version: data.version.trim(),
            // Ajouter le timestamp si c'est un nouvel environnement ou mettre à jour s'il existe déjà
            deployedAt: product.metadata?.deployments?.[env]?.deployedAt || Timestamp.now()
          };
        }
      });
      
      console.log("Filtered deployments:", filteredDeployments);

      // Vérifier s'il y a des valeurs undefined
      Object.entries(filteredDeployments).forEach(([env, data]) => {
        console.log(`Checking environment ${env}:`, data);
        Object.entries(data).forEach(([key, value]) => {
          if (value === undefined) {
            console.warn(`Found undefined value for ${env}.${key}`);
          }
        });
      });

      // Créer un objet pour le log d'activité sans valeurs undefined
      const logMetadata = {
        deployments: Object.keys(filteredDeployments),
        count: Object.keys(filteredDeployments).length,
        environments: Object.keys(filteredDeployments).map(env => ENVIRONMENT_LABELS[env] || env)
      };
      
      console.log("Log metadata for activity log:", logMetadata);

      // Mettre à jour les métadonnées du produit
      await productService.updateProduct(product.id, {
        metadata: {
          ...product.metadata,
          deployments: filteredDeployments
        }
      });
      
      console.log("Product updated successfully");

      onSuccess();
      onClose();
    } catch (err) {
      console.error('Erreur lors de la mise à jour des déploiements:', err);
      setError('Une erreur est survenue lors de la mise à jour des déploiements.');
    } finally {
      setLoading(false);
    }
  };

  const handleEnvironmentChange = (env: string, field: string, value: string | boolean) => {
    setDeployments(prev => ({
      ...prev,
      [env]: {
        ...prev[env],
        [field]: value
      }
    }));
  };

  const addCustomEnvironment = () => {
    const newEnvKey = `CUSTOM_${Date.now()}`;
    setCustomEnvironments(prev => [...prev, newEnvKey]);
    setDeployments(prev => ({
      ...prev,
      [newEnvKey]: {
        url: '',
        version: '',
        status: 'inactive',
        label: ''
      }
    }));
  };

  const removeCustomEnvironment = (envKey: string) => {
    setCustomEnvironments(prev => prev.filter(env => env !== envKey));
    setDeployments(prev => {
      const newDeployments = { ...prev };
      delete newDeployments[envKey];
      return newDeployments;
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Gestion des déploiements : {product.name}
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
            <div className="mb-6 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-800 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="space-y-6">
            {/* Environnements prédéfinis */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Environnements prédéfinis
              </h3>
              <div className="space-y-4">
                {Object.entries(ENVIRONMENT_LABELS).map(([env, label]) => (
                  <div key={env} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">
                      {label}
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          URL
                        </label>
                        <input
                          type="text"
                          value={deployments[env]?.url || ''}
                          onChange={(e) => handleEnvironmentChange(env, 'url', e.target.value)}
                          placeholder="https://example.com"
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Version
                        </label>
                        <input
                          type="text"
                          value={deployments[env]?.version || ''}
                          onChange={(e) => handleEnvironmentChange(env, 'version', e.target.value)}
                          placeholder="1.0.0"
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id={`status-${env}`}
                        checked={deployments[env]?.status === 'active'}
                        onChange={(e) => handleEnvironmentChange(env, 'status', e.target.checked ? 'active' : 'inactive')}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700"
                      />
                      <label htmlFor={`status-${env}`} className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                        Actif
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Environnements personnalisés */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  Environnements personnalisés
                </h3>
                <button
                  type="button"
                  onClick={addCustomEnvironment}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter un environnement
                </button>
              </div>
              
              <div className="space-y-4">
                {customEnvironments.map((envKey) => (
                  <div key={envKey} className="p-4 border border-indigo-200 dark:border-indigo-800 rounded-lg bg-indigo-50/30 dark:bg-indigo-900/20">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-md font-medium text-gray-900 dark:text-white">
                        Environnement personnalisé
                      </h4>
                      <button
                        type="button"
                        onClick={() => removeCustomEnvironment(envKey)}
                        className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 rounded"
                        title="Supprimer cet environnement"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Nom de l'environnement
                        </label>
                        <input
                          type="text"
                          value={deployments[envKey]?.label || ''}
                          onChange={(e) => handleEnvironmentChange(envKey, 'label', e.target.value)}
                          placeholder="ex: Test, Demo, Staging..."
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          URL
                        </label>
                        <input
                          type="text"
                          value={deployments[envKey]?.url || ''}
                          onChange={(e) => handleEnvironmentChange(envKey, 'url', e.target.value)}
                          placeholder="https://example.com"
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Version
                        </label>
                        <input
                          type="text"
                          value={deployments[envKey]?.version || ''}
                          onChange={(e) => handleEnvironmentChange(envKey, 'version', e.target.value)}
                          placeholder="1.0.0"
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id={`status-${envKey}`}
                        checked={deployments[envKey]?.status === 'active'}
                        onChange={(e) => handleEnvironmentChange(envKey, 'status', e.target.checked ? 'active' : 'inactive')}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700"
                      />
                      <label htmlFor={`status-${envKey}`} className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                        Actif
                      </label>
                    </div>
                  </div>
                ))}
                
                {customEnvironments.length === 0 && (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <p>Aucun environnement personnalisé ajouté</p>
                    <p className="text-sm">Cliquez sur "Ajouter un environnement" pour en créer un nouveau</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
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

export default EditDeploymentModal;