import { 
  collection, 
  doc, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  getDocs, 
  Timestamp,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface TaskHistoryItem {
  id: string;
  taskId: string;
  action: string;
  description: string;
  userId: string;
  userName: string;
  userAvatar: string;
  timestamp: Timestamp;
  details?: {
    field?: string;
    oldValue?: any;
    newValue?: any;
    type?: 'status' | 'priority' | 'assignee' | 'progress' | 'comment' | 'attachment' | 'checklist' | 'creation' | 'update';
  };
}

export interface CreateHistoryItemParams {
  taskId: string;
  action: string;
  description: string;
  userId: string;
  userName: string;
  userAvatar: string;
  details?: {
    field?: string;
    oldValue?: any;
    newValue?: any;
    type?: 'status' | 'priority' | 'assignee' | 'progress' | 'comment' | 'attachment' | 'checklist' | 'creation' | 'update';
  };
}

class TaskHistoryService {
  private collectionName = 'taskHistory';

  /**
   * Créer un nouvel élément d'historique
   */
  async createHistoryItem(params: CreateHistoryItemParams): Promise<string> {
    try {
      const historyItem = {
        taskId: params.taskId,
        action: params.action,
        description: params.description,
        userId: params.userId,
        userName: params.userName,
        userAvatar: params.userAvatar,
        timestamp: serverTimestamp(),
        details: params.details || {}
      };

      const docRef = await addDoc(collection(db, this.collectionName), historyItem);
      return docRef.id;
    } catch (error) {
      console.error('Error creating history item:', error);
      throw new Error('Erreur lors de la création de l\'élément d\'historique');
    }
  }

  /**
   * Récupérer l'historique d'une tâche
   */
  async getTaskHistory(taskId: string): Promise<TaskHistoryItem[]> {
    try {
      const q = query(
        collection(db, this.collectionName),
        where('taskId', '==', taskId),
        orderBy('timestamp', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const historyItems: TaskHistoryItem[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        historyItems.push({
          id: doc.id,
          taskId: data.taskId,
          action: data.action,
          description: data.description,
          userId: data.userId,
          userName: data.userName,
          userAvatar: data.userAvatar,
          timestamp: data.timestamp,
          details: data.details || {}
        });
      });

      return historyItems;
    } catch (error) {
      console.error('Error fetching task history:', error);
      throw new Error('Erreur lors de la récupération de l\'historique');
    }
  }

  /**
   * Écouter les changements de l'historique d'une tâche en temps réel
   */
  subscribeToTaskHistory(taskId: string, callback: (history: TaskHistoryItem[]) => void) {
    const q = query(
      collection(db, this.collectionName),
      where('taskId', '==', taskId),
      orderBy('timestamp', 'desc')
    );

    return onSnapshot(q, (querySnapshot) => {
      const historyItems: TaskHistoryItem[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        historyItems.push({
          id: doc.id,
          taskId: data.taskId,
          action: data.action,
          description: data.description,
          userId: data.userId,
          userName: data.userName,
          userAvatar: data.userAvatar,
          timestamp: data.timestamp,
          details: data.details || {}
        });
      });

      callback(historyItems);
    });
  }

  /**
   * Créer automatiquement un élément d'historique pour la création d'une tâche
   */
  async logTaskCreation(taskId: string, userId: string, userName: string, userAvatar: string) {
    return this.createHistoryItem({
      taskId,
      action: 'Création',
      description: 'Tâche créée',
      userId,
      userName,
      userAvatar,
      details: {
        type: 'creation'
      }
    });
  }

  /**
   * Créer automatiquement un élément d'historique pour la modification d'une tâche
   */
  async logTaskUpdate(
    taskId: string, 
    userId: string, 
    userName: string, 
    userAvatar: string,
    field: string,
    oldValue: any,
    newValue: any,
    type: 'status' | 'priority' | 'assignee' | 'progress' | 'comment' | 'attachment' | 'checklist' | 'update'
  ) {
    const actionMap = {
      status: 'Changement de statut',
      priority: 'Changement de priorité',
      assignee: 'Modification des assignés',
      progress: 'Mise à jour de la progression',
      comment: 'Commentaire ajouté',
      attachment: 'Pièce jointe ajoutée',
      checklist: 'Modification de la checklist',
      update: 'Mise à jour générale'
    };

    const descriptionMap = {
      status: `Statut changé de ${oldValue} à ${newValue}`,
      priority: `Priorité changée de ${oldValue} à ${newValue}`,
      assignee: `Assignés modifiés`,
      progress: `Progression mise à jour à ${newValue}%`,
      comment: 'Nouveau commentaire ajouté',
      attachment: `Fichier ajouté: ${newValue}`,
      checklist: 'Checklist modifiée',
      update: 'Tâche mise à jour'
    };

    return this.createHistoryItem({
      taskId,
      action: actionMap[type],
      description: descriptionMap[type],
      userId,
      userName,
      userAvatar,
      details: {
        field,
        oldValue,
        newValue,
        type
      }
    });
  }

  /**
   * Créer automatiquement un élément d'historique pour l'ajout d'un commentaire
   */
  async logCommentAdded(
    taskId: string,
    commentId: string,
    userId: string,
    userName: string,
    userAvatar: string,
    commentContent: string
  ) {
    return this.createHistoryItem({
      taskId,
      action: 'Commentaire ajouté',
      description: `Commentaire: "${commentContent.substring(0, 50)}${commentContent.length > 50 ? '...' : ''}"`,
      userId,
      userName,
      userAvatar,
      details: {
        type: 'comment',
        newValue: commentContent
      }
    });
  }

  /**
   * Créer automatiquement un élément d'historique pour l'ajout d'une pièce jointe
   */
  async logAttachmentAdded(
    taskId: string,
    userId: string,
    userName: string,
    userAvatar: string,
    fileName: string
  ) {
    return this.createHistoryItem({
      taskId,
      action: 'Pièce jointe ajoutée',
      description: `Fichier ajouté: ${fileName}`,
      userId,
      userName,
      userAvatar,
      details: {
        type: 'attachment',
        newValue: fileName
      }
    });
  }

  /**
   * Créer automatiquement un élément d'historique pour la modification de la checklist
   */
  async logChecklistUpdate(
    taskId: string,
    userId: string,
    userName: string,
    userAvatar: string,
    itemText: string,
    completed: boolean
  ) {
    const action = completed ? 'Élément de checklist complété' : 'Élément de checklist ajouté';
    const description = completed 
      ? `"${itemText}" marqué comme terminé`
      : `"${itemText}" ajouté à la checklist`;

    return this.createHistoryItem({
      taskId,
      action,
      description,
      userId,
      userName,
      userAvatar,
      details: {
        type: 'checklist',
        newValue: itemText
      }
    });
  }
}

export const taskHistoryService = new TaskHistoryService();
