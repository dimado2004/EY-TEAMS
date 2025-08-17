import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  User, 
  Edit, 
  Check, 
  MessageSquare, 
  Paperclip, 
  Flag, 
  Calendar,
  ArrowRight,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Download,
  Upload
} from 'lucide-react';
import { Timestamp } from 'firebase/firestore';
import type { Task } from '../../types/task';
import type { TeamMember } from '../../types/team';
import { taskHistoryService, type TaskHistoryItem } from '../../services/taskHistoryService';



interface TaskHistoryProps {
  task: Task;
  teamMembers: TeamMember[];
  currentUserId: string;
}

const TaskHistory: React.FC<TaskHistoryProps> = ({
  task,
  teamMembers,
  currentUserId
}) => {
  const [history, setHistory] = useState<TaskHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'status' | 'priority' | 'assignee' | 'progress' | 'comment' | 'attachment' | 'checklist' | 'creation' | 'update'>('all');

  // Charger l'historique depuis Firebase
  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        const historyData = await taskHistoryService.getTaskHistory(task.id);
        setHistory(historyData);
      } catch (error) {
        console.error('Error loading task history:', error);
        // En cas d'erreur, on peut afficher un message ou utiliser des données par défaut
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();

    // S'abonner aux changements en temps réel
    const unsubscribe = taskHistoryService.subscribeToTaskHistory(task.id, (historyData) => {
      setHistory(historyData);
    });

    return () => unsubscribe();
  }, [task.id]);

  const getActionIcon = (action: string, type?: string) => {
    switch (type) {
      case 'status':
        return <ArrowRight className="w-4 h-4 text-blue-500" />;
      case 'priority':
        return <Flag className="w-4 h-4 text-orange-500" />;
      case 'assignee':
        return <User className="w-4 h-4 text-green-500" />;
      case 'progress':
        return <Check className="w-4 h-4 text-purple-500" />;
      case 'comment':
        return <MessageSquare className="w-4 h-4 text-indigo-500" />;
      case 'attachment':
        return <Paperclip className="w-4 h-4 text-gray-500" />;
      case 'checklist':
        return <Check className="w-4 h-4 text-green-500" />;
      case 'creation':
        return <Plus className="w-4 h-4 text-purple-500" />;
      case 'update':
        return <Edit className="w-4 h-4 text-teal-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getActionColor = (type?: string) => {
    switch (type) {
      case 'status':
        return 'border-l-blue-500 bg-blue-50 dark:bg-blue-900/20';
      case 'priority':
        return 'border-l-orange-500 bg-orange-50 dark:bg-orange-900/20';
      case 'assignee':
        return 'border-l-green-500 bg-green-50 dark:bg-green-900/20';
      case 'progress':
        return 'border-l-purple-500 bg-purple-50 dark:bg-purple-900/20';
      case 'comment':
        return 'border-l-indigo-500 bg-indigo-50 dark:bg-indigo-900/20';
      case 'attachment':
        return 'border-l-gray-500 bg-gray-50 dark:bg-gray-800';
      case 'checklist':
        return 'border-l-green-500 bg-green-50 dark:bg-green-900/20';
      case 'creation':
        return 'border-l-purple-500 bg-purple-50 dark:bg-purple-900/20';
      case 'update':
        return 'border-l-teal-500 bg-teal-50 dark:bg-teal-900/20';
      default:
        return 'border-l-gray-500 bg-gray-50 dark:bg-gray-800';
    }
  };

  const filteredHistory = history.filter(item => 
    filter === 'all' || item.details?.type === filter
  );

  const formatTimestamp = (timestamp: Timestamp) => {
    const date = timestamp.toDate();
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Il y a quelques minutes';
    } else if (diffInHours < 24) {
      return `Il y a ${diffInHours} heure${diffInHours > 1 ? 's' : ''}`;
    } else {
      return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filtres */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            filter === 'all'
              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          Toutes
        </button>
        <button
          onClick={() => setFilter('status')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            filter === 'status'
              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          Statuts
        </button>
        <button
          onClick={() => setFilter('priority')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            filter === 'priority'
              ? 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          Priorités
        </button>
        <button
          onClick={() => setFilter('assignee')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            filter === 'assignee'
              ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          Assignés
        </button>
        <button
          onClick={() => setFilter('progress')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            filter === 'progress'
              ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          Progression
        </button>
        <button
          onClick={() => setFilter('comment')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            filter === 'comment'
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          Commentaires
        </button>
        <button
          onClick={() => setFilter('attachment')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            filter === 'attachment'
              ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          Pièces jointes
        </button>
        <button
          onClick={() => setFilter('checklist')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            filter === 'checklist'
              ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          Checklist
        </button>
        <button
          onClick={() => setFilter('creation')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            filter === 'creation'
              ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          Création
        </button>
        <button
          onClick={() => setFilter('update')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            filter === 'update'
              ? 'bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          Modifications
        </button>
      </div>

      {/* Historique */}
      <div className="space-y-4">
        {filteredHistory.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Aucun historique disponible</p>
          </div>
        ) : (
          filteredHistory.map((item) => (
            <div
              key={item.id}
              className={`border-l-4 pl-4 py-3 rounded-r-lg ${getActionColor(item.details?.type)}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-1">
                  {getActionIcon(item.action, item.details?.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                      {item.action}
                    </h4>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {formatTimestamp(item.timestamp)}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                    {item.description}
                  </p>
                  
                  <div className="flex items-center gap-2">
                    <img
                      src={item.userAvatar}
                      alt={item.userName}
                      className="w-5 h-5 rounded-full"
                    />
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {item.userName}
                    </span>
                  </div>
                  
                  {/* Détails supplémentaires */}
                  {item.details?.oldValue && item.details?.newValue && (
                    <div className="mt-2 p-2 bg-white dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-gray-500 dark:text-gray-400">De:</span>
                        <span className="font-medium text-gray-700 dark:text-gray-300">
                          {item.details.oldValue}
                        </span>
                        <ArrowRight className="w-3 h-3 text-gray-400" />
                        <span className="text-gray-500 dark:text-gray-400">À:</span>
                        <span className="font-medium text-gray-700 dark:text-gray-300">
                          {item.details.newValue}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TaskHistory;
