import React, { useState } from 'react';
import { Filter, Search, X, ChevronDown, ChevronUp } from 'lucide-react';
import type { ResourceType, ResourceStatus } from '../../types/resource';
import type { TeamMember } from '../../types/team';
import { RESOURCE_TYPE_LABELS, RESOURCE_STATUS_LABELS } from '../../types/resource';

interface ResourceFiltersProps {
  filters: {
    type: 'all' | ResourceType;
    status: 'all' | ResourceStatus;
    assignedTo: string;
    search: string;
    tags: string[];
  };
  onFiltersChange: (filters: any) => void;
  teamMembers: TeamMember[];
  availableTags: string[];
  onReset: () => void;
}

const ResourceFilters: React.FC<ResourceFiltersProps> = ({
  filters,
  onFiltersChange,
  teamMembers,
  availableTags,
  onReset
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [tag, setTag] = useState('');
  
  const handleAddTag = () => {
    if (!tag.trim() || filters.tags.includes(tag.trim())) return;
    
    onFiltersChange({
      ...filters,
      tags: [...filters.tags, tag.trim()]
    });
    setTag('');
  };
  
  const handleRemoveTag = (tagToRemove: string) => {
    onFiltersChange({
      ...filters,
      tags: filters.tags.filter(t => t !== tagToRemove)
    });
  };
  
  const handleTagSelect = (selectedTag: string) => {
    if (filters.tags.includes(selectedTag)) {
      handleRemoveTag(selectedTag);
    } else {
      onFiltersChange({
        ...filters,
        tags: [...filters.tags, selectedTag]
      });
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        {/* Recherche */}
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              placeholder="Rechercher une ressource..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>
        
        {/* Filtres de base */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <select
            value={filters.type}
            onChange={(e) => onFiltersChange({ ...filters, type: e.target.value })}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">Tous les types</option>
            {Object.entries(RESOURCE_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          
          <select
            value={filters.status}
            onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">Tous les statuts</option>
            {Object.entries(RESOURCE_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 flex items-center gap-1"
          >
            <Filter className="w-4 h-4" />
            <span>Filtres</span>
            {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>
      
      {/* Filtres avancés */}
      {showAdvanced && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Assignation */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Assigné à
              </label>
              <select
                value={filters.assignedTo}
                onChange={(e) => onFiltersChange({ ...filters, assignedTo: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">Tous</option>
                <option value="unassigned">Non assigné</option>
                {teamMembers.map(member => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </select>
            </div>
            
            {/* Tags (suggestions et entrée personnalisée) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tags
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                  placeholder="Ajouter un tag..."
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
                <button
                  onClick={handleAddTag}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  disabled={!tag.trim()}
                >
                  Ajouter
                </button>
              </div>
              
              {/* Tags suggestions */}
              <div className="flex flex-wrap gap-2 mt-3">
                {availableTags.map(availableTag => (
                  <button
                    key={availableTag}
                    onClick={() => handleTagSelect(availableTag)}
                    className={`px-2 py-1 text-xs rounded-full ${
                      filters.tags.includes(availableTag)
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {availableTag}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          {/* Tags sélectionnés */}
          {filters.tags.length > 0 && (
            <div>
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tags sélectionnés</div>
              <div className="flex flex-wrap gap-2">
                {filters.tags.map(selectedTag => (
                  <div key={selectedTag} className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-xs">
                    {selectedTag}
                    <button 
                      onClick={() => handleRemoveTag(selectedTag)}
                      className="text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-200"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Bouton de réinitialisation */}
          <div className="flex justify-end">
            <button
              onClick={onReset}
              className="flex items-center gap-1 px-3 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
              Réinitialiser les filtres
            </button>
          </div>
        </div>
      )}
      
      {/* Indicateurs de filtres actifs */}
      {(filters.type !== 'all' || filters.status !== 'all' || filters.assignedTo !== 'all' || 
        filters.tags.length > 0 || filters.search) && !showAdvanced && (
        <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          {filters.type !== 'all' && (
            <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-xs">
              Type: {RESOURCE_TYPE_LABELS[filters.type as ResourceType]}
              <button 
                onClick={() => onFiltersChange({ ...filters, type: 'all' })}
                className="text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-200 ml-1"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          
          {filters.status !== 'all' && (
            <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-xs">
              Statut: {RESOURCE_STATUS_LABELS[filters.status as ResourceStatus]}
              <button 
                onClick={() => onFiltersChange({ ...filters, status: 'all' })}
                className="text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-200 ml-1"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          
          {filters.assignedTo !== 'all' && (
            <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-xs">
              Assigné: {filters.assignedTo === 'unassigned' ? 'Non assigné' : teamMembers.find(m => m.id === filters.assignedTo)?.name || filters.assignedTo}
              <button 
                onClick={() => onFiltersChange({ ...filters, assignedTo: 'all' })}
                className="text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-200 ml-1"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          
          {filters.search && (
            <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-xs">
              Recherche: {filters.search}
              <button 
                onClick={() => onFiltersChange({ ...filters, search: '' })}
                className="text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-200 ml-1"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          
          {filters.tags.map(tag => (
            <div key={tag} className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-xs">
              Tag: {tag}
              <button 
                onClick={() => handleRemoveTag(tag)}
                className="text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-200 ml-1"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          
          <button
            onClick={onReset}
            className="text-xs text-blue-700 dark:text-blue-300 hover:underline ml-auto"
          >
            Effacer tous les filtres
          </button>
        </div>
      )}
    </div>
  );
};

export default ResourceFilters;