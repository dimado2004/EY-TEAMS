import { Timestamp } from 'firebase/firestore';

export interface Resource {
  id: string;
  name: string;
  type: ResourceType;
  status: ResourceStatus;
  assignedTo?: string;
  description?: string;
  tags?: string[];
  attributes?: ResourceAttributes;
  metadata?: Record<string, any>;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type ResourceType = 'hardware' | 'software' | 'service' | 'license' | 'virtual-machine' | 'cloud';

export type ResourceStatus = 'available' | 'assigned' | 'maintenance' | 'retired';

export interface ResourceAttributes {
  // Attributs communs
  cost?: number;
  purchaseDate?: Timestamp;
  expiryDate?: Timestamp;
  vendor?: string;
  
  // Attributs spécifiques au matériel
  serialNumber?: string;
  model?: string;
  location?: string;
  
  // Attributs spécifiques aux logiciels/licences
  licenseKey?: string;
  seats?: number;
  version?: string;
  renewalDate?: Timestamp;
  
  // Attributs spécifiques aux VMs/Cloud
  specifications?: {
    cpu?: number;
    ram?: number;
    storage?: number;
    os?: string;
  };
  ipAddress?: string;
  hostname?: string;
}

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  'hardware': 'Matériel',
  'software': 'Logiciel',
  'service': 'Service',
  'license': 'Licence',
  'virtual-machine': 'Machine Virtuelle',
  'cloud': 'Cloud'
};

export const RESOURCE_STATUS_LABELS: Record<ResourceStatus, string> = {
  'available': 'Disponible',
  'assigned': 'Assigné',
  'maintenance': 'En maintenance',
  'retired': 'Retiré'
};

export const RESOURCE_STATUS_COLORS: Record<ResourceStatus, { bg: string; text: string }> = {
  'available': { bg: 'bg-green-100 dark:bg-green-900/20', text: 'text-green-800 dark:text-green-300' },
  'assigned': { bg: 'bg-blue-100 dark:bg-blue-900/20', text: 'text-blue-800 dark:text-blue-300' },
  'maintenance': { bg: 'bg-yellow-100 dark:bg-yellow-900/20', text: 'text-yellow-800 dark:text-yellow-300' },
  'retired': { bg: 'bg-red-100 dark:bg-red-900/20', text: 'text-red-800 dark:text-red-300' }
};