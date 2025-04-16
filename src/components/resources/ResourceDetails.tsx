import React from 'react';
import { 
  Server, Calendar, Monitor, Package, Database, 
  Key, Cloud, Grid3X3, User, Edit2, Trash2, UserPlus, 
  X, DollarSign
} from 'lucide-react';
import type { Resource } from '../../types/resource';
import type { TeamMember } from '../../types/team';
import { RESOURCE_STATUS_COLORS, RESOURCE_STATUS_LABELS, RESOURCE_TYPE_LABELS } from '../../types/resource';

interface ResourceDetailsProps {
  resource: Resource;
  assignedTo?: TeamMember;
  isAdmin: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onAssign: () => void;
}

const ResourceDetails: React.FC<ResourceDetailsProps> = ({
  resource,
  assignedTo,
  isAdmin,
  onClose,
  onEdit,
  onDelete,
  onAssign
}) => {
  const getResourceTypeIcon = () => {
    switch (resource.type) {
      case 'hardware': return <Monitor className="w-6 h-6 text-blue-600 dark:text-blue-400" />;
      case 'software': return <Package className="w-6 h-6 text-purple-600 dark:text-purple-400" />;
      case 'service': return <Grid3X3 className="w-6 h-6 text-teal-600 dark:text-teal-400" />;
      case 'license': return <Key className="w-6 h-6 text-amber-600 dark:text-amber-400" />;
      case 'virtual-machine': return <Database className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />;
      case 'cloud': return <Cloud className="w-6 h-6 text-sky-600 dark:text-sky-400" />;
      default: return <Server className="w-6 h-6 text-gray-600 dark:text-gray-400" />;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="flex justify-between items-start p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-start gap-3">
          {getResourceTypeIcon()}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {resource.name}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {RESOURCE_TYPE_LABELS[resource.type]}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs ${
                RESOURCE_STATUS_COLORS[resource.status].bg
              } ${RESOURCE_STATUS_COLORS[resource.status].text}`}>
                {RESOURCE_STATUS_LABELS[resource.status]}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          {isAdmin && (
            <>
              <button
                onClick={onEdit}
                className="p-1.5 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 rounded"
                title="Modifier"
              >
                <Edit2 className="w-5 h-5" />
              </button>
              
              <button
                onClick={onAssign}
                className="p-1.5 text-gray-400 hover:text-purple-600 dark:text-gray-500 dark:hover:text-purple-400 rounded"
                title="Assigner"
              >
                <UserPlus className="w-5 h-5" />
              </button>
              
              <button
                onClick={onDelete}
                className="p-1.5 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 rounded"
                title="Supprimer"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </>
          )}
          
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 rounded"
            title="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      <div className="p-6 space-y-6">
        {/* Description */}
        {resource.description && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {resource.description}
            </p>
          </div>
        )}
        
        {/* Informations d'assignation */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Assignation
          </h3>
          
          {assignedTo ? (
            <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <img
                src={assignedTo.avatar}
                alt={assignedTo.name}
                className="w-10 h-10 rounded-full"
              />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {assignedTo.name}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {assignedTo.role}
                </p>
              </div>
              
              {isAdmin && (
                <button
                  onClick={onAssign}
                  className="ml-auto text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                >
                  Modifier
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                <span className="text-gray-600 dark:text-gray-400">Non assigné</span>
              </div>
              
              {isAdmin && (
                <button
                  onClick={onAssign}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                >
                  Assigner
                </button>
              )}
            </div>
          )}
        </div>
        
        {/* Attributs de la ressource */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Détails de la ressource
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resource.attributes?.cost !== undefined && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-1">
                  <DollarSign className="w-4 h-4" />
                  <span>Coût</span>
                </div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {resource.attributes.cost.toLocaleString()} €
                </p>
              </div>
            )}
            
            {resource.attributes?.purchaseDate && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-1">
                  <Calendar className="w-4 h-4" />
                  <span>Date d'achat</span>
                </div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {new Date(resource.attributes.purchaseDate.seconds * 1000).toLocaleDateString()}
                </p>
              </div>
            )}
            
            {resource.attributes?.expiryDate && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-1">
                  <Calendar className="w-4 h-4" />
                  <span>Date d'expiration</span>
                </div>
                <p className={`font-medium ${isExpiringSoon(resource) ? 'text-amber-600 dark:text-amber-400' : 'text-gray-900 dark:text-white'}`}>
                  {new Date(resource.attributes.expiryDate.seconds * 1000).toLocaleDateString()}
                </p>
              </div>
            )}
            
            {resource.attributes?.vendor && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-1">
                  <Package className="w-4 h-4" />
                  <span>Fournisseur</span>
                </div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {resource.attributes.vendor}
                </p>
              </div>
            )}
          </div>
        </div>
        
        {/* Attributs spécifiques selon le type */}
        {renderTypeSpecificAttributes(resource)}
        
        {/* Tags */}
        {resource.tags && resource.tags.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Tags
            </h3>
            <div className="flex flex-wrap gap-2">
              {resource.tags.map(tag => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* Métadonnées */}
      <div className="px-6 pb-6">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Créé le {new Date(resource.createdAt.seconds * 1000).toLocaleString()}
          {resource.updatedAt && resource.updatedAt.seconds !== resource.createdAt.seconds && (
            <> • Dernière mise à jour le {new Date(resource.updatedAt.seconds * 1000).toLocaleString()}</>
          )}
        </div>
      </div>
    </div>
  );
};

// Fonction utilitaire pour vérifier si une ressource expire bientôt
const isExpiringSoon = (resource: Resource): boolean => {
  if (!resource.attributes?.expiryDate) return false;
  
  const expiryDate = new Date(resource.attributes.expiryDate.seconds * 1000);
  const now = new Date();
  const daysDiff = Math.floor((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  return daysDiff <= 30 && daysDiff > 0;
};

// Rendu des attributs spécifiques selon le type de ressource
const renderTypeSpecificAttributes = (resource: Resource) => {
  const { attributes } = resource;
  if (!attributes) return null;
  
  switch (resource.type) {
    case 'hardware':
      return (
        <div className="mt-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Informations matérielles
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {attributes.serialNumber && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Numéro de série
                </div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {attributes.serialNumber}
                </p>
              </div>
            )}
            
            {attributes.model && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Modèle
                </div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {attributes.model}
                </p>
              </div>
            )}
            
            {attributes.location && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Emplacement
                </div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {attributes.location}
                </p>
              </div>
            )}
          </div>
        </div>
      );
      
    case 'software':
    case 'license':
      return (
        <div className="mt-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Informations {resource.type === 'software' ? 'logicielles' : 'de licence'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {attributes.licenseKey && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Clé de licence
                </div>
                <p className="font-medium text-gray-900 dark:text-white break-all">
                  {attributes.licenseKey}
                </p>
              </div>
            )}
            
            {attributes.version && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Version
                </div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {attributes.version}
                </p>
              </div>
            )}
            
            {attributes.seats !== undefined && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Nombre de postes
                </div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {attributes.seats}
                </p>
              </div>
            )}
            
            {attributes.renewalDate && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Date de renouvellement
                </div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {new Date(attributes.renewalDate.seconds * 1000).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </div>
      );
      
    case 'virtual-machine':
    case 'cloud':
      return (
        <div className="mt-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Spécifications techniques
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {attributes.specifications && (
              <>
                {attributes.specifications.cpu && (
                  <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      CPU
                    </div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {attributes.specifications.cpu} {attributes.specifications.cpu > 1 ? 'coeurs' : 'coeur'}
                    </p>
                  </div>
                )}
                
                {attributes.specifications.ram && (
                  <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      RAM
                    </div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {attributes.specifications.ram} Go
                    </p>
                  </div>
                )}
                
                {attributes.specifications.storage && (
                  <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      Stockage
                    </div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {attributes.specifications.storage} Go
                    </p>
                  </div>
                )}
                
                {attributes.specifications.os && (
                  <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      Système d'exploitation
                    </div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {attributes.specifications.os}
                    </p>
                  </div>
                )}
              </>
            )}
            
            {attributes.ipAddress && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Adresse IP
                </div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {attributes.ipAddress}
                </p>
              </div>
            )}
            
            {attributes.hostname && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Nom d'hôte
                </div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {attributes.hostname}
                </p>
              </div>
            )}
          </div>
        </div>
      );
      
    default:
      return null;
  }
};

export default ResourceDetails;