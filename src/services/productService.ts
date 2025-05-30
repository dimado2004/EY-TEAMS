import { 
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  getDocs,
  Timestamp,
  where
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Product } from '../types/product';
import { activityLogService } from './activityLogService';

const COLLECTION_NAME = 'products';
const DEFAULT_PRODUCT_IMAGE = 'https://cdn3d.iconscout.com/3d/premium/thumb/product-3d-icon-download-in-png-blend-fbx-gltf-file-formats--tag-packages-box-marketing-advertisement-pack-branding-icons-4863042.png';

export const productService = {
  async createProduct(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) {
    try {
      const productData = {
        ...data,
        imageUrl: data.imageUrl || DEFAULT_PRODUCT_IMAGE,
        startDate: Timestamp.fromDate(data.startDate),
        endDate: data.endDate ? Timestamp.fromDate(data.endDate) : null,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), productData);
      const newProduct = { id: docRef.id, ...productData };

      // Créer le log d'activité
      await activityLogService.createLog({
        type: 'project',
        action: 'create',
        userId: data.metadata?.teamMembers?.[0] || '',
        userName: 'Administrateur', // À adapter selon votre logique
        userAvatar: '',
        targetId: newProduct.id,
        targetName: newProduct.name,
        details: `a créé le projet "${newProduct.name}"`,
        metadata: {
          category: newProduct.category,
          client: newProduct.metadata?.client,
          budget: newProduct.metadata?.budget?.allocated
        }
      });

      return newProduct;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  },

  async updateProduct(id: string, data: Partial<Product>) {
    try {
      const updateData = {
        ...data,
        updatedAt: Timestamp.now()
      };

      if (updateData.startDate) {
        updateData.startDate = Timestamp.fromDate(new Date(updateData.startDate));
      }
      if (updateData.endDate) {
        updateData.endDate = Timestamp.fromDate(new Date(updateData.endDate));
      }

      await updateDoc(doc(db, COLLECTION_NAME, id), updateData);
      const updatedProduct = { id, ...updateData };

      

      // Créer le log d'activité
      await activityLogService.createLog({
        type: 'project',
        action: data.status === 'deployed' ? 'complete' : 'update',
        userId: data.metadata?.teamMembers?.[0] || '',
        userName: 'Administrateur', // À adapter selon votre logique
        userAvatar: '',
        targetId: id,
        targetName: data.name || '',
        details: data.status === 'deployed'
          ? `a déployé le projet "${data.name}"`
          : `a mis à jour le projet "${data.name}"`,
        metadata: {
          status: data.status,
          changes: Object.keys(data).filter(key => key !== 'updatedAt')
        }
      });

      return updatedProduct;
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  },

  async deleteProduct(id: string) {
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id));
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  },

  async getAllProducts() {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        imageUrl: doc.data().imageUrl || DEFAULT_PRODUCT_IMAGE
      })) as Product[];
    } catch (error) {
      console.error('Error getting products:', error);
      throw error;
    }
  },

  async searchProducts(searchTerm: string) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('name', '>=', searchTerm),
        where('name', '<=', searchTerm + '\uf8ff')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        imageUrl: doc.data().imageUrl || DEFAULT_PRODUCT_IMAGE
      })) as Product[];
    } catch (error) {
      console.error('Error searching products:', error);
      throw error;
    }
  }
};