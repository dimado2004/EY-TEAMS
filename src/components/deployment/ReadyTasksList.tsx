import React from 'react';
import { Package, CheckCircle, ChevronRight } from 'lucide-react';
import type { Task } from '../../types/task';
import type { Product } from '../../types/product';

interface ReadyTasksListProps {
  tasks: Task[];
  products: Product[];
  canCreateDeployments: boolean;
  onCreateDeployment: () => void;
}

const ReadyTasksList: React.FC<ReadyTasksListProps> = ({
  tasks,
  products,
  canCreateDeployments,
  onCreateDeployment
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
      <div className="p-4 md:p-6">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500 dark:text-green-400" />
            <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
              Tâches prêtes pour le déploiement
            </h2>
          </div>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {tasks.length} tâche{tasks.length !== 1 ? 's' : ''}
          </span>
        </div>
        
        {tasks.length === 0 ? (
          <div className="py-12 text-center">
            <div className="flex justify-center">
              <CheckCircle className="w-12 h-12 text-gray-300 dark:text-gray-600" />
            </div>
            <h3 className="mt-4 text-gray-900 dark:text-white font-medium">Aucune tâche prête</h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400 max-w-md mx-auto">
              Les tâches avec le statut "Approuvé" apparaîtront ici une fois qu'elles seront prêtes pour le déploiement.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tasks.map(task => {
                const product = products.find(p => p.id === task.productId);
                return (
                  <div 
                    key={task.id} 
                    className="border border-gray-100 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all"
                  >
                    <div className="flex flex-col h-full">
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white text-base mb-2">{task.title}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">{task.description}</p>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-3 mt-auto">
                        <div className="flex items-center gap-1">
                          <Package className="w-3 h-3 text-gray-500 dark:text-gray-400" />
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {product?.name || 'Produit inconnu'}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(task.dueDate.seconds * 1000).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex justify-end mt-3">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          task.priority === 'high' ? 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300' :
                          task.priority === 'medium' ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300' :
                          'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300'
                        }`}>
                          {task.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {canCreateDeployments && (
              <div className="mt-6 flex justify-center">
                <button
                  onClick={onCreateDeployment}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-600 dark:bg-teal-700 text-white rounded-lg hover:bg-teal-700 dark:hover:bg-teal-600 transition-colors"
                >
                  <span>Créer un déploiement</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ReadyTasksList;