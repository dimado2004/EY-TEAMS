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

export const taskService = {
  async createTask(data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) {
    try {
      const taskData = {
        ...data,
        startDate: Timestamp.fromDate(new Date(data.startDate)),
        dueDate: Timestamp.fromDate(new Date(data.dueDate)),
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
          productId: newTask.productId
        }
      });

      return newTask;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  },

  async updateTask(id: string, data: Partial<Task>) {
    try {
      // Get current task to check if we need to distribute XP
      const taskRef = doc(db, COLLECTION_NAME, id);
      const taskSnap = await getDoc(taskRef);
      const oldTask = taskSnap.exists() ? { id: taskSnap.id, ...taskSnap.data() } as Task : null;
      
      const updateData = {
        ...data,
        updatedAt: Timestamp.now()
      };

      if (data.startDate) {
        updateData.startDate = Timestamp.fromDate(new Date(data.startDate));
      }
      if (data.dueDate) {
        updateData.dueDate = Timestamp.fromDate(new Date(data.dueDate));
      }

      await updateDoc(doc(db, COLLECTION_NAME, id), updateData);
      const updatedTask = { id, ...updateData };

      // If task is completed and assignees exist, distribute XP points
      if (oldTask && data.status === 'done' && oldTask.status !== 'done' && oldTask.assignees && oldTask.assignees.length > 0) {
        await this.distributeCompletionXP(id, oldTask);
      }

      // Créer le log d'activité
      await activityLogService.createLog({
        type: 'task',
        action: data.status === 'done' ? 'complete' : 'update',
        userId: data.assignees?.[0]?.id || '',
        userName: data.assignees?.[0]?.name || '',
        userAvatar: data.assignees?.[0]?.avatar || '',
        targetId: id,
        targetName: data.title || '',
        details: data.status === 'done' 
          ? `a terminé la tâche "${data.title}"`
          : `a mis à jour la tâche "${data.title}"`,
        metadata: {
          status: data.status,
          progress: data.progress,
          changes: Object.keys(data).filter(key => key !== 'updatedAt')
        }
      });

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

      // Calculate XP per assignee (distribute evenly)
      const assigneeCount = task.assignees.length;
      const xpPerAssignee = Math.floor(task.xpReward / assigneeCount);
      
      // If there are leftovers, first assignee gets them
      const leftoverXP = task.xpReward % assigneeCount;

      // Distribute XP to all assignees
      const assigneeResults = await Promise.all(task.assignees.map(async (assignee, index) => {
        // First assignee gets the leftover XP
        const xpAmount = index === 0 ? xpPerAssignee + leftoverXP : xpPerAssignee;
        
        try {
          // Add XP to the user
          const result = await gamificationService.addXP(assignee.id, xpAmount);
          
          // Create notification for the user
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

      // Create activity log for XP distribution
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
      console.error('Error getting tasks:', error);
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
      // Validation de l'assigneeId
      if (!assigneeId || typeof assigneeId !== 'string') {
        throw new Error('AssigneeId valide requis');
      }

      // Utiliser la requête Firebase pour les tableaux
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
      throw error;
    }
  },

  async getTasksByMultipleAssignees(assigneeIds: string[]) {
    try {
      // Validation des assigneeIds
      if (!Array.isArray(assigneeIds) || assigneeIds.length === 0) {
        throw new Error('Au moins un assigneeId est requis');
      }

      if (!assigneeIds.every(id => typeof id === 'string' && id.length > 0)) {
        throw new Error('Tous les assigneeIds doivent être des chaînes non vides');
      }

      // Récupérer toutes les tâches où au moins un des assignés est présent
      const promises = assigneeIds.map(assigneeId => 
        this.getTasksByAssignee(assigneeId)
      );

      const tasksArrays = await Promise.all(promises);
      
      // Fusionner et dédupliquer les résultats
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
      // Validation de l'memberId
      if (!memberId || typeof memberId !== 'string') {
        throw new Error('MemberId valide requis');
      }

      // Utiliser la requête Firebase pour les tableaux et filtrer par status 'done'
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
      // En cas d'erreur, on retourne 0 pour éviter de bloquer le chargement de la page
      return 0;
    }
  }
};

export default taskService;