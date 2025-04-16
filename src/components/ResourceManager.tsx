import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { resourceService } from '../services/resourceService';
import { teamService } from '../services/teamService';
import type { Resource, ResourceType, ResourceStatus } from '../types/resource';
import type { TeamMember } from '../types/team';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import ResourceHeader from './resources/ResourceHeader';
import ResourceFilters from './resources/ResourceFilters';
import ResourceList from './resources/ResourceList';
import ResourceDetails from './resources/ResourceDetails';
import AssignResourceModal from './resources/modals/AssignResourceModal';
import CreateResourceModal from './resources/modals/CreateResourceModal';
import EditResourceModal from './resources/modals/EditResourceModal';
import QuickCreateButtons from './resources/QuickCreateButtons';

const ResourceManager: React.FC = () => {
  const { userProfile } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  // États modaux
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editResource, setEditResource] = useState<Resource | null>(null);
  const [assignResource, setAssignResource] = useState<Resource | null>(null);
  
  // États de filtrage
  const [filters, setFilters] = useState({
    type: 'all' as 'all' | ResourceType,
    status: 'all' as 'all' | ResourceStatus,
    assignedTo: 'all',
    search: '',
    tags: [] as string[]
  });

  // Permissions et capacités
  const canManageResources = 
    userProfile?.role === 'admin' || 
    userProfile?.role === 'superadmin' || 
    userProfile?.permissions?.includes('manage_resources');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [resourcesData, membersData] = await Promise.all([
        resourceService.getAllResources(),
        teamService.getAllMembers()
      ]);
      
      setResources(resourcesData);
      setTeamMembers(membersData);
      setError(null);
    } catch (err) {
      console.error('Error loading resources data:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateResource = async (data: Omit<Resource, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!userProfile) return;
    
    try {
      setLoading(true);
      await resourceService.createResource(data, userProfile.uid);
      await loadData();
      setShowCreateModal(false);
    } catch (err) {
      console.error('Error creating resource:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateResource = async (id: string, data: Partial<Resource>) => {
    if (!userProfile) return;
    
    try {
      setLoading(true);
      await resourceService.updateResource(id, data, userProfile.uid);
      await loadData();
      setEditResource(null);
    } catch (err) {
      console.error('Error updating resource:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteResource = async (id: string) => {
    if (!userProfile) return;
    
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette ressource ?')) {
      return;
    }
    
    try {
      setLoading(true);
      await resourceService.deleteResource(id, userProfile.uid);
      await loadData();
      if (selectedResource?.id === id) {
        setSelectedResource(null);
      }
    } catch (err) {
      console.error('Error deleting resource:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignResource = async (resourceId: string, userId: string) => {
    if (!userProfile) return;
    
    try {
      setLoading(true);
      await resourceService.updateResource(
        resourceId, 
        { assignedTo: userId, status: userId ? 'assigned' : 'available' },
        userProfile.uid
      );
      await loadData();
      setAssignResource(null);
    } catch (err) {
      console.error('Error assigning resource:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  // Filtrage des ressources
  const filteredResources = resources.filter(resource => {
    // Filtrer par type
    if (filters.type !== 'all' && resource.type !== filters.type) {
      return false;
    }
    
    // Filtrer par statut
    if (filters.status !== 'all' && resource.status !== filters.status) {
      return false;
    }
    
    // Filtrer par assignation
    if (filters.assignedTo !== 'all') {
      if (filters.assignedTo === 'unassigned') {
        if (resource.assignedTo) return false;
      } else if (resource.assignedTo !== filters.assignedTo) {
        return false;
      }
    }
    
    // Filtrer par tags
    if (filters.tags.length > 0) {
      if (!resource.tags || !resource.tags.some(tag => filters.tags.includes(tag))) {
        return false;
      }
    }
    
    // Recherche textuelle
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        resource.name.toLowerCase().includes(searchLower) ||
        resource.description?.toLowerCase().includes(searchLower) ||
        resource.tags?.some(tag => tag.toLowerCase().includes(searchLower)) ||
        resource.attributes?.model?.toLowerCase().includes(searchLower) ||
        resource.attributes?.serialNumber?.toLowerCase().includes(searchLower)
      );
    }
    
    return true;
  });

  // Statistiques
  const stats = {
    total: resources.length,
    available: resources.filter(r => r.status === 'available').length,
    assigned: resources.filter(r => r.status === 'assigned').length,
    maintenance: resources.filter(r => r.status === 'maintenance').length,
    expiringSoon: resources.filter(r => {
      if (!r.attributes?.expiryDate) return false;
      const expiryDate = new Date(r.attributes.expiryDate.seconds * 1000);
      const now = new Date();
      const daysDiff = Math.floor((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return daysDiff <= 30 && daysDiff > 0;
    }).length
  };

  if (loading && !resources.length) {
    return <LoadingState message="Chargement des ressources..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <ResourceHeader 
        stats={stats}
        canCreateResource={canManageResources}
        onCreateResource={() => setShowCreateModal(true)}
      />
      
      {/* Boutons de création rapide */}
      {canManageResources && (
        <QuickCreateButtons onCreateResource={() => setShowCreateModal(true)} />
      )}
      
      {/* Filtres */}
      <ResourceFilters 
        filters={filters}
        onFiltersChange={setFilters}
        teamMembers={teamMembers}
        availableTags={getUniqueTags(resources)}
        onReset={() => setFilters({
          type: 'all',
          status: 'all',
          assignedTo: 'all',
          search: '',
          tags: []
        })}
      />
      
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Liste des ressources */}
        <div className={selectedResource ? 'lg:w-1/2' : 'w-full'}>
          <ResourceList 
            resources={filteredResources}
            teamMembers={teamMembers}
            isAdmin={canManageResources}
            onViewResource={setSelectedResource}
            onEditResource={setEditResource}
            onDeleteResource={handleDeleteResource}
            onAssignResource={setAssignResource}
            selectedResourceId={selectedResource?.id}
          />
        </div>
        
        {/* Détails de la ressource sélectionnée */}
        {selectedResource && (
          <div className="lg:w-1/2">
            <ResourceDetails 
              resource={selectedResource}
              assignedTo={teamMembers.find(m => m.id === selectedResource.assignedTo)}
              isAdmin={canManageResources}
              onClose={() => setSelectedResource(null)}
              onEdit={() => setEditResource(selectedResource)}
              onDelete={() => handleDeleteResource(selectedResource.id)}
              onAssign={() => setAssignResource(selectedResource)}
            />
          </div>
        )}
      </div>
      
      {/* Modals */}
      {showCreateModal && (
        <CreateResourceModal 
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateResource}
          teamMembers={teamMembers}
        />
      )}
      
      {editResource && (
        <EditResourceModal 
          resource={editResource}
          onClose={() => setEditResource(null)}
          onSubmit={(data) => handleUpdateResource(editResource.id, data)}
          teamMembers={teamMembers}
        />
      )}
      
      {assignResource && (
        <AssignResourceModal 
          resource={assignResource}
          onClose={() => setAssignResource(null)}
          onSubmit={(userId) => handleAssignResource(assignResource.id, userId)}
          teamMembers={teamMembers}
          currentAssigneeId={assignResource.assignedTo}
        />
      )}
    </div>
  );
};

// Utilitaire pour obtenir tous les tags uniques
const getUniqueTags = (resources: Resource[]): string[] => {
  const tagsSet = new Set<string>();
  
  resources.forEach(resource => {
    if (resource.tags) {
      resource.tags.forEach(tag => tagsSet.add(tag));
    }
  });
  
  return Array.from(tagsSet).sort();
};

export default ResourceManager;