import React, { useState, useEffect } from 'react';
import { X, Calendar, User, Flag, Package, Clock, Plus, Zap, Search, Check, Paperclip, MessageSquare } from 'lucide-react';
import { Timestamp } from 'firebase/firestore';
import type { Task } from '../../types/task';
import type { Product } from '../../types/product';
import type { TeamMember } from '../../types/team';
import { TASK_STATUS_LABELS } from '../../types/task';
import TaskChecklist from '../tasks/TaskChecklist';
import TaskAttachments from '../tasks/TaskAttachments';
import TaskComments from '../tasks/TaskComments';
import { fileUploadService } from '../../services/fileUploadService';

interface CreateTaskModalProps {
  onClose: () => void;
  onSubmit: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  loading?: boolean;
  projectId: string;
  teamMembers: TeamMember[];
  products: Product[];
  isUrgent?: boolean; // Flag to indicate if this is an urgent task
}

const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
  onClose,
  onSubmit,
  loading,
  projectId,
  teamMembers,
  products,
  isUrgent = false
}) => {
  // Set default values with high priority and in-progress status for urgent tasks
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignees: [] as {
      id: string;
      name: string;
      avatar: string;
      role: string;
    }[],
    productId: '',
    status: isUrgent ? 'in-progress' as Task['status'] : 'todo' as Task['status'],
    priority: isUrgent ? 'high' as Task['priority'] : 'medium' as Task['priority'],
    startDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    dependencies: [] as string[],
    xpReward: isUrgent ? 150 : 100, // Higher reward for urgent tasks
    progress: isUrgent ? 0 : 0,
    estimatedHours: 0,
    tags: isUrgent ? ['urgent'] as string[] : [] as string[],
    attachments: [] as { name: string; url: string; type: string; size?: number; uploadedAt?: any }[],
    checklist: [] as { id: string; text: string; completed: boolean; completedAt?: any; completedBy?: { id: string; name: string } }[],
    comments: [] as {
      id: string;
      userId: string;
      userName: string;
      userAvatar: string;
      content: string;
      timestamp: Timestamp;
      mentions?: string[];
      replyTo?: string;
    }[]
  });
  
  // Add state for assignee search
  const [assigneeSearch, setAssigneeSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'details' | 'checklist' | 'attachments' | 'comments'>('details');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const startDate = new Date(formData.startDate);
    const dueDate = new Date(formData.dueDate)    

    if (isNaN(startDate.getTime()) || isNaN(dueDate.getTime())) {
  alert("Veuillez saisir des dates valides pour début et fin.");
  return;
}

if (dueDate < startDate) {
  alert("La date de fin doit être postérieure à la date de début");
  return;
}

    if (dueDate < startDate) {
      alert('La date de fin doit être postérieure à la date de début');
      return;
    }

    try {

      console.log (startDate)
      console.log (dueDate)
     
      await onSubmit({
        ...formData,
        projectId,
        startDate: Timestamp.fromDate(startDate),
        dueDate: Timestamp.fromDate(dueDate)
      });


      onClose();
    } catch (error) {
      console.error('Error creating task:', error);
      alert('Erreur lors de la création de la tâche');
    }
  };

  const handleFileUpload = async (file: File): Promise<string> => {
    // Valider le fichier
    const validation = fileUploadService.validateFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    // Upload le fichier
    return await fileUploadService.uploadFile(file);
  };

  const handleAssigneeChange = (memberId: string) => {
    const member = teamMembers.find(m => m.id === memberId);
    if (!member) return;

    const isAlreadyAssigned = formData.assignees.some(a => a.id === memberId);
    
    if (isAlreadyAssigned) {
      setFormData({
        ...formData,
        assignees: formData.assignees.filter(a => a.id !== memberId)
      });
    } else {
      setFormData({
        ...formData,
        assignees: [...formData.assignees, {
          id: member.id,
          name: member.name,
          avatar: member.avatar || '',
          role: member.role || 'member'
        }]
      });
    }
  };

  // Set a default due date for urgent tasks (3 days from now)
  useEffect(() => {
    if (isUrgent) {
      const urgentDueDate = new Date();
      urgentDueDate.setDate(urgentDueDate.getDate() + 3);
      setFormData(prev => ({
        ...prev,
        dueDate: urgentDueDate.toISOString().split('T')[0]
      }));
    }
  }, [isUrgent]);

  // Filter team members based on search
  const filteredTeamMembers = teamMembers.filter(member => {
    if (!assigneeSearch) return true;
    
    const search = assigneeSearch.toLowerCase();
    return (
      member.name.toLowerCase().includes(search) || 
      member.role.toLowerCase().includes(search) ||
      member.email?.toLowerCase().includes(search) ||
      member.id.toLowerCase().includes(search)
    );
  });

  // Highlight search terms in member names
  const highlightSearchTerm = (text: string, searchTerm: string) => {
    if (!searchTerm) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<mark class="bg-yellow-200 dark:bg-yellow-800 px-1 rounded">$1</mark>');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            {isUrgent && <Zap className="w-5 h-5 text-red-500 dark:text-red-400" />}
            {isUrgent ? 'Nouvelle tâche urgente' : 'Nouvelle tâche'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Titre de la tâche
            </label>
            <textarea
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white resize-none"
              style={{ 
                wordBreak: 'break-word',
                overflowWrap: 'break-word'
              }}
              placeholder="Entrez le titre de la tâche..."
              maxLength={200}
              required
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = Math.min(target.scrollHeight, 80) + 'px';
              }}
            />
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {formData.title.length}/200 caractères
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  Produit concerné
                </div>
              </label>
              <select
                value={formData.productId}
                onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                required
              >
                <option value="">Sélectionner un produit</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <div className="flex items-center gap-2">
                  <Flag className="w-4 h-4" />
                  Priorité
                </div>
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as Task['priority'] })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                required
                disabled={isUrgent} // Disable for urgent tasks
              >
                <option value="low">Basse</option>
                <option value="medium">Moyenne</option>
                <option value="high">Haute</option>
              </select>
              {isUrgent && (
                <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                  Les tâches urgentes ont toujours une priorité haute
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Statut
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as Task['status'] })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              required
            >
              {Object.entries(TASK_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Assignés
              </div>
            </label>
            
            {/* Assignee search input */}
            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un membre..."
                value={assigneeSearch}
                onChange={(e) => setAssigneeSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
              {assigneeSearch && (
                <button
                  type="button"
                  onClick={() => setAssigneeSearch('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            
            {/* Selected assignees count */}
            {formData.assignees.length > 0 && (
              <div className="mb-2 text-sm text-blue-600 dark:text-blue-400">
                {formData.assignees.length} membre{formData.assignees.length > 1 ? 's' : ''} sélectionné{formData.assignees.length > 1 ? 's' : ''}
              </div>
            )}
            
            {/* Team members list */}
            <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
              {filteredTeamMembers.length > 0 ? (
                filteredTeamMembers.map((member) => (
                  <label 
                    key={member.id} 
                    className="flex items-center p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg cursor-pointer border-b border-gray-100 dark:border-gray-800 last:border-b-0"
                  >
                    <input
                      type="checkbox"
                      checked={formData.assignees.some(a => a.id === member.id)}
                      onChange={() => handleAssigneeChange(member.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700"
                    />
                    <div className="ml-3 flex items-center flex-1">
                      <img 
                        src={member.avatar}
                        alt={member.name}
                        className="w-6 h-6 rounded-full mr-2"
                      />
                      <div>
                        <span 
                          className="block text-sm text-gray-900 dark:text-white"
                          dangerouslySetInnerHTML={{ __html: highlightSearchTerm(member.name, assigneeSearch) }}
                        />
                        <span className="block text-xs text-gray-500 dark:text-gray-400">{member.role || 'member'}</span>
                      </div>
                    </div>
                  </label>
                ))
              ) : (
                <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                  Aucun membre ne correspond à votre recherche
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Date de début
                </div>
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Date d'échéance
                </div>
              </label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                required
              />
              {isUrgent && (
                <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                  Les tâches urgentes devraient avoir une échéance rapprochée
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Heures estimées
                </div>
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={formData.estimatedHours}
                onChange={(e) => setFormData({ ...formData, estimatedHours: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Points XP
              </label>
              <input
                type="number"
                min="0"
                step="50"
                value={formData.xpReward}
                onChange={(e) => setFormData({ ...formData, xpReward: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
          </div>

          {/* Onglets pour checklist et pièces jointes */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <div className="flex space-x-1 mb-4">
              <button
                type="button"
                onClick={() => setActiveTab('details')}
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === 'details'
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Détails
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('checklist')}
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === 'checklist'
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <div className="flex items-center gap-1">
                  <Check className="w-4 h-4" />
                  Checklist
                </div>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('attachments')}
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === 'attachments'
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <div className="flex items-center gap-1">
                  <Paperclip className="w-4 h-4" />
                  Pièces jointes
                </div>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('comments')}
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === 'comments'
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <div className="flex items-center gap-1">
                  <MessageSquare className="w-4 h-4" />
                  Commentaires
                </div>
              </button>
            </div>

            {/* Contenu des onglets */}
            {activeTab === 'checklist' && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <TaskChecklist
                  checklist={formData.checklist}
                  onChange={(checklist) => setFormData({ ...formData, checklist })}
                  readOnly={false}
                />
              </div>
            )}

            {activeTab === 'attachments' && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <TaskAttachments
                  attachments={formData.attachments}
                  onChange={(attachments) => setFormData({ ...formData, attachments })}
                  readOnly={false}
                  onUpload={handleFileUpload}
                />
              </div>
            )}

            {activeTab === 'comments' && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <TaskComments
                  comments={formData.comments}
                  onChange={(comments) => setFormData({ ...formData, comments })}
                  currentUserId="current-user-id" // À adapter selon votre contexte d'auth
                  currentUserName="Utilisateur actuel" // À adapter selon votre contexte d'auth
                  currentUserAvatar="https://cdn1.vc4a.com/media/2017/06/eyone-logo.png" // À adapter selon votre contexte d'auth
                  teamMembers={teamMembers}
                  readOnly={false}
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              className={`px-4 py-2 text-white rounded-lg flex items-center gap-2 disabled:opacity-50 ${
                isUrgent 
                  ? 'bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-600'
                  : 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600'
              }`}
              disabled={loading}
            >
              {loading ? (
                'Création...'
              ) : (
                <>
                  {isUrgent ? <Zap className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  {isUrgent ? 'Créer tâche urgente' : 'Créer la tâche'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTaskModal;