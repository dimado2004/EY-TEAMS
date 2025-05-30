import React from 'react';
import { X, Tag, Calendar, Package, Clock, DollarSign, ExternalLink } from 'lucide-react';
import type { Product } from '../../types/product';

interface ViewProductModalProps {
  product: Product;
  onClose: () => void;
}

const ViewProductModal: React.FC<ViewProductModalProps> = ({ product, onClose }) => {
  // Add console logs to debug the issue
  console.log('ViewProductModal - Product object:', product);
  console.log('ViewProductModal - startDate type:', typeof product.startDate);
  console.log('ViewProductModal - startDate value:', product.startDate);
  console.log('ViewProductModal - endDate type:', typeof product.endDate);
  console.log('ViewProductModal - endDate value:', product.endDate);
  console.log('ViewProductModal - Has toDate on startDate?', product.startDate && typeof product.startDate.toDate === 'function');
  console.log('ViewProductModal - Has toDate on endDate?', product.endDate && typeof product.endDate.toDate === 'function');

  // Safe date formatting function
  const formatDate = (timestamp: any): string => {
    try {
      if (!timestamp) return 'Not set';
      
      // Check if it's a Firestore timestamp with toDate method
      if (timestamp && typeof timestamp.toDate === 'function') {
        console.log('ViewProductModal - Using toDate() for formatting');
        return timestamp.toDate().toLocaleDateString();
      } 
      // Check if it's a Date object
      else if (timestamp instanceof Date) {
        console.log('ViewProductModal - Using Date instance for formatting');
        return timestamp.toLocaleDateString();
      }
      // Check if it's a number (Unix timestamp)
      else if (typeof timestamp === 'number') {
        console.log('ViewProductModal - Using number timestamp for formatting');
        return new Date(timestamp).toLocaleDateString();
      }
      // Assume it's a string or can be coerced to a string
      else {
        console.log('ViewProductModal - Using fallback string conversion for formatting');
        return new Date(timestamp).toLocaleDateString();
      }
    } catch (error) {
      console.error('ViewProductModal - Error formatting date:', error, timestamp);
      return 'Invalid date';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Détails du produit</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="space-y-6 overflow-y-auto">
            {product.imageUrl && (
              <div className="flex justify-center">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-48 h-48 rounded-lg object-cover"
                />
              </div>
            )}

            <div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{product.name}</h3>
              <p className="text-gray-600 dark:text-gray-300 mt-2">{product.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Budget alloué</div>
                  <div className="font-medium text-gray-900 dark:text-white">{product.metadata?.budget?.allocated?.toLocaleString() || 0}€</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Statut</div>
                  <div className="font-medium text-gray-900 dark:text-white capitalize">{product.status}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Date de début</div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {formatDate(product.startDate)}
                  </div>
                </div>
              </div>

              {product.endDate && (
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Date de fin</div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {formatDate(product.endDate)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {product.category && (
              <div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Catégorie</div>
                <div className="inline-block px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-full">
                  {product.category}
                </div>
              </div>
            )}

            {/* Informations supplémentaires */}
            {product.metadata && (
              <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-4">
                {product.metadata.client && (
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Client</div>
                    <div className="font-medium text-gray-900 dark:text-white">{product.metadata.client}</div>
                  </div>
                )}

                {product.metadata.technologies && product.metadata.technologies.length > 0 && (
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Technologies</div>
                    <div className="flex flex-wrap gap-2">
                      {product.metadata.technologies.map((tech, index) => (
                        <span key={index} className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {product.metadata.deliverables && product.metadata.deliverables.length > 0 && (
                  <div>
                    <div className="text-sm text-gray-500 mb-2">Livrables</div>
                    <div className="flex flex-wrap gap-2">
                      {product.metadata.deliverables.map((tech, index) => (
                        <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {product.metadata.teamSize && (
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Taille de l'équipe</div>
                    <div className="font-medium text-gray-900 dark:text-white">{product.metadata.teamSize} membres</div>
                  </div>
                )}

                {product.metadata.tags && product.metadata.tags.length > 0 && (
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Tags</div>
                    <div className="flex flex-wrap gap-2">
                      {product.metadata.tags.map((tag, index) => (
                        <span key={index} className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-full text-sm">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* URLs des environnements */}
                {product.metadata.environments && (
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Environnements</div>
                    <div className="space-y-2">
                      {product.metadata.environments.dev && (
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Développement</div>
                          <a 
                            href={product.metadata.environments.dev}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1"
                          >
                            {product.metadata.environments.dev}
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                      )}
                      
                      {product.metadata.environments.staging && (
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Staging</div>
                          <a 
                            href={product.metadata.environments.staging}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1"
                          >
                            {product.metadata.environments.staging}
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                      )}
                      
                      {product.metadata.environments.prod && (
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Production</div>
                          <a 
                            href={product.metadata.environments.prod}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1"
                          >
                            {product.metadata.environments.prod}
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Repository */}
                {product.metadata.repository && (
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Repository</div>
                    <a 
                      href={product.metadata.repository}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1"
                    >
                      {product.metadata.repository}
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                )}
              </div>
            )}

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="w-4 h-4" />
                <span>
                  Dernière mise à jour le {formatDate(product.updatedAt)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewProductModal;