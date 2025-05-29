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
  arrayContains,
  getDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { gamificationService } from './gamificationService';
import { notificationService } from './notificationService';
import type { Task } from '../types/task';
import { activityLogService } from './activityLogService';

const COLLECTION_NAME = 'tasks';

// Fonction utilitaire pour obtenir la progression basée sur le statut
// CENTRALISÉE ici pour garantir la cohérence
const getProgressForStatus = (status: Task['status']): number => {
  switch (status) {
    case 'todo': return 0;
    case 'in-progress': return 25;
    case 'review': return 50;
    case 'testing': return 65;
    case 'approved': return 75;
    case 'staging': return 85;
    case 'production': return 95;
    case 'done':
    case 'archived': return 100; // Si archived signifie 100% terminé, sinon 0
    default: return 0;
  }
};

export const taskService = {
  async createTask(data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) {
    try {
      // AJOUTÉ: Calcule la progression initiale de la tâche basée sur son statut
      const initialProgress = getProgressForStatus(data.status);

      const taskData = {
        ...data,
        startDate: Timestamp.fromDate(new Date(data.startDate as any)), // Conversion sécurisée
        dueDate: Timestamp.fromDate(new Date(data.dueDate as any)), // Conversion sécurisée
        progress: initialProgress, // ASSURÉ: La progression est définie à la création
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), taskData);
      const newTask = { id: docRef.id, ...taskData };

      // Créer le log d'activité
      await activityLogService.createLog({
        type: 'task',
        action: 'create',
        userId: data.assignees[0]?.id || '',
        userName: data.assignees[0]?.name || '',
        userAvatar: data.assignees[0]?.avatar || '',
        targetId: newTask.id,
        targetName: newTask.title,
        details: `a créé la tâche "${newTask.title}"`,
        metadata: {
          priority: newTask.priority,
          dueDate: newTask.dueDate,
          productId: newTask.productId,
          progress: newTask.progress // AJOUTÉ: Inclure la progression dans le log
        }
      });

      return newTask;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  },

  async updateTask(id: string, data: Partial<Task>): Promise<Task> { // MODIFIÉ: Ajout du type de retour Promise<Task>
    try {
      const taskRef = doc(db, COLLECTION_NAME, id);
      const taskSnap = await getDoc(taskRef);
      const oldTask = taskSnap.exists() ? { id: taskSnap.id, ...taskSnap.data() } as Task : null;
      
      const updateData: Partial<Task> & { updatedAt: Timestamp } = { // TYPAGE EXPLICITE
        ...data,
        updatedAt: Timestamp.now()
      };

      // Si le statut est mis à jour dans les données entrantes
      if (data.status) {
        // AJOUTÉ: Recalcule la progression de la tâche basée sur le NOUVEAU statut
        updateData.progress = getProgressForStatus(data.status);
      } else if (oldTask?.progress !== undefined) {
        // Si le statut n'est pas mis à jour mais que la progression était déjà présente
        // et n'est pas explicitement modifiée dans 'data', on conserve l'ancienne.
        updateData.progress = oldTask.progress;
      }
      
      // AJOUTÉ: Gère les dates pour éviter la double conversion Timestamp -> Date -> Timestamp
      if (data.startDate) {
        if (typeof (data.startDate as any).toDate === 'function') {
          updateData.startDate = data.startDate;
        } else {
          updateData.startDate = Timestamp.fromDate(new Date(data.startDate as any));
        }
      }
      if (data.dueDate) {
        if (typeof (data.dueDate as any).toDate === 'function') {
          updateData.dueDate = data.dueDate;
        } else {
          updateData.dueDate = Timestamp.fromDate(new Date(data.dueDate as any));
        }
      }

      await updateDoc(taskRef, updateData);

      // MODIFIÉ: Récupère la tâche fraîchement mise à jour depuis Firestore
      const updatedTaskSnap = await getDoc(taskRef);
      const updatedTask = updatedTaskSnap.exists() ? { id: updatedTaskSnap.id, ...updatedTaskSnap.data() } as Task : null;
      
      if (!updatedTask) {
        throw new Error('Failed to retrieve updated task.');
      }

      // Si la tâche est complétée et les assignés existent, distribuer les points XP
      if (oldTask && updatedTask.status === 'done' && oldTask.status !== 'done' && oldTask.assignees && oldTask.assignees.length > 0) {
        await this.distributeCompletionXP(id, oldTask);
      }

      await activityLogService.createLog({
        type: 'task',
        action: updatedTask.status === 'done' ? 'complete' : 'update',
        userId: updatedTask.assignees?.[0]?.id || oldTask?.assignees?.[0]?.id || '',
        userName: updatedTask.assignees?.[0]?.name || oldTask?.assignees?.[0]?.name || '',
        userAvatar: updatedTask.assignees?.[0]?.avatar || oldTask?.assignees?.[0]?.avatar || '',
        targetId: id,
        targetName: updatedTask.title || oldTask?.title || '',
        details: updatedTask.status === 'done'
          ? `a terminé la tâche "${updatedTask.title || oldTask?.title}"`
          : `a mis à jour la tâche "${updatedTask.title || oldTask?.title}"`,
        metadata: {
          status: updatedTask.status,
          progress: updatedTask.progress,
          changes: Object.keys(data).filter(key => key !== 'updatedAt')
        }
      });

      return updatedTask; // Retourne la tâche complète et fraîchement récupérée
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  },

  async distributeCompletionXP(taskId: string, task: Task) {
    try {
      if (!task.assignees || task.assignees.length === 0 || !task.xpReward) {
        return;
      }

      const assigneeCount = task.assignees.length;
      const xpPerAssignee = Math.floor(task.xpReward / assigneeCount);
      
      const leftoverXP = task.xpReward % assigneeCount;

      const assigneeResults = await Promise.all(task.assignees.map(async (assignee, index) => {
        const xpAmount = index === 0 ? xpPerAssignee + leftoverXP : xpPerAssignee;
        
        try {
          const result = await gamificationService.addXP(assignee.id, xpAmount);
          
          await notificationService.createNotification({
            userId: assignee.id,
            type: 'achievement',
            title: 'Tâche terminée',
            message: `Vous avez reçu ${xpAmount} XP pour avoir complété la tâche "${task.title}"`,
            priority: 'medium',
            metadata: {
              taskId: taskId,
              taskTitle: task.title,
              xp: xpAmount,
              sharedWithCount: assigneeCount - 1
            }
          });

          return { userId: assignee.id, xp: xpAmount, success: true, ...result };
        } catch (err) {
          console.error(`Error awarding XP to user ${assignee.id}:`, err);
          return { userId: assignee.id, xp: xpAmount, success: false, error: err };
        }
      }));

      await activityLogService.createLog({
        type: 'achievement',
        action: 'award',
        userId: task.assignees[0].id,
        userName: task.assignees[0].name,
        userAvatar: task.assignees[0].avatar || '',
        targetId: taskId,
        targetName: task.title,
        details: `${assigneeCount} membres ont reçu un total de ${task.xpReward} XP pour avoir complété la tâche "${task.title}"`,
        metadata: {
          taskId,
          assignees: task.assignees.map(a => a.id),
          xpReward: task.xpReward,
          xpPerAssignee
        }
      });

      return assigneeResults;
      
    } catch (error) {
      console.error('Error distributing XP for task completion:', error);
      throw error;
    }
  },

  async deleteTask(id: string) {
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id));
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  },

  async getAllTasks() {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Task[];
    } catch (error) {
      console.error('Error getting all tasks:', error);
      throw error;
    }
  },

  async getTasksByProject(projectId: string) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('projectId', '==', projectId),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Task[];
    } catch (error) {
      console.error('Error getting project tasks:', error);
      throw error;
    }
  },

  async getTasksByStatus(status: Task['status']) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('status', '==', status),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Task[];
    } catch (error) {
      console.error(`Error getting tasks with status ${status}:`, error);
      throw error;
    }
  },

  async getTask(id: string) {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        throw new Error('Tâche introuvable');
      }
      
      return { id: docSnap.id, ...docSnap.data() } as Task;
    } catch (error) {
      console.error('Error getting task:', error);
      throw error;
    }
  },

  async getTasksByAssignee(assigneeId: string) {
    try {
      if (!assigneeId || typeof assigneeId !== 'string') {
        throw new Error('AssigneeId valide requis');
      }

      const q = query(
        collection(db, COLLECTION_NAME),
        where('assignees', 'array-contains', {
          id: assigneeId
        })
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Task[];
    } catch (error) {
      console.error('Error getting assignee tasks:', error);
      return []; // Retourne un tableau vide en cas d'erreur
    }
  },

  async getTasksByMultipleAssignees(assigneeIds: string[]) {
    try {
      if (!Array.isArray(assigneeIds) || assigneeIds.length === 0) {
        throw new Error('Au moins un assigneeId est requis');
      }

      if (!assigneeIds.every(id => typeof id === 'string' && id.length > 0)) {
        throw new Error('Tous les assigneeIds doivent être des chaînes non vides');
      }

      const promises = assigneeIds.map(assigneeId => 
        this.getTasksByAssignee(assigneeId)
      );

      const tasksArrays = await Promise.all(promises);
      
      const uniqueTasks = new Map<string, Task>();
      tasksArrays.flat().forEach(task => {
        uniqueTasks.set(task.id, task);
      });

      return Array.from(uniqueTasks.values());
    } catch (error) {
      console.error('Error getting tasks for multiple assignees:', error);
      throw error;
    }
  },

  async getCompletedTasksCount(memberId: string): Promise<number> {
    try {
      if (!memberId || typeof memberId !== 'string') {
        throw new Error('MemberId valide requis');
      }

      const q = query(
        collection(db, COLLECTION_NAME),
        where('assignees', 'array-contains', {
          id: memberId
        }),
        where('status', '==', 'done')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.length;
    } catch (error) {
      console.error('Error getting completed tasks count:', error);
      return 0;
    }
  }
};

export default taskService;