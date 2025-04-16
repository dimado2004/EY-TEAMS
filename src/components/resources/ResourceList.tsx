import React from 'react';
import { Server, User, Edit2, Trash2, UserPlus, Eye, Monitor, Package, Database, Key, Cloud, Grid3X3 } from 'lucide-react';
import type { Resource } from '../../types/resource';
import type { TeamMember } from '../../types/team';
import { RESOURCE_STATUS_COLORS, RESOURCE_STATUS_LABELS, RESOURCE_TYPE_LABELS } from '../../types/resource';

interface ResourceListProps {
  resources: Resource[];
  teamMembers: TeamMember[];
  isAdmin: boolean;
  onViewResource: (resource: Resource) => void;
  onEditResource: (resource: Resource) => void;
  onDeleteResource: (id: string) => void;
  onAssignResource: (resource: Resource) => void;
  selectedResourceId?: string;
}

const ResourceList: React.FC<ResourceListProps> = ({
  resources,
  teamMembers,
  isAdmin,
  onViewResource,
  onEditResource,
  onDeleteResource,
  onAssignResource,
  selectedResourceId
}) => {
  const getResourceIcon = (type: Resource['type']) => {
    switch (type) {
      case 'hardware': return <Monitor className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
      case 'software': return <Package className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
      case 'service': return <Grid3X3 className="w-5 h-5 text-teal-600 dark:text-teal-400" />;
      case 'license': return <Key className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
      case 'virtual-machine': return <Database className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />;
      case 'cloud': return <Cloud className="w-5 h-5 text-sky-600 dark:text-sky-400" />;
      default: return <Server className="w-5 h-5 text-gray-600 dark:text-gray-400" />;
    }
  };

  if (resources.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="flex flex-col items-center justify-center py-12">
          <Server className="w-12 h-12 text-gray-400 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
            Aucune ressource trouvée
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Aucune ressource ne correspond à vos critères de recherche
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white">
            Ressources
          </h2>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {resources.length} ressource{resources.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="space-y-3">
          {resources.map((resource) => {
            const assignedTo = teamMembers.find(m => m.id === resource.assignedTo);
            
            return (
              <div 
                key={resource.id}
                className={`border dark:border-gray-700 rounded-lg p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-all ${
                  selectedResourceId === resource.id
                    ? 'border-blue-500 dark:border-blue-400 ring-1 ring-blue-500 dark:ring-blue-400 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200'
                }`}
                onClick={() => onViewResource(resource)}
              >
                <div className="flex items-start">
                  <div className="mr-3 mt-0.5">{getResourceIcon(resource.type)}</div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap justify-between items-start gap-2">
                      <div>
                        <h3 className="text-base font-medium text-gray-900 dark:text-white">
                          {resource.name}
                        </h3>
                        
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {RESOURCE_TYPE_LABELS[resource.type]}
                          </span>
                          
                          <span className={`px-2 py-0.5 rounded-full text-xs ${
                            RESOURCE_STATUS_COLORS[resource.status].bg
                          } ${RESOURCE_STATUS_COLORS[resource.status].text}`}>
                            {RESOURCE_STATUS_LABELS[resource.status]}
                          </span>
                          
                          {assignedTo && (
                            <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                              <User className="w-3 h-3" />
                              <span>{assignedTo.name}</span>
                            </div>
                          )}
                          
                          {/* Date d'expiration si pertinent */}
                          {resource.attributes?.expiryDate && (
                            <span className="text-xs text-gray-600 dark:text-gray-400">
                              Exp: {new Date(resource.attributes.expiryDate.seconds * 1000).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        
                        {resource.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-1">
                            {resource.description}
                          </p>
                        )}
                        
                        {/* Tags */}
                        {resource.tags && resource.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {resource.tags.slice(0, 3).map(tag => (
                              <span
                                key={tag}
                                className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs"
                              >
                                {tag}
                              </span>
                            ))}
                            {resource.tags.length > 3 && (
                              <span className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs">
                                +{resource.tags.length - 3}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewResource(resource);
                          }}
                          className="p-1 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 rounded"
                          title="Voir"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        
                        {isAdmin && (
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditResource(resource);
                              }}
                              className="p-1 text-gray-400 hover:text-green-600 dark:text-gray-500 dark:hover:text-green-400 rounded"
                              title="Modifier"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onAssignResource(resource);
                              }}
                              className="p-1 text-gray-400 hover:text-purple-600 dark:text-gray-500 dark:hover:text-purple-400 rounded"
                              title="Assigner"
                            >
                              <UserPlus className="w-4 h-4" />
                            </button>
                            
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteResource(resource.id);
                              }}
                              className="p-1 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 rounded"
                              title="Supprimer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ResourceList;