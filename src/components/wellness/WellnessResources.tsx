import React, { useState, useEffect } from 'react';
import { BookOpen, ExternalLink, Search, X, BookMarked, Brain, Coffee, Heart, Users, Edit, Trash2 } from 'lucide-react';
import type { WellnessResource } from '../../types/wellness';
import type { UserRole } from '../../types/auth';
import AddResourceButton from './AddResourceButton';
import { useAuth } from '../../contexts/AuthContext';
import { wellnessService } from '../../services/wellnessService';
import { toastService } from '../../services/toastService';

interface WellnessResourcesProps {
  resources: WellnessResource[];
  showViewAll: boolean;
  onViewAll?: () => void;
  onResourceAdded?: (resource: WellnessResource) => void;
  onResourceUpdated?: (resource: WellnessResource) => void;
  onResourceDeleted?: (resourceId: string) => void;
}

const WellnessResources: React.FC<WellnessResourcesProps> = ({ 
  resources, 
  showViewAll,
  onViewAll,
  onResourceAdded,
  onResourceUpdated,
  onResourceDeleted
}) => {
  const { userProfile, hasPermission } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResource, setSelectedResource] = useState<WellnessResource | null>(null);
  const [localResources, setLocalResources] = useState<WellnessResource[]>(resources);
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState<Partial<WellnessResource>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSuperAdmin = hasPermission(userProfile, 'manage_resources');

  // Mettre à jour les ressources locales quand les props changent
  useEffect(() => {
    setLocalResources(resources);
  }, [resources]);

  const categories = [
    { id: 'stress', name: 'Gestion du stress', icon: Brain },
    { id: 'work-life-balance', name: 'Équilibre pro/perso', icon: Coffee },
    { id: 'burnout-prevention', name: 'Prévention burnout', icon: Heart },
    { id: 'mental-health', name: 'Santé mentale', icon: Brain },
    { id: 'physical-health', name: 'Santé physique', icon: Heart },
    { id: 'team-building', name: 'Cohésion d\'équipe', icon: Users }
  ];
  
  const getCategoryIcon = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    if (!category) return BookMarked;
    return category.icon;
  };

  const handleResourceAdded = (newResource: WellnessResource) => {
    setLocalResources(prev => [newResource, ...prev]);
    if (onResourceAdded) {
      onResourceAdded(newResource);
    }
  };

  // Filtrage des ressources
  const filteredResources = localResources.filter(resource => {
    if (selectedCategory && resource.category !== selectedCategory) return false;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        resource.title.toLowerCase().includes(query) ||
        resource.description.toLowerCase().includes(query) ||
        resource.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }
    
    return true;
  });

  const handleUpdateResource = async () => {
    if (!selectedResource || !editFormData) return;

    try {
      setIsSubmitting(true);
      const updatedResource = await wellnessService.updateResource(selectedResource.id, editFormData);
      
      setLocalResources(prev => 
        prev.map(resource => 
          resource.id === updatedResource.id ? updatedResource : resource
        )
      );

      if (onResourceUpdated) {
        onResourceUpdated(updatedResource);
      }

      setIsEditing(false);
      setSelectedResource(updatedResource);
      toastService.success('Ressource mise à jour avec succès');
    } catch (error) {
      console.error('Error updating resource:', error);
      toastService.error('Erreur lors de la mise à jour de la ressource');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteResource = async () => {
    if (!selectedResource || !window.confirm('Êtes-vous sûr de vouloir supprimer cette ressource ?')) return;

    try {
      setIsSubmitting(true);
      await wellnessService.deleteResource(selectedResource.id);
      
      setLocalResources(prev => 
        prev.filter(resource => resource.id !== selectedResource.id)
      );

      if (onResourceDeleted) {
        onResourceDeleted(selectedResource.id);
      }

      setSelectedResource(null);
      toastService.success('Ressource supprimée avec succès');
    } catch (error) {
      console.error('Error deleting resource:', error);
      toastService.error('Erreur lors de la suppression de la ressource');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <span>Ressources de bien-être</span>
          </h3>
          
          <div className="flex items-center gap-4">
            {showViewAll && onViewAll && (
              <button
                onClick={onViewAll}
                className="text-sm text-purple-600 dark:text-purple-400 hover:underline"
              >
                Voir toutes les ressources
              </button>
            )}
            <AddResourceButton onResourceAdded={handleResourceAdded} />
          </div>
        </div>
        
        {/* Recherche et filtres */}
        {!showViewAll && (
          <div className="mb-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher des ressources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            
            <div className="flex flex-wrap gap-2">
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm ${
                    selectedCategory === category.id
                      ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  <category.icon className="w-4 h-4" />
                  <span>{category.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        
        {/* Liste des ressources */}
        {filteredResources.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">Aucune ressource disponible</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((resource) => {
              const CategoryIcon = getCategoryIcon(resource.category);
              
              return (
                <div
                  key={resource.id}
                  className="group border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md dark:hover:shadow-xl dark:hover:shadow-black/10 transition-shadow hover:border-purple-300 dark:hover:border-purple-700"
                  onClick={() => setSelectedResource(resource)}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${
                      resource.category === 'stress' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                      resource.category === 'work-life-balance' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' :
                      resource.category === 'burnout-prevention' ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' :
                      resource.category === 'mental-health' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' :
                      resource.category === 'physical-health' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                      'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400'
                    }`}>
                      <CategoryIcon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 dark:text-white truncate">{resource.title}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mt-1">
                        {resource.description}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mt-3">
                    {resource.tags.slice(0, 3).map(tag => (
                      <span
                        key={tag}
                        className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                    {resource.tags.length > 3 && (
                      <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full">
                        +{resource.tags.length - 3}
                      </span>
                    )}
                  </div>
                  
                  {resource.url && (
                    <div className="mt-3 flex justify-end">
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-sm text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 group-hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span>En savoir plus</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      
      {/* Modal pour afficher le contenu complet d'une ressource */}
      {selectedResource && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedResource(null)}
        >
          <div 
            className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-3xl my-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-4">
                  <div className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center ${
                    selectedResource.category === 'stress' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                    selectedResource.category === 'work-life-balance' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' :
                    selectedResource.category === 'burnout-prevention' ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' :
                    selectedResource.category === 'mental-health' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' :
                    selectedResource.category === 'physical-health' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                    'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400'
                  }`}>
                    {(() => {
                      const Icon = getCategoryIcon(selectedResource.category);
                      return <Icon className="w-6 h-6" />;
                    })()}
                  </div>
                  
                  <div>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editFormData.title || selectedResource.title}
                        onChange={(e) => setEditFormData(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white text-xl font-semibold"
                      />
                    ) : (
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                        {selectedResource.title}
                      </h3>
                    )}
                    
                    {isEditing ? (
                      <textarea
                        value={editFormData.description || selectedResource.description}
                        onChange={(e) => setEditFormData(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full px-3 py-2 mt-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                        rows={3}
                      />
                    ) : (
                      <p className="text-gray-600 dark:text-gray-400 mt-1">
                        {selectedResource.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isSuperAdmin && !isEditing && (
                    <>
                      <button
                        onClick={() => {
                          setEditFormData(selectedResource);
                          setIsEditing(true);
                        }}
                        className="p-2 text-gray-500 hover:text-purple-600 dark:hover:text-purple-400"
                        title="Modifier"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={handleDeleteResource}
                        className="p-2 text-gray-500 hover:text-red-600 dark:hover:text-red-400"
                        title="Supprimer"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => {
                      if (isEditing) {
                        handleUpdateResource();
                      } else {
                        setSelectedResource(null);
                      }
                    }}
                    className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  >
                    {isEditing ? (
                      isSubmitting ? 'Enregistrement...' : 'Enregistrer'
                    ) : (
                      <X className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 max-h-[calc(100vh-8rem)] overflow-y-auto">
              {isEditing ? (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Contenu
                    </label>
                    <textarea
                      value={editFormData.content || selectedResource.content || ''}
                      onChange={(e) => setEditFormData(prev => ({ ...prev, content: e.target.value }))}
                      rows={10}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      URL
                    </label>
                    <input
                      type="url"
                      value={editFormData.url || selectedResource.url || ''}
                      onChange={(e) => setEditFormData(prev => ({ ...prev, url: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>
              ) : (
                <>
                  {selectedResource.content ? (
                    <div className="prose dark:prose-invert max-w-none">
                      <div dangerouslySetInnerHTML={{ __html: selectedResource.content }} />
                    </div>
                  ) : selectedResource.url ? (
                    <div className="flex flex-col items-center gap-4">
                      <p className="text-gray-600 dark:text-gray-300">
                        Cette ressource est disponible sur un site externe. Cliquez ci-dessous pour la consulter.
                      </p>
                      <a
                        href={selectedResource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Accéder à la ressource</span>
                      </a>
                    </div>
                  ) : (
                    <p className="text-gray-600 dark:text-gray-300 text-center">
                      Aucun contenu disponible pour cette ressource.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WellnessResources;