import React, { useState } from 'react';
import { 
  X, 
  Edit, 
  Save, 
  Calendar, 
  User, 
  Flag, 
  Package, 
  Clock, 
  Check,
  Paperclip,
  MessageSquare,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
  History
} from 'lucide-react';
import type { Task } from '../../types/task';
import type { TeamMember } from '../../types/team';
import type { Product } from '../../types/product';
import { TASK_STATUS_LABELS, TASK_STATUS_COLORS } from '../../types/task';
import TaskChecklist from './TaskChecklist';
import TaskAttachments from './TaskAttachments';
import TaskComments from './TaskComments';
import TaskHistory from './TaskHistory';
import { fileUploadService } from '../../services/fileUploadService';

interface TaskFullScreenProps {
  task: Task;
  teamMembers: TeamMember[];
  products: Product[];
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar: string;
  onClose: () => void;
  onUpdate: (taskId: string, taskData: Partial<Task>) => Promise<void>;
  loading?: boolean;
}

const TaskFullScreen: React.FC<TaskFullScreenProps> = ({
  task,
  teamMembers,
  products,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  onClose,
  onUpdate,
  loading = false
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    progress: task.progress || 0,
    estimatedHours: task.estimatedHours || 0,
    checklist: task.checklist || [],
    attachments: task.attachments || [],
    comments: task.comments || []
  });
  const [activeTab, setActiveTab] = useState<'overview' | 'checklist' | 'attachments' | 'comments' | 'history'>('overview');

  const handleSave = async () => {
    try {
      await onUpdate(task.id, formData);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating task:', error);
      alert('Erreur lors de la mise à jour de la tâche');
    }
  };

  const handleFileUpload = async (file: File): Promise<string> => {
    const validation = fileUploadService.validateFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }
    return await fileUploadService.uploadFile(file);
  };

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20';
      case 'high': return 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20';
      case 'medium': return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20';
      case 'low': return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20';
      default: return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700';
    }
  };

  const getPriorityIcon = (priority: Task['priority']) => {
    switch (priority) {
      case 'urgent': return '🔥';
      case 'high': return '⚡';
      case 'medium': return '📌';
      case 'low': return '📝';
      default: return '📋';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-900 rounded-lg w-full max-w-7xl h-[95vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div>
              {isEditing ? (
                <textarea
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="text-xl font-semibold text-gray-900 dark:text-white bg-transparent border border-gray-300 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500 rounded px-3 py-2 resize-none overflow-hidden min-h-[2.5rem] max-h-24 w-full"
                  style={{ 
                    wordBreak: 'break-word',
                    overflowWrap: 'break-word'
                  }}
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement;
                    target.style.height = 'auto';
                    target.style.height = Math.min(target.scrollHeight, 96) + 'px';
                  }}
                />
              ) : (
                <h1 className="task-title task-title-xl font-semibold">
                  {task.title}
                </h1>
              )}
              <div className="flex items-center gap-2 mt-1">
                <span className={`px-2 py-1 text-xs rounded-full ${TASK_STATUS_COLORS[task.status].bg} ${TASK_STATUS_COLORS[task.status].text}`}>
                  {TASK_STATUS_LABELS[task.status]}
                </span>
                <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(task.priority)}`}>
                  {getPriorityIcon(task.priority)} {task.priority}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                >
                  Annuler
                </button>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Enregistrer
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <Edit className="w-4 h-4" />
                Modifier
              </button>
            )}
          </div>
        </div>

        {/* Navigation des onglets */}
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'overview'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              Vue d'ensemble
            </button>
            <button
              onClick={() => setActiveTab('checklist')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'checklist'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-1">
                <Check className="w-4 h-4" />
                Checklist
              </div>
            </button>
            <button
              onClick={() => setActiveTab('attachments')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'attachments'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-1">
                <Paperclip className="w-4 h-4" />
                Pièces jointes
              </div>
            </button>
            <button
              onClick={() => setActiveTab('comments')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'comments'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-1">
                <MessageSquare className="w-4 h-4" />
                Commentaires
              </div>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'history'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-1">
                <History className="w-4 h-4" />
                Historique
              </div>
            </button>
          </nav>
        </div>

        {/* Contenu principal */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Colonne gauche - Informations principales */}
              <div className="space-y-6">
                {/* Description */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                    Description
                  </h3>
                  {isEditing ? (
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      rows={6}
                    />
                  ) : (
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                        {task.description}
                      </p>
                    </div>
                  )}
                </div>

                {/* Progression */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                    Progression
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                      <span>0%</span>
                      <span>{isEditing ? formData.progress : task.progress}%</span>
                      <span>100%</span>
                    </div>
                    {isEditing ? (
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={formData.progress}
                        onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) })}
                        className="w-full"
                      />
                    ) : (
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full transition-all"
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Colonne droite - Métadonnées */}
              <div className="space-y-6">
                {/* Assignés */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Assignés
                    </div>
                  </h3>
                  <div className="space-y-2">
                    {task.assignees?.map((assignee) => (
                      <div key={assignee.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <img
                          src={assignee.avatar}
                          alt={assignee.name}
                          className="w-8 h-8 rounded-full"
                        />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {assignee.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {assignee.role}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dates */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Dates
                    </div>
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Début</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {task.startDate.toDate().toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                    <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Échéance</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {task.dueDate.toDate().toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Métriques */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Métriques
                    </div>
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-center">
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {isEditing ? formData.estimatedHours : task.estimatedHours || 0}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Heures estimées</p>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-center">
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {task.xpReward}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Points XP</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'checklist' && (
            <TaskChecklist
              checklist={formData.checklist}
              onChange={(checklist) => setFormData({ ...formData, checklist })}
              currentUserId={currentUserId}
              currentUserName={currentUserName}
              readOnly={!isEditing}
            />
          )}

          {activeTab === 'attachments' && (
            <TaskAttachments
              attachments={formData.attachments}
              onChange={(attachments) => setFormData({ ...formData, attachments })}
              readOnly={!isEditing}
              onUpload={isEditing ? handleFileUpload : undefined}
            />
          )}

          {activeTab === 'comments' && (
            <TaskComments
              comments={formData.comments}
              onChange={(comments) => setFormData({ ...formData, comments })}
              currentUserId={currentUserId}
              currentUserName={currentUserName}
              currentUserAvatar={currentUserAvatar}
              teamMembers={teamMembers}
              readOnly={false}
            />
          )}

          {activeTab === 'history' && (
            <TaskHistory
              task={task}
              teamMembers={teamMembers}
              currentUserId={currentUserId}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskFullScreen;
