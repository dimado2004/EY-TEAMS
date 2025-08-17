import React, { useState, useEffect } from 'react';
import { 
  X, 
  Edit2, 
  Calendar, 
  User, 
  Flag, 
  Package, 
  CheckCircle, 
  Clock, 
  MessageSquare, 
  Paperclip, 
  CheckSquare, 
  History,
  ArrowLeft,
  ArrowRight,
  Check
} from 'lucide-react';
import type { Task } from '../../types/task';
import type { Product } from '../../types/product';
import type { TeamMember } from '../../types/team';
import TaskHistory from '../tasks/TaskHistory';

interface TaskForceFullScreenProps {
  task: Task | null;
  products: Product[];
  teamMembers: TeamMember[];
  onClose: () => void;
  onEdit: (task: Task) => void;
  onStatusChange: (task: Task, newStatus: Task['status']) => void;
  getTaskDaysRemaining: (dueDate: any) => number;
}

type TabType = 'details' | 'comments' | 'attachments' | 'checklist' | 'history';

const TaskForceFullScreen: React.FC<TaskForceFullScreenProps> = ({
  task,
  products,
  teamMembers,
  onClose,
  onEdit,
  onStatusChange,
  getTaskDaysRemaining
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('details');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(task?.title || '');

  useEffect(() => {
    if (task) {
      setEditedTitle(task.title);
    }
  }, [task]);

  if (!task) return null;

  const daysRemaining = getTaskDaysRemaining(task.dueDate);
  const product = products.find(p => p.id === task.productId);
  const isOverdue = daysRemaining < 0 && task.status !== 'done';
  const currentUserId = teamMembers.find(m => m.id === task.createdBy)?.id || '';

  // Get the next logical status based on current status
  const getNextStatus = (): Task['status'] | null => {
    switch(task.status) {
      case 'todo': return 'in-progress';
      case 'in-progress': return 'review';
      case 'review': return 'testing';
      case 'testing': return 'approved';
      case 'approved': return 'staging';
      case 'staging': return 'production';
      case 'production': return 'done';
      default: return null;
    }
  };

  const nextStatus = getNextStatus();

  const handleTitleSave = () => {
    if (editedTitle.trim() && editedTitle !== task.title) {
      onEdit({ ...task, title: editedTitle.trim() });
    }
    setIsEditingTitle(false);
  };

  const handleTitleCancel = () => {
    setEditedTitle(task.title);
    setIsEditingTitle(false);
  };

  const handleTitleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const target = e.target as HTMLTextAreaElement;
    target.style.height = 'auto';
    target.style.height = Math.min(target.scrollHeight, 96) + 'px'; // max 6 lines
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 dark:text-red-400';
      case 'medium': return 'text-orange-600 dark:text-orange-400';
      case 'low': return 'text-green-600 dark:text-green-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done': return 'text-green-600 dark:text-green-400';
      case 'in-progress': return 'text-blue-600 dark:text-blue-400';
      case 'review': return 'text-purple-600 dark:text-purple-400';
      case 'testing': return 'text-yellow-600 dark:text-yellow-400';
      case 'approved': return 'text-green-600 dark:text-green-400';
      case 'staging': return 'text-indigo-600 dark:text-indigo-400';
      case 'production': return 'text-blue-600 dark:text-blue-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${
                isOverdue ? 'bg-red-500' :
                task.priority === 'high' ? 'bg-orange-500' : 'bg-green-500'
              }`}></div>
              <span className="text-sm text-gray-500 dark:text-gray-400">Task Force</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {nextStatus && (
              <button
                onClick={() => onStatusChange(task, nextStatus)}
                className="flex items-center gap-2 px-3 py-2 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                title={`Passer à ${nextStatus}`}
              >
                <ArrowRight className="w-4 h-4" />
                <span className="text-sm">Suivant</span>
              </button>
            )}
            
            {task.status !== 'done' && (
              <button
                onClick={() => onStatusChange(task, 'done')}
                className="flex items-center gap-2 px-3 py-2 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                title="Marquer comme terminé"
              >
                <Check className="w-4 h-4" />
                <span className="text-sm">Terminer</span>
              </button>
            )}
            
            <button
              onClick={() => onEdit(task)}
              className="flex items-center gap-2 px-3 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="Modifier"
            >
              <Edit2 className="w-4 h-4" />
              <span className="text-sm">Modifier</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {/* Title Section */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            {isEditingTitle ? (
              <div className="space-y-2">
                <textarea
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  onInput={handleTitleInput}
                  className="task-title task-title-xl font-semibold resize-none overflow-hidden min-h-[2.5rem] max-h-24 w-full bg-transparent border-none outline-none focus:ring-0"
                  style={{
                    wordBreak: 'break-word',
                    overflowWrap: 'break-word'
                  }}
                  autoFocus
                  onBlur={handleTitleSave}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleTitleSave();
                    }
                    if (e.key === 'Escape') {
                      handleTitleCancel();
                    }
                  }}
                />
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span>Appuyez sur Entrée pour sauvegarder, Échap pour annuler</span>
                </div>
              </div>
            ) : (
              <h1 
                className="task-title task-title-xl font-semibold cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 rounded px-2 py-1 -mx-2 transition-colors"
                onClick={() => setIsEditingTitle(true)}
                title="Cliquez pour modifier le titre"
              >
                {task.title}
              </h1>
            )}
            
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <div className="flex items-center gap-2">
                <Flag className={`w-4 h-4 ${getPriorityColor(task.priority)}`} />
                <span className={`text-sm font-medium ${getPriorityColor(task.priority)}`}>
                  {task.priority === 'high' ? 'Haute priorité' : 
                   task.priority === 'medium' ? 'Priorité moyenne' : 'Basse priorité'}
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <CheckCircle className={`w-4 h-4 ${getStatusColor(task.status)}`} />
                <span className={`text-sm font-medium ${getStatusColor(task.status)}`}>
                  {task.status === 'todo' ? 'À faire' :
                   task.status === 'in-progress' ? 'En cours' :
                   task.status === 'review' ? 'En revue' :
                   task.status === 'testing' ? 'En test' :
                   task.status === 'approved' ? 'Approuvé' :
                   task.status === 'staging' ? 'Pré-production' :
                   task.status === 'production' ? 'Production' :
                   task.status === 'done' ? 'Terminé' : task.status}
                </span>
              </div>
              
              {product && (
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">{product.name}</span>
                </div>
              )}
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('details')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'details'
                    ? 'border-red-500 text-red-600 dark:text-red-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Détails
              </button>
              <button
                onClick={() => setActiveTab('comments')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'comments'
                    ? 'border-red-500 text-red-600 dark:text-red-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Commentaires
              </button>
              <button
                onClick={() => setActiveTab('attachments')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'attachments'
                    ? 'border-red-500 text-red-600 dark:text-red-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Pièces jointes
              </button>
              <button
                onClick={() => setActiveTab('checklist')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'checklist'
                    ? 'border-red-500 text-red-600 dark:text-red-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Checklist
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'history'
                    ? 'border-red-500 text-red-600 dark:text-red-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Historique
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === 'details' && (
              <div className="p-6 space-y-6">
                {/* Description */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">Description</h3>
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {task.description || 'Aucune description fournie'}
                  </p>
                </div>

                {/* Progress */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">Progression</h3>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{task.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        task.status === 'done' ? 'bg-green-500' :
                        isOverdue ? 'bg-red-500' :
                        task.priority === 'high' ? 'bg-orange-500' :
                        'bg-blue-500'
                      }`}
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                </div>

                {/* Due Date */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Date d'échéance
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className={`text-lg font-medium ${
                      isOverdue ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'
                    }`}>
                      {new Date(task.dueDate.seconds * 1000).toLocaleDateString('fr-FR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                    {isOverdue && (
                      <span className="px-2 py-1 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 rounded-full text-sm font-medium">
                        {Math.abs(daysRemaining)} jour(s) de retard
                      </span>
                    )}
                    {!isOverdue && daysRemaining <= 3 && (
                      <span className="px-2 py-1 bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300 rounded-full text-sm font-medium">
                        {daysRemaining} jour(s) restant(s)
                      </span>
                    )}
                  </div>
                </div>

                {/* Assignees */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Assignés ({task.assignees.length})
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {task.assignees.map((assignee, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <img
                          src={assignee.avatar}
                          alt={assignee.name}
                          className="w-8 h-8 rounded-full"
                        />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {assignee.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'comments' && (
              <div className="p-6">
                <div className="text-center py-8">
                  <MessageSquare className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">Fonctionnalité de commentaires à venir</p>
                </div>
              </div>
            )}

            {activeTab === 'attachments' && (
              <div className="p-6">
                <div className="text-center py-8">
                  <Paperclip className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">Fonctionnalité de pièces jointes à venir</p>
                </div>
              </div>
            )}

            {activeTab === 'checklist' && (
              <div className="p-6">
                <div className="text-center py-8">
                  <CheckSquare className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">Fonctionnalité de checklist à venir</p>
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="p-6">
                <TaskHistory 
                  task={task}
                  teamMembers={teamMembers}
                  currentUserId={currentUserId}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskForceFullScreen;
