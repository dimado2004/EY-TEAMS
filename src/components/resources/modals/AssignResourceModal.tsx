import React, { useState } from 'react';
import { X, User, CheckCircle, UserPlus } from 'lucide-react';
import type { Resource } from '../../../types/resource';
import type { TeamMember } from '../../../types/team';

interface AssignResourceModalProps {
  resource: Resource;
  onClose: () => void;
  onSubmit: (userId: string) => Promise<void>;
  teamMembers: TeamMember[];
  currentAssigneeId?: string;
}

const AssignResourceModal: React.FC<AssignResourceModalProps> = ({
  resource,
  onClose,
  onSubmit,
  teamMembers,
  currentAssigneeId
}) => {
  const [selectedUserId, setSelectedUserId] = useState(currentAssigneeId || '');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const currentAssignee = teamMembers.find(member => member.id === currentAssigneeId);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await onSubmit(selectedUserId);
      onClose();
    } catch (error) {
      console.error('Error assigning resource:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // Filtrer les membres en fonction de la recherche
  const filteredMembers = teamMembers.filter(member => {
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    return (
      member.name.toLowerCase().includes(query) || 
      member.role.toLowerCase().includes(query) ||
      member.email.toLowerCase().includes(query)
    );
  });

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-lg">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <UserPlus className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {currentAssigneeId ? "Réassigner la ressource" : "Assigner la ressource"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">
              Ressource: {resource.name}
            </h3>
            
            {currentAssignee && (
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg mt-2">
                <div className="flex items-start gap-3">
                  <User className="w-5 h-5 text-blue-500 dark:text-blue-400 mt-0.5" />
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      Actuellement assignée à
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      {currentAssignee.name} ({currentAssignee.role})
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Option de retirer l'assignation */}
            {currentAssigneeId && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <label className="flex items-center">
                  <input
                    type="radio"
                    checked={selectedUserId === ''}
                    onChange={() => setSelectedUserId('')}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 dark:bg-gray-700"
                  />
                  <span className="ml-3 font-medium text-gray-700 dark:text-gray-300">
                    Retirer l'assignation
                  </span>
                </label>
              </div>
            )}
            
            {/* Recherche de membres */}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un membre..."
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white pr-10"
              />
              {searchQuery && (
                <button 
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
                  onClick={() => setSearchQuery('')}
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            
            {/* Liste des membres */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg max-h-96 overflow-y-auto">
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member) => (
                  <label
                    key={member.id}
                    className={`flex items-center p-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/30 border-b last:border-b-0 border-gray-200 dark:border-gray-700 ${
                      selectedUserId === member.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="assignee"
                      value={member.id}
                      checked={selectedUserId === member.id}
                      onChange={() => setSelectedUserId(member.id)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 dark:bg-gray-700"
                    />
                    <div className="ml-3 flex items-center gap-3">
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-8 h-8 rounded-full"
                      />
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {member.name}
                          {currentAssigneeId === member.id && (
                            <span className="ml-2 text-xs text-blue-600 dark:text-blue-400">
                              (Actuel)
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {member.role} • {member.email}
                        </div>
                      </div>
                    </div>
                  </label>
                ))
              ) : (
                <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                  Aucun membre trouvé
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
                disabled={loading}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                disabled={loading || (selectedUserId === currentAssigneeId && currentAssigneeId !== '')}
              >
                {loading ? (
                  <>
                    <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    <span>Assignation...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>{selectedUserId === '' ? 'Retirer l\'assignation' : 'Assigner'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AssignResourceModal;