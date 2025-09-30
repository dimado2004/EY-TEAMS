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
import { sprintService } from './sprintService';
import type { Task } from '../types/task';
import { activityLogService } from './activityLogService';

const COLLECTION_NAME = 'tasks';

// Helper sécurisé pour convertir en Firestore Timestamp.
// Retourne `Timestamp` si possible, sinon `null` (préférable à "Invalid Date" pour Firestore).
function safeTimestamp(value: any): Timestamp | null {
  if (value === undefined || value === null || value === '') return null;
  if (value instanceof Timestamp) return value;
  const d = new Date(value as any);
  return Number.isNaN(d.getTime()) ? null : Timestamp.fromDate(d);
}

// Fonction utilitaire pour obtenir la progression basée sur le statut
// CENTRALISÉE ici pour garantir la cohérence
export const getProgressForStatus = (status: Task['status']): number => {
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
        // <-- conversion sécurisée des dates (évite les "Invalid Date" envoyés à Firestore)
        startDate: safeTimestamp(data.startDate),
        dueDate: safeTimestamp(data.dueDate),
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

  async updateTask(taskId: string, data: Partial<Task>): Promise<Task> {
    try {
      const taskRef = doc(db, COLLECTION_NAME, taskId);
      const taskSnap = await getDoc(taskRef);
      
      if (!taskSnap.exists()) {
        throw new Error('Task not found');
      }

      const currentTask = { id: taskId, ...taskSnap.data() } as Task;
      
      // Préparer les données de mise à jour avec la progression calculée
      const progress = data.status ? getProgressForStatus(data.status) : (data.progress ?? currentTask.progress);
      
      // Conversion conditionnelle des dates pour éviter d'envoyer des valeurs invalides à Firestore
      const updateData: Partial<Task> & { updatedAt: Timestamp } = {
        ...data,
        ...(data.startDate !== undefined ? { startDate: safeTimestamp(data.startDate) } : {}),
        ...(data.dueDate !== undefined ? { dueDate: safeTimestamp(data.dueDate) } : {}),
        progress,
        updatedAt: Timestamp.now()
      };

      // Mettre à jour la tâche
      await updateDoc(taskRef, updateData);

      // Récupérer les sprintIds pour la synchronisation
      const currentSprintId = currentTask.metadata?.sprintId;
      const newSprintId = data.metadata?.sprintId;

      // Mettre à jour la progression du sprint si la tâche est/était dans un sprint
      if (currentSprintId) {
        await sprintService.updateSprintProgress(currentSprintId);
      }
      // Si le sprint a changé, mettre à jour la progression du nouveau sprint aussi
      if (newSprintId && newSprintId !== currentSprintId) {
        await sprintService.updateSprintProgress(newSprintId);
      }

      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'task',
        action: data.status === 'done' ? 'complete' : 'update',
        userId: currentTask.assignees?.[0]?.id || '',
        userName: currentTask.assignees?.[0]?.name || '',
        userAvatar: currentTask.assignees?.[0]?.avatar || '',
        targetId: taskId,
        targetName: currentTask.title,
        details: data.status === 'done'
          ? `a terminé la tâche "${currentTask.title}"`
          : `a mis à jour la tâche "${currentTask.title}"`,
        metadata: {
          status: data.status || currentTask.status,
          progress,
          changes: Object.keys(data).filter(key => key !== 'updatedAt')
        }
      });

      // Retourner la tâche mise à jour
      const updatedTask: Task = {
        ...currentTask,
        ...updateData,
        progress,
        id: taskId
      };

      return updatedTask;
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
        (this as any).getTasksByAssignee(assigneeId)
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