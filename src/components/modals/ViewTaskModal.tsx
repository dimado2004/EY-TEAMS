import React from 'react';
import { X, Clock, User, Flag, Target, Star, Package } from 'lucide-react';
import type { Task } from '../../types/task';
import type { TeamMember } from '../../types/team';
import type { Product } from '../../types/product';

interface ViewTaskModalProps {
  task: Task;
  assignee: TeamMember | undefined;
  product: Product | undefined;
  onClose: () => void;
}

const ViewTaskModal: React.FC<ViewTaskModalProps> = ({ task, assignee, product, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Détails de la tâche</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{task.title}</h3>
              <p className="text-gray-600 mt-2">{task.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-gray-400" />
                <div>
                  <div className="text-sm text-gray-500">Produit</div>
                  <div className="font-medium">
                    {product ? product.name : 'Non assigné'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-gray-400" />
                <div>
                  <div className="text-sm text-gray-500">Assigné à</div>
                  <div className="font-medium">
                    {assignee ? (
                      <div className="flex items-center gap-2">
                        <img
                          src={assignee.avatar}
                          alt={assignee.name}
                          className="w-6 h-6 rounded-full"
                        />
                        <span>{assignee.name}</span>
                      </div>
                    ) : (
                      'Non assigné'
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Flag className="w-5 h-5 text-gray-400" />
                <div>
                  <div className="text-sm text-gray-500">Priorité</div>
                  <div className="font-medium capitalize">{task.priority}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Target className="w-5 h-5 text-gray-400" />
                <div>
                  <div className="text-sm text-gray-500">Statut</div>
                  <div className="font-medium capitalize">{task.status}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-gray-400" />
                <div>
                  <div className="text-sm text-gray-500">Date de début</div>
                  <div className="font-medium">
                    {task.startDate.toDate().toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-gray-400" />
                <div>
                  <div className="text-sm text-gray-500">Date d'échéance</div>
                  <div className="font-medium">
                    {task.dueDate.toDate().toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <h4 className="font-medium text-gray-900">Récompense</h4>
              </div>
              <div className="bg-yellow-50 text-yellow-800 px-4 py-3 rounded-lg">
                {task.xpReward} points XP à la complétion
              </div>
            </div>

            {task.dependencies.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Dépendances</h4>
                <div className="space-y-2">
                  {task.dependencies.map((dep, index) => (
                    <div key={index} className="bg-gray-50 px-4 py-2 rounded-lg">
                      {dep}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewTaskModal;