import React from 'react';
import { Server, Plus, Calendar, Monitor, Database, Key, Package, Grid3X3, Cloud } from 'lucide-react';

interface ResourceHeaderProps {
  stats: {
    total: number;
    available: number;
    assigned: number;
    maintenance: number;
    expiringSoon: number;
  };
  canCreateResource: boolean;
  onCreateResource: () => void;
}

const ResourceHeader: React.FC<ResourceHeaderProps> = ({ stats, canCreateResource, onCreateResource }) => {
  return (
    <div className="bg-gradient-to-r from-cyan-600 to-blue-600 dark:from-cyan-800 dark:to-blue-800 rounded-lg p-6 text-white">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <Server className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Ressources</h2>
            <p className="text-cyan-100 dark:text-cyan-200">Gestion des ressources matérielles et logicielles</p>
          </div>
        </div>
        
        {canCreateResource && (
          <button
            onClick={onCreateResource}
            className="flex items-center gap-2 bg-white text-cyan-600 dark:bg-white/90 dark:text-cyan-700 px-4 py-2 rounded-lg hover:bg-cyan-50 dark:hover:bg-white/80 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Ajouter une ressource
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Total des ressources</div>
          <div className="text-3xl font-bold">{stats.total}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Disponibles</div>
          <div className="text-3xl font-bold">{stats.available}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Assignées</div>
          <div className="text-3xl font-bold">{stats.assigned}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">En maintenance</div>
          <div className="text-3xl font-bold">{stats.maintenance}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Expirant bientôt</div>
          <div className="text-3xl font-bold">{stats.expiringSoon}</div>
        </div>
      </div>
    </div>
  );
};

export default ResourceHeader;