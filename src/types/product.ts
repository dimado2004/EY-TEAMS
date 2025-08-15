import { Timestamp } from 'firebase/firestore';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  status: 'draft' | 'planning' | 'in_development' | 'testing' | 'review' | 'deployed' | 'maintenance' | 'archived' | 'on_hold';
  category?: string;
  imageUrl?: string;
  parentId?: string; // ID du produit parent
  startDate: Timestamp;
  endDate: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  metadata?: {
    repository?: string;
    technologies: string[];
    teamSize: number;
    complexity: 'low' | 'medium' | 'high';
    priority: 'low' | 'medium' | 'high';
    deliverables: string[];
    dependencies?: string[];
    environments?: {
      dev?: string;
      staging?: string;
      prod?: string;
    };
    tags?: string[];
    client?: string;
    budget?: {
      allocated: number;
      spent: number;
      currency: string;
    };
    deployments?: {
      [key: string]: { 
        url?: string; 
        version?: string; 
        deployedAt?: Timestamp; 
        status: 'active' | 'inactive';
        label?: string; // Label personnalisé pour les environnements ajoutés
      };
    };
    dependencies_in?: string[]; // Product IDs that this product depends on
    dependencies_out?: string[]; // Product IDs that depend on this product
    documents?: {
      id: string;
      title: string; // Titre personnalisé pour le document
      name: string; // Nom original du fichier
      url: string;
      type: string;
      size?: number;
      uploadedAt?: Timestamp;
      uploadedBy?: {
        id: string;
        name: string;
        avatar: string;
      };
    }[];
  };
}

export const PRODUCT_STATUS_LABELS: Record<Product['status'], string> = {
  draft: 'Brouillon',
  planning: 'En planification',
  in_development: 'En développement',
  testing: 'En test',
  review: 'En revue',
  deployed: 'Déployé',
  maintenance: 'En maintenance',
  archived: 'Archivé',
  on_hold: 'En pause'
};

export const PRODUCT_STATUS_COLORS: Record<Product['status'], { bg: string; text: string }> = {
  draft: { bg: 'bg-gray-100', text: 'text-gray-800' },
  planning: { bg: 'bg-blue-100', text: 'text-blue-800' },
  in_development: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
  testing: { bg: 'bg-purple-100', text: 'text-purple-800' },
  review: { bg: 'bg-indigo-100', text: 'text-indigo-800' },
  deployed: { bg: 'bg-green-100', text: 'text-green-800' },
  maintenance: { bg: 'bg-orange-100', text: 'text-orange-800' },
  archived: { bg: 'bg-red-100', text: 'text-red-800' },
  on_hold: { bg: 'bg-gray-100', text: 'text-gray-800' }
};

export const PRODUCT_STATUS_DESCRIPTIONS: Record<Product['status'], string> = {
  draft: 'Projet en cours de définition, non encore validé',
  planning: 'Phase de planification et de définition des spécifications',
  in_development: 'Développement actif en cours',
  testing: 'Phase de tests et de correction des bugs',
  review: 'En attente de validation client/équipe',
  deployed: 'Projet en production et fonctionnel',
  maintenance: 'Phase de maintenance et d\'amélioration continue',
  archived: 'Projet terminé et archivé',
  on_hold: 'Projet temporairement suspendu'
};

export const COMPLEXITY_LABELS = {
  low: 'Faible',
  medium: 'Moyenne',
  high: 'Élevée'
};

export const PRIORITY_LABELS = {
  low: 'Basse',
  medium: 'Moyenne',
  high: 'Haute'
};

export const ENVIRONMENT_LABELS = {
  DEVELOP: 'Développement',
  PREPROD: 'Pré-production',
  PROD: 'Production',
  INTEG: 'Intégration',
  LAB: 'Laboratoire'
};

export const ENVIRONMENT_COLORS = {
  DEVELOP: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-800 dark:text-blue-300' },
  PREPROD: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-800 dark:text-purple-300' },
  PROD: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-800 dark:text-green-300' },
  INTEG: { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-800 dark:text-yellow-300' },
  LAB: { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-300' }
};