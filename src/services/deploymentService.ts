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
  getDoc,
  where,
  arrayUnion
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Deployment, DeploymentChecklist } from '../types/deployment';
import type { Task } from '../types/task';
import { notificationService } from './notificationService';
import { activityLogService } from './activityLogService';
import { taskService } from './taskService';

const DEPLOYMENT_COLLECTION = 'deployments';
const ENVIRONMENT_COLLECTION = 'environments';
const CHECKLIST_COLLECTION = 'deploymentChecklists';

export const deploymentService = {
  // Créer un nouveau déploiement
  async createDeployment(data: Omit<Deployment, 'id' | 'history' | 'createdAt' | 'updatedAt'>) {
    try {
      // Ajouter l'historique initial
      const deploymentData = {
        ...data,
        history: [{
          timestamp: Timestamp.now(),
          status: 'planned',
          userId: data.createdBy,
          message: 'Déploiement planifié'
        }],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, DEPLOYMENT_COLLECTION), deploymentData);
      const newDeployment = { id: docRef.id, ...deploymentData };

      // Notifier les approbateurs
      if (data.approvedBy && data.approvedBy.length > 0) {
        for (const approverId of data.approvedBy) {
          await notificationService.createNotification({
            userId: approverId,
            type: 'reminder',
            title: 'Nouveau déploiement à approuver',
            message: `"${data.name}" est prêt pour approbation`,
            priority: 'high',
            link: `/deployment/${docRef.id}`
          });
        }
      }

      // Créer log d'activité
      await activityLogService.createLog({
        type: 'project',
        action: 'create',
        userId: data.createdBy,
        userName: 'Utilisateur', // À adapter
        userAvatar: '',
        targetId: docRef.id,
        targetName: data.name,
        details: `a créé un nouveau déploiement: "${data.name}"`,
        metadata: {
          productId: data.productId,
          environment: data.environment,
          version: data.version,
          scheduledDate: data.scheduledDate
        }
      });

      return newDeployment;
    } catch (error) {
      console.error('Error creating deployment:', error);
      throw error;
    }
  },

  // Mettre à jour un déploiement
  async updateDeployment(id: string, data: Partial<Deployment>, userId: string, statusMessage?: string) {
    try {
      const deploymentRef = doc(db, DEPLOYMENT_COLLECTION, id);
      const deploymentSnap = await getDoc(deploymentRef);
      
      if (!deploymentSnap.exists()) {
        throw new Error('Déploiement introuvable');
      }
      
      const deployment = deploymentSnap.data() as Deployment;
      const updateData: any = {
        ...data,
        updatedAt: Timestamp.now()
      };

      // Si le statut change, ajouter une entrée dans l'historique
      if (data.status && data.status !== deployment.status) {
        updateData.history = arrayUnion({
          timestamp: Timestamp.now(),
          status: data.status,
          userId,
          message: statusMessage || `Statut changé à "${data.status}"`
        });
        
        // Si le déploiement est réussi, mettre à jour les tâches associées
        if (data.status === 'deployed') {
          updateData.deployedDate = Timestamp.now();
          
          // Mettre à jour les tâches associées
          for (const taskItem of deployment.tasks) {
            await taskService.updateTask(taskItem.taskId, {
              status: deployment.environment === 'production' ? 'production' : 'staging'
            });
            
            // Créer des notifications pour les assignés à la tâche
            const task = await taskService.getTask(taskItem.taskId);
            if (task && task.assignees) {
              for (const assignee of task.assignees) {
                await notificationService.createNotification({
                  userId: assignee.id,
                  type: 'reminder',
                  title: 'Tâche déployée',
                  message: `La tâche "${task.title}" a été déployée en ${deployment.environment}`,
                  priority: 'medium',
                  link: `/tasks`
                });
              }
            }
          }
        }
        
        // Si le déploiement est terminé (déployé, annulé ou échoué), enregistrer la date de fin
        if (['deployed', 'cancelled', 'failed'].includes(data.status)) {
          updateData.completedDate = Timestamp.now();
        }
      }

      await updateDoc(deploymentRef, updateData);
      
      // Créer log d'activité
      const logMetadata = {
        productId: deployment.productId,
        environment: deployment.environment,
        changes: Object.keys(data).filter(k => k !== 'updatedAt' && k !== 'history')
      };

      // Ajouter le status au metadata seulement s'il est défini
      if (data.status) {
        logMetadata['status'] = data.status;
      }

      await activityLogService.createLog({
        type: 'project',
        action: 'update',
        userId,
        userName: 'Utilisateur', // À adapter
        userAvatar: '',
        targetId: id,
        targetName: deployment.name,
        details: data.status 
          ? `a changé le statut du déploiement "${deployment.name}" à "${data.status}"` 
          : `a mis à jour le déploiement "${deployment.name}"`,
        metadata: logMetadata
      });

      return { id, ...deployment, ...data };
    } catch (error) {
      console.error('Error updating deployment:', error);
      throw error;
    }
  },

  // Obtenir tous les déploiements
  async getAllDeployments() {
    try {
      const q = query(
        collection(db, DEPLOYMENT_COLLECTION),
        orderBy('scheduledDate', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Deployment[];
    } catch (error) {
      console.error('Error getting deployments:', error);
      throw error;
    }
  },

  // Obtenir un déploiement spécifique
  async getDeployment(id: string) {
    try {
      const docRef = doc(db, DEPLOYMENT_COLLECTION, id);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        throw new Error('Déploiement introuvable');
      }
      
      return { id: docSnap.id, ...docSnap.data() } as Deployment;
    } catch (error) {
      console.error('Error getting deployment:', error);
      throw error;
    }
  },

  // Obtenir les déploiements d'un produit
  async getDeploymentsByProduct(productId: string) {
    try {
      const q = query(
        collection(db, DEPLOYMENT_COLLECTION),
        where('productId', '==', productId),
        orderBy('scheduledDate', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Deployment[];
    } catch (error) {
      console.error('Error getting product deployments:', error);
      throw error;
    }
  },

  // Mettre à jour le statut d'un élément de la checklist
  async updateChecklistItem(deploymentId: string, checklistType: 'preDeployment' | 'deployment' | 'postDeployment', itemId: string, completed: boolean, userId: string) {
    try {
      const deploymentRef = doc(db, DEPLOYMENT_COLLECTION, deploymentId);
      const deploymentSnap = await getDoc(deploymentRef);
      
      if (!deploymentSnap.exists()) {
        throw new Error('Déploiement introuvable');
      }
      
      const deployment = deploymentSnap.data() as Deployment;
      
      // Trouver l'item dans la checklist correspondante
      const checklist = deployment.checklist[checklistType];
      const itemIndex = checklist.items.findIndex(item => item.id === itemId);
      
      if (itemIndex === -1) {
        throw new Error('Élément de checklist introuvable');
      }
      
      // Get user details to store the name instead of just the ID
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      const userName = userSnap.exists() ? 
                       userSnap.data().displayName || userSnap.data().email : 
                       userId;
      
      // Mettre à jour l'élément
      const updatedItems = [...checklist.items];
      updatedItems[itemIndex] = {
        ...updatedItems[itemIndex],
        completed,
        completedBy: completed ? userName : undefined,
        completedAt: completed ? Timestamp.now() : undefined
      };
      
      // Mettre à jour la checklist dans le document
      await updateDoc(deploymentRef, {
        [`checklist.${checklistType}.items`]: updatedItems,
        updatedAt: Timestamp.now()
      });
      
      // Créer log d'activité
      await activityLogService.createLog({
        type: 'project',
        action: 'update',
        userId,
        userName: userName, // Using the user's name here too
        userAvatar: '',
        targetId: deploymentId,
        targetName: deployment.name,
        details: `a ${completed ? 'complété' : 'invalidé'} "${updatedItems[itemIndex].description}" dans la checklist ${checklistType}`,
        metadata: {
          checklistType,
          itemId,
          itemDescription: updatedItems[itemIndex].description
        }
      });
      
      return { success: true };
    } catch (error) {
      console.error('Error updating checklist item:', error);
      throw error;
    }
  },

  // Obtenir les tâches prêtes à être déployées
  async getTasksReadyForDeployment() {
    try {
      const q = query(
        collection(db, 'tasks'),
        where('status', '==', 'approved')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Task[];
    } catch (error) {
      console.error('Error getting tasks ready for deployment:', error);
      throw error;
    }
  },

  // Obtenir un modèle de checklist par défaut
  getDefaultChecklist(): { preDeployment: DeploymentChecklist; deployment: DeploymentChecklist; postDeployment: DeploymentChecklist } {
    return {
      preDeployment: {
        id: 'pre',
        title: 'Pré-déploiement',
        items: [
          { id: 'pre1', description: 'Code review complète', isRequired: true, completed: false },
          { id: 'pre2', description: 'Tests unitaires validés', isRequired: true, completed: false },
          { id: 'pre3', description: 'Tests d\'intégration validés', isRequired: true, completed: false },
          { id: 'pre4', description: 'Documentation mise à jour', isRequired: false, completed: false },
          { id: 'pre5', description: 'Validation fonctionnelle', isRequired: true, completed: false }
        ]
      },
      deployment: {
        id: 'deploy',
        title: 'Déploiement',
        items: [
          { id: 'deploy1', description: 'Sauvegarde avant déploiement', isRequired: true, completed: false },
          { id: 'deploy2', description: 'Environnement de déploiement vérifié', isRequired: true, completed: false },
          { id: 'deploy3', description: 'Procédure de déploiement validée', isRequired: true, completed: false }
        ]
      },
      postDeployment: {
        id: 'post',
        title: 'Post-déploiement',
        items: [
          { id: 'post1', description: 'Tests de validation post-déploiement', isRequired: true, completed: false },
          { id: 'post2', description: 'Monitoring en place', isRequired: true, completed: false },
          { id: 'post3', description: 'Communication aux utilisateurs', isRequired: false, completed: false }
        ]
      }
    };
  }
};

export default deploymentService;