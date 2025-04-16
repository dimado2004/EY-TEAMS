import React, { useState } from 'react';
import { X, Calendar, DollarSign, Tag, Plus } from 'lucide-react';
import type { Resource, ResourceType, ResourceStatus } from '../../../types/resource';
import type { TeamMember } from '../../../types/team';
import { RESOURCE_STATUS_LABELS, RESOURCE_TYPE_LABELS } from '../../../types/resource';
import { Timestamp } from 'firebase/firestore';

interface EditResourceModalProps {
  resource: Resource;
  onClose: () => void;
  onSubmit: (data: Partial<Resource>) => Promise<void>;
  teamMembers: TeamMember[];
}

const EditResourceModal: React.FC<EditResourceModalProps> = ({
  resource,
  onClose,
  onSubmit,
  teamMembers
}) => {
  // État initial avec les valeurs existantes de la ressource
  const [formData, setFormData] = useState<Partial<Resource>>({
    name: resource.name,
    type: resource.type,
    status: resource.status,
    description: resource.description || '',
    tags: resource.tags || [],
    assignedTo: resource.assignedTo,
    attributes: resource.attributes || {}
  });
  
  const [loading, setLoading] = useState(false);
  const [currentTag, setCurrentTag] = useState('');
  
  // Extraire les attributs spécifiques
  const extractAttribute = (attribute: string, defaultValue: any = '') => {
    return resource.attributes?.[attribute] !== undefined 
      ? resource.attributes[attribute] 
      : defaultValue;
  };
  
  // États spécifiques aux types de ressources
  const [hardwareAttributes, setHardwareAttributes] = useState({
    serialNumber: extractAttribute('serialNumber', ''),
    model: extractAttribute('model', ''),
    location: extractAttribute('location', '')
  });
  
  const [softwareAttributes, setSoftwareAttributes] = useState({
    licenseKey: extractAttribute('licenseKey', ''),
    seats: extractAttribute('seats', ''),
    version: extractAttribute('version', '')
  });
  
  const [vmAttributes, setVmAttributes] = useState({
    specifications: {
      cpu: extractAttribute('specifications', {})?.cpu || '',
      ram: extractAttribute('specifications', {})?.ram || '',
      storage: extractAttribute('specifications', {})?.storage || '',
      os: extractAttribute('specifications', {})?.os || ''
    },
    ipAddress: extractAttribute('ipAddress', ''),
    hostname: extractAttribute('hostname', '')
  });
  
  // États communs à tous les types
  const [commonAttributes, setCommonAttributes] = useState({
    cost: extractAttribute('cost', ''),
    purchaseDate: resource.attributes?.purchaseDate 
      ? new Date(resource.attributes.purchaseDate.seconds * 1000).toISOString().split('T')[0]
      : '',
    expiryDate: resource.attributes?.expiryDate
      ? new Date(resource.attributes.expiryDate.seconds * 1000).toISOString().split('T')[0]
      : '',
    vendor: extractAttribute('vendor', '')
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      // Préparation des attributs en fonction du type
      let combinedAttributes = { ...formData.attributes };
      
      // Ajouter les attributs communs
      if (commonAttributes.cost) {
        combinedAttributes.cost = parseFloat(commonAttributes.cost.toString());
      }
      
      if (commonAttributes.vendor) {
        combinedAttributes.vendor = commonAttributes.vendor;
      }
      
      // Convertir les dates en Timestamp
      if (commonAttributes.purchaseDate) {
        combinedAttributes.purchaseDate = Timestamp.fromDate(new Date(commonAttributes.purchaseDate));
      }
      
      if (commonAttributes.expiryDate) {
        combinedAttributes.expiryDate = Timestamp.fromDate(new Date(commonAttributes.expiryDate));
      }
      
      // Ajouter les attributs spécifiques au type
      switch (formData.type) {
        case 'hardware':
          Object.entries(hardwareAttributes).forEach(([key, value]) => {
            if (value) combinedAttributes[key] = value;
          });
          break;
          
        case 'software':
        case 'license':
          Object.entries(softwareAttributes).forEach(([key, value]) => {
            if (value) {
              if (key === 'seats') {
                combinedAttributes[key] = parseInt(value.toString());
              } else {
                combinedAttributes[key] = value;
              }
            }
          });
          break;
          
        case 'virtual-machine':
        case 'cloud':
          if (vmAttributes.ipAddress) combinedAttributes.ipAddress = vmAttributes.ipAddress;
          if (vmAttributes.hostname) combinedAttributes.hostname = vmAttributes.hostname;
          
          // Gérer les spécifications
          const specs = {...vmAttributes.specifications};
          
          // Convertir les valeurs numériques
          if (specs.cpu) specs.cpu = parseInt(specs.cpu.toString());
          if (specs.ram) specs.ram = parseInt(specs.ram.toString());
          if (specs.storage) specs.storage = parseInt(specs.storage.toString());
          
          if (Object.values(specs).some(v => v)) {
            combinedAttributes.specifications = specs;
          }
          break;
      }
      
      // Préparer les données à soumettre
      const resourceToSubmit = {
        ...formData,
        attributes: combinedAttributes
      };
      
      await onSubmit(resourceToSubmit);
      onClose();
    } catch (error) {
      console.error('Error updating resource:', error);
      alert('Une erreur est survenue lors de la mise à jour de la ressource.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleAddTag = () => {
    if (!currentTag.trim() || formData.tags?.includes(currentTag.trim())) {
      return;
    }
    
    setFormData({
      ...formData,
      tags: [...(formData.tags || []), currentTag.trim()]
    });
    
    setCurrentTag('');
  };
  
  const handleRemoveTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags?.filter(tag => tag !== tagToRemove) || []
    });
  };
  
  // Rendu des champs d'attributs spécifiques au type
  const renderTypeSpecificFields = () => {
    switch (formData.type) {
      case 'hardware':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Numéro de série
              </label>
              <input
                type="text"
                value={hardwareAttributes.serialNumber}
                onChange={(e) => setHardwareAttributes({...hardwareAttributes, serialNumber: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Modèle
              </label>
              <input
                type="text"
                value={hardwareAttributes.model}
                onChange={(e) => setHardwareAttributes({...hardwareAttributes, model: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Emplacement
              </label>
              <input
                type="text"
                value={hardwareAttributes.location}
                onChange={(e) => setHardwareAttributes({...hardwareAttributes, location: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
        );
        
      case 'software':
      case 'license':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Clé de licence
              </label>
              <input
                type="text"
                value={softwareAttributes.licenseKey}
                onChange={(e) => setSoftwareAttributes({...softwareAttributes, licenseKey: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nombre de postes
              </label>
              <input
                type="number"
                min="1"
                value={softwareAttributes.seats}
                onChange={(e) => setSoftwareAttributes({...softwareAttributes, seats: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Version
              </label>
              <input
                type="text"
                value={softwareAttributes.version}
                onChange={(e) => setSoftwareAttributes({...softwareAttributes, version: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
        );
        
      case 'virtual-machine':
      case 'cloud':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Spécifications
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  CPU (cœurs)
                </label>
                <input
                  type="number"
                  min="1"
                  value={vmAttributes.specifications.cpu}
                  onChange={(e) => setVmAttributes({
                    ...vmAttributes, 
                    specifications: {...vmAttributes.specifications, cpu: e.target.value}
                  })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  RAM (Go)
                </label>
                <input
                  type="number"
                  min="1"
                  value={vmAttributes.specifications.ram}
                  onChange={(e) => setVmAttributes({
                    ...vmAttributes, 
                    specifications: {...vmAttributes.specifications, ram: e.target.value}
                  })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Stockage (Go)
                </label>
                <input
                  type="number"
                  min="1"
                  value={vmAttributes.specifications.storage}
                  onChange={(e) => setVmAttributes({
                    ...vmAttributes, 
                    specifications: {...vmAttributes.specifications, storage: e.target.value}
                  })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Système d'exploitation
                </label>
                <input
                  type="text"
                  value={vmAttributes.specifications.os}
                  onChange={(e) => setVmAttributes({
                    ...vmAttributes, 
                    specifications: {...vmAttributes.specifications, os: e.target.value}
                  })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Adresse IP
              </label>
              <input
                type="text"
                value={vmAttributes.ipAddress}
                onChange={(e) => setVmAttributes({...vmAttributes, ipAddress: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nom d'hôte
              </label>
              <input
                type="text"
                value={vmAttributes.hostname}
                onChange={(e) => setVmAttributes({...vmAttributes, hostname: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Modifier la ressource
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nom de la ressource
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Statut
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value as ResourceStatus})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                required
              >
                {Object.entries(RESOURCE_STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Assigné à
              </label>
              <select
                value={formData.assignedTo || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData({
                    ...formData, 
                    assignedTo: value || undefined,
                    // Mettre à jour le statut uniquement si celui-ci est lié à l'assignation
                    status: value ? 'assigned' : (formData.status === 'assigned' ? 'available' : formData.status)
                  });
                }}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="">Non assigné</option>
                {teamMembers.map(member => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Tags
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Ajouter un tag..."
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Ajouter
              </button>
            </div>
            
            {formData.tags && formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.tags.map(tag => (
                  <div 
                    key={tag} 
                    className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm"
                  >
                    <span>{tag}</span>
                    <button 
                      type="button" 
                      onClick={() => handleRemoveTag(tag)}
                      className="text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-200"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Attributs communs
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Coût
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={commonAttributes.cost}
                    onChange={(e) => setCommonAttributes({...commonAttributes, cost: e.target.value})}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Fournisseur
                </label>
                <input
                  type="text"
                  value={commonAttributes.vendor}
                  onChange={(e) => setCommonAttributes({...commonAttributes, vendor: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Date d'achat
                </label>
                <input
                  type="date"
                  value={commonAttributes.purchaseDate}
                  onChange={(e) => setCommonAttributes({...commonAttributes, purchaseDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Date d'expiration
                </label>
                <input
                  type="date"
                  value={commonAttributes.expiryDate}
                  onChange={(e) => setCommonAttributes({...commonAttributes, expiryDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
          </div>
          
          {/* Attributs spécifiques au type */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Attributs spécifiques
            </h3>
            
            {renderTypeSpecificFields()}
          </div>
          
          <div className="flex justify-end gap-4 mt-6">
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
              disabled={loading || !formData.name}
            >
              {loading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditResourceModal;