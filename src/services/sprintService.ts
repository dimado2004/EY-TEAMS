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
  where,
  getDoc // AJOUTÉ: Import de getDoc pour récupérer un sprint
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { activityLogService } from './activityLogService';
import { notificationService } from './notificationService';
// AJOUTÉ: Import de taskService et Task pour récupérer les informations complètes des tâches
import { taskService } from './taskService'; 
import type { Sprint, SprintSummary } from '../types/sprint';
import type { Task } from '../types/task'; 

const COLLECTION_NAME = 'sprints';

export const sprintService = {
  async createSprint(data: Omit<Sprint, 'id' | 'createdAt' | 'updatedAt'>, userId: string) {
    try {
      const sprintData = {
        ...data,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), sprintData);
      const newSprint = { id: docRef.id, ...sprintData };

      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'project',
        action: 'create',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: docRef.id,
        targetName: data.name,
        details: `a créé un nouveau sprint : "${data.name}"`,
        metadata: {
          productId: data.productId,
          startDate: data.startDate,
          endDate: data.endDate,
          goal: data.goal
        }
      });

      return newSprint;
    } catch (error) {
      console.error('Error creating sprint:', error);
      throw error;
    }
  },

  async updateSprint(id: string, data: Partial<Sprint>, userId: string) {
    try {
      const updateData = {
        ...data,
        updatedAt: Timestamp.now()
      };

      await updateDoc(doc(db, COLLECTION_NAME, id), updateData);

      // Si le statut est mis à jour, effectuer des actions additionnelles
      if (data.status) {
        if (data.status === 'active') {
          // Notifier les membres concernés du démarrage du sprint
          await this.notifySprintStarted(id);
        } else if (data.status === 'completed') {
          // Mise à jour des tâches associées au sprint
          await this.completeSprintTasks(id);
        }
      }

      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'project',
        action: 'update',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: id,
        targetName: data.name || 'Sprint',
        details: `a mis à jour le sprint${data.name ? ` "${data.name}"` : ''}`,
        metadata: {
          changes: Object.keys(data).filter(key => key !== 'updatedAt'),
          status: data.status
        }
      });

      return { id, ...data };
    } catch (error) {
      console.error('Error updating sprint:', error);
      throw error;
    }
  },

  async deleteSprint(id: string, userId: string) {
    try {
      const sprintRef = doc(db, COLLECTION_NAME, id);
      const sprintSnap = await getDoc(sprintRef);
      
      if (!sprintSnap.exists()) {
        throw new Error('Sprint not found');
      }
      
      const sprint = sprintSnap.data() as Sprint;

      // Vérifier que le sprint n'est pas actif
      if (sprint.status === 'active') {
        throw new Error('Impossible de supprimer un sprint en cours');
      }

      await deleteDoc(sprintRef);

      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'project',
        action: 'delete',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: id,
        targetName: sprint.name,
        details: `a supprimé le sprint "${sprint.name}"`,
        metadata: {
          productId: sprint.productId
        }
      });

      return { success: true };
    } catch (error) {
      console.error('Error deleting sprint:', error);
      throw error;
    }
  },

  async getAllSprints() {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        orderBy('startDate', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Sprint[];
    } catch (error) {
      console.error('Error getting all sprints:', error);
      throw error;
    }
  },

  async getSprintsByProduct(productId: string) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('productId', '==', productId),
        orderBy('startDate', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Sprint[];
    } catch (error) {
      console.error('Error getting product sprints:', error);
      throw error;
    }
  },

  async getSprint(id: string) {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        throw new Error('Sprint not found');
      }
      
      return { id: docSnap.id, ...docSnap.data() } as Sprint;
    } catch (error) {
      console.error('Error getting sprint:', error);
      throw error;
    }
  },

  async addTaskToSprint(sprintId: string, taskId: string, storyPoints: number, userId: string) {
    try {
      // Récupérer le sprint
      const sprintRef = doc(db, COLLECTION_NAME, sprintId);
      const sprintSnap = await getDoc(sprintRef);
      
      if (!sprintSnap.exists()) {
        throw new Error('Sprint not found');
      }
      
      const sprint = sprintSnap.data() as Sprint;
      
      // Récupérer la tâche
      const task = await taskService.getTask(taskId);
      
      if (!task) {
        throw new Error('Task not found');
      }
      
      // Vérifier si la tâche est déjà dans le sprint
      if (sprint.tasks.some(t => t.taskId === taskId)) {
        throw new Error('Task already in sprint');
      }
      
      // Ajouter la tâche au sprint (avec son statut et sa progression initiaux de la tâche complète)
      const updatedTasks = [
        ...sprint.tasks,
        {
          taskId,
          title: task.title,
          storyPoints,
          status: task.status, // Utilisez le statut de la tâche complète
          progress: task.progress || 0, // Utilisez la progression de la tâche complète
          assigneeId: task.assignees.length > 0 ? task.assignees[0].id : undefined
        }
      ];
      
      // Mettre à jour la capacité du sprint
      const newCapacity = sprint.capacity + storyPoints;
      
      await updateDoc(sprintRef, {
        tasks: updatedTasks,
        capacity: newCapacity,
        updatedAt: Timestamp.now()
      });
      
      // Mettre à jour la tâche pour indiquer qu'elle est dans ce sprint
      await taskService.updateTask(taskId, {
        metadata: {
          ...(task.metadata || {}),
          sprintId
        }
      });
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'task',
        action: 'update',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: taskId,
        targetName: task.title,
        details: `a ajouté la tâche "${task.title}" au sprint "${sprint.name}"`,
        metadata: {
          sprintId,
          sprintName: sprint.name,
          storyPoints
        }
      });
      
      return { success: true };
    } catch (error) {
      console.error('Error adding task to sprint:', error);
      throw error;
    }
  },

  async removeTaskFromSprint(sprintId: string, taskId: string, userId: string) {
    try {
      // Récupérer le sprint
      const sprintRef = doc(db, COLLECTION_NAME, sprintId);
      const sprintSnap = await getDoc(sprintRef);
      
      if (!sprintSnap.exists()) {
        throw new Error('Sprint not found');
      }
      
      const sprint = sprintSnap.data() as Sprint;
      
      // Trouver la tâche dans le sprint
      const taskIndex = sprint.tasks.findIndex(t => t.taskId === taskId);
      
      if (taskIndex === -1) {
        throw new Error('Task not in sprint');
      }
      
      const taskInSprint = sprint.tasks[taskIndex];
      const taskTitle = taskInSprint.title;
      
      // Retirer la tâche du sprint
      const updatedTasks = sprint.tasks.filter(t => t.taskId !== taskId);
      
      // Mettre à jour la capacité du sprint
      const newCapacity = sprint.capacity - (taskInSprint.storyPoints || 0);
      
      await updateDoc(sprintRef, {
        tasks: updatedTasks,
        capacity: newCapacity >= 0 ? newCapacity : 0,
        updatedAt: Timestamp.now()
      });
      
      // Mettre à jour la tâche pour supprimer la référence au sprint
      await taskService.updateTask(taskId, {
        metadata: {
          sprintId: null
        }
      });
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'task',
        action: 'update',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: taskId,
        targetName: taskTitle,
        details: `a retiré la tâche "${taskTitle}" du sprint "${sprint.name}"`,
        metadata: {
          sprintId,
          sprintName: sprint.name
        }
      });
      
      return { success: true };
    } catch (error) {
      console.error('Error removing task from sprint:', error);
      throw error;
    }
  },

  // MODIFIÉ: Fonction updateSprintProgress pour mettre à jour les statuts des tâches imbriquées
  async updateSprintProgress(sprintId: string) {
    try {
      const sprintRef = doc(db, COLLECTION_NAME, sprintId);
      const sprintSnap = await getDoc(sprintRef); // Récupère le sprint actuel depuis Firestore

      if (!sprintSnap.exists()) {
        throw new Error('Sprint not found');
      }
      const sprint = sprintSnap.data() as Sprint; // L'objet sprint tel qu'il est en DB

      const taskIdsInSprint = sprint.tasks.map(t => t.taskId);
      
      if (taskIdsInSprint.length === 0) {
        await updateDoc(sprintRef, { progress: 0, updatedAt: Timestamp.now(), tasks: [] });
        return { progress: 0 };
      }
      
      const fetchedTasksPromises = taskIdsInSprint.map(id => taskService.getTask(id));
      const fetchedTasks = await Promise.all(fetchedTasksPromises); 

      let completedPoints = 0;
      let totalPoints = 0;

      const statusesConsideredComplete = ['done', 'approved', 'staging', 'production'];

      // NOUVEAU: Construit un tableau mis à jour des tâches du sprint.
      // Cela est nécessaire car 'sprint.tasks' stocke une version simplifiée de la tâche.
      const updatedSprintTasks = sprint.tasks.map(sprintTask => {
        const fetchedTask = fetchedTasks.find(task => task?.id === sprintTask.taskId);

        if (!fetchedTask) {
          console.warn(`Task ${sprintTask.taskId} not found in 'tasks' collection. Skipping update for this task in sprint.`);
          return sprintTask; 
        }

        totalPoints += sprintTask.storyPoints || 0;

        if (statusesConsideredComplete.includes(fetchedTask.status.toLowerCase())) {
          completedPoints += sprintTask.storyPoints || 0;
        } else if (fetchedTask.status !== 'todo') {
          const contribution = (sprintTask.storyPoints || 0) * ((fetchedTask.progress || 0) / 100);
          completedPoints += contribution;
        }

        // MISE À JOUR CRUCIALE : Retourne la tâche du sprint avec son statut et sa progression ACTUELS
        return {
          ...sprintTask, // Garde les propriétés existantes (taskId, title, storyPoints, assigneeId)
          status: fetchedTask.status, // Met à jour le statut
          progress: fetchedTask.progress || 0 // Met à jour la progression
        };
      }).filter(Boolean) as Sprint['tasks']; // Utilise filter(Boolean) pour retirer les éventuels éléments null/undefined

      const progress = totalPoints > 0 ? (completedPoints / totalPoints) * 100 : 0;
      
      await updateDoc(sprintRef, {
        progress: Math.round(progress), // Met à jour le champ 'progress' du sprint
        tasks: updatedSprintTasks,      // **MISE À JOUR CRUCIALE**: Met à jour le tableau 'tasks' imbriqué
        updatedAt: Timestamp.now()
      });
      
      return { progress };
    } catch (error) {
      console.error('Error updating sprint progress:', error);
      throw error;
    }
  },

  async completeSprintTasks(sprintId: string) {
    try {
      const sprint = await this.getSprint(sprintId);
      
      if (!sprint) {
        throw new Error('Sprint not found');
      }
      
      // Récupérer toutes les tâches du sprint qui ne sont pas terminées
      const incompleteTasks = sprint.tasks
        .filter(t => !['done', 'approved', 'staging', 'production'].includes(t.status))
        .map(t => t.taskId);
      
      // Mettre à jour chaque tâche
      const updatePromises = incompleteTasks.map(taskId => 
        taskService.updateTask(taskId, { status: 'done', progress: 100 })
      );
      
      await Promise.all(updatePromises);
      
      return { success: true, completedCount: incompleteTasks.length };
    } catch (error) {
      console.error('Error completing sprint tasks:', error);
      throw error;
    }
  },

  async notifySprintStarted(sprintId: string) {
    try {
      const sprint = await this.getSprint(sprintId);
      
      if (!sprint) {
        throw new Error('Sprint not found');
      }
      
      // Récupérer les assignés uniques de toutes les tâches du sprint
      const assigneeIds = new Set<string>();
      
      sprint.tasks.forEach(task => {
        if (task.assigneeId) {
          assigneeIds.add(task.assigneeId);
        }
      });
      
      // Créer une notification pour chaque assigné
      const notificationPromises = Array.from(assigneeIds).map(userId =>
        notificationService.createNotification({
          userId,
          type: 'reminder',
          title: 'Sprint démarré',
          message: `Le sprint "${sprint.name}" a commencé et contient des tâches qui vous sont assignées.`,
          priority: 'medium',
          metadata: {
            sprintId,
            productId: sprint.productId
          }
        })
      );
      
      await Promise.all(notificationPromises);
      
      return { success: true };
    } catch (error) {
      console.error('Error notifying sprint started:', error);
      throw error;
    }
  },

  async getActiveSprintsByUser(userId: string): Promise<SprintSummary[]> {
    try {
      // Récupérer tous les sprints actifs
      const sprintsQuery = query(
        collection(db, COLLECTION_NAME),
        where('status', '==', 'active')
      );
      
      const sprintsSnapshot = await getDocs(sprintsQuery);
      const activeSprints = sprintsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Sprint[];
      
      // Filtrer les sprints qui contiennent des tâches assignées à l'utilisateur
      const userSprints = activeSprints.filter(sprint => 
        sprint.tasks.some(task => task.assigneeId === userId)
      );
      
      // Créer les résumés de sprints
      return userSprints.map(sprint => ({
        id: sprint.id,
        name: sprint.name,
        productId: sprint.productId,
        startDate: sprint.startDate,
        endDate: sprint.endDate,
        status: sprint.status,
        progress: sprint.progress,
        taskCount: sprint.tasks.length,
        completedTaskCount: sprint.tasks.filter(t => ['done', 'approved', 'staging', 'production'].includes(t.status)).length
      }));
    } catch (error) {
      console.error('Error getting active sprints for user:', error);
      throw error;
    }
  },

  async updateSprintRetrospective(
    sprintId: string, 
    retrospective: { wentWell: string[]; toImprove: string[]; actionItems: string[] },
    userId: string
  ) {
    try {
      await updateDoc(doc(db, COLLECTION_NAME, sprintId), {
        retrospective,
        updatedAt: Timestamp.now()
      });
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'project',
        action: 'update',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: sprintId,
        targetName: 'Sprint',
        details: 'a mis à jour la rétrospective de sprint',
        metadata: {
          sprintId,
          wentWellCount: retrospective.wentWell.length,
          toImproveCount: retrospective.toImprove.length,
          actionItemsCount: retrospective.actionItems.length
        }
      });
      
      return { success: true };
    } catch (error) {
      console.error('Error updating sprint retrospective:', error);
      throw error;
    }
  },

  async getSprintSummary(sprintId: string): Promise<{ 
    completionRate: number; 
    tasksAdded: number; 
    totalStoryPoints: number; 
    completedStoryPoints: number;
  }> {
    try {
      const sprint = await this.getSprint(sprintId);
      
      if (!sprint) {
        throw new Error('Sprint not found');
      }
      
      const completedTasks = sprint.tasks.filter(task => 
        ['done', 'approved', 'staging', 'production'].includes(task.status)
      );
      const totalStoryPoints = sprint.tasks.reduce((sum, task) => sum + (task.storyPoints || 0), 0);
      const completedStoryPoints = completedTasks.reduce((sum, task) => sum + (task.storyPoints || 0), 0);
      
      return {
        completionRate: sprint.tasks.length > 0 ? (completedTasks.length / sprint.tasks.length) * 100 : 0,
        tasksAdded: sprint.tasks.length,
        totalStoryPoints,
        completedStoryPoints
      };
    } catch (error) {
      console.error('Error getting sprint summary:', error);
      throw error;
    }
  }
};

export default sprintService;