import React, { useState } from 'react';
import { X, Calendar, Check, Info, Rocket, AlertCircle } from 'lucide-react';
import type { Deployment } from '../../../types/deployment';
import type { Product } from '../../../types/product';
import type { Task } from '../../../types/task';
import { deploymentService } from '../../../services/deploymentService';
import { Timestamp } from 'firebase/firestore';

interface CreateDeploymentModalProps {
  onClose: () => void;
  onSubmit: (data: Omit<Deployment, 'id' | 'history' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  products: Product[];
  readyTasks: Task[];
  deploymentEnvironments: Array<{ id: string; name: string }>;
}

const CreateDeploymentModal: React.FC<CreateDeploymentModalProps> = ({
  onClose,
  onSubmit,
  products,
  readyTasks,
  deploymentEnvironments
}) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Omit<Deployment, 'id' | 'history' | 'createdAt' | 'updatedAt'>>({
    name: '',
    description: '',
    productId: '',
    tasks: [],
    status: 'planned',
    environment: 'staging',
    version: '1.0.0',
    scheduledDate: Timestamp.now(),
    createdBy: '',
    approvedBy: [],
    checklist: deploymentService.getDefaultChecklist(),
    rollbackPlan: ''
  });

  // État pour gérer la sélection des tâches
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const [scheduledDateTime, setScheduledDateTime] = useState({
    date: new Date().toISOString().split('T')[0],
    time: '10:00'
  });
  
  // État pour l'approbateur
  const [approver, setApprover] = useState('');

  // Gérer les tâches sélectionnées
  const handleTaskSelection = (taskId: string) => {
    if (selectedTaskIds.includes(taskId)) {
      setSelectedTaskIds(selectedTaskIds.filter(id => id !== taskId));
    } else {
      setSelectedTaskIds([...selectedTaskIds, taskId]);
    }
  };

  // Ajouter un approbateur
  const handleAddApprover = () => {
    if (approver && !formData.approvedBy?.includes(approver)) {
      setFormData({
        ...formData,
        approvedBy: [...(formData.approvedBy || []), approver]
      });
      setApprover('');
    }
  };

  // Compléter les données basées sur les sélections
  const prepareSubmission = () => {
    // Créer un tableau de tâches au format attendu
    const selectedTasks = readyTasks
      .filter(task => selectedTaskIds.includes(task.id))
      .map(task => ({
        taskId: task.id,
        title: task.title,
        priority: task.priority
      }));
    
    // Convertir la date et l'heure en timestamp
    const [year, month, day] = scheduledDateTime.date.split('-').map(Number);
    const [hours, minutes] = scheduledDateTime.time.split(':').map(Number);
    const scheduledDate = new Date(year, month - 1, day, hours, minutes);
    
    setFormData(prev => ({
      ...prev,
      tasks: selectedTasks,
      scheduledDate: Timestamp.fromDate(scheduledDate)
    }));
  };

  // Validation des étapes
  const validateStep = () => {
    if (step === 1) {
      return formData.name.trim() !== '' && 
             formData.productId.trim() !== '' &&
             formData.version.trim() !== '';
    }
    
    if (step === 2) {
      return selectedTaskIds.length > 0;
    }
    
    if (step === 3) {
      // Valider la date et le rollback plan
      return scheduledDateTime.date !== '' && 
             scheduledDateTime.time !== '' &&
             formData.rollbackPlan.trim() !== '';
    }
    
    return true;
  };

  const nextStep = () => {
    if (step === 3) {
      prepareSubmission();
    }
    setStep(step + 1);
  };

  const previousStep = () => {
    setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    prepareSubmission();
    await onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-3 md:p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 md:p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">
                Nouveau déploiement
              </h2>
              <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mt-1">
                Étape {step} sur 4: {
                  step === 1 ? 'Informations de base' :
                  step === 2 ? 'Sélection des tâches' :
                  step === 3 ? 'Planification' :
                  'Vérification finale'
                }
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* Barre de progression */}
          <div className="mt-4 relative">
            <div className="overflow-hidden h-2 text-xs flex bg-gray-200 dark:bg-gray-700 rounded-full">
              <div
                style={{ width: `${(step / 4) * 100}%` }}
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-teal-500"
              ></div>
            </div>
          </div>
        </div>

        {/* Contenu des étapes */}
        <div className="p-4 md:p-6">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nom du déploiement
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Déploiement v1.2 - Nouvelles fonctionnalités"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white text-sm"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Produit
                </label>
                <select
                  value={formData.productId}
                  onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white text-sm"
                  required
                >
                  <option value="">Sélectionner un produit</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>{product.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Environnement
                  </label>
                  <select
                    value={formData.environment}
                    onChange={(e) => setFormData({ ...formData, environment: e.target.value as 'staging' | 'production' })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white text-sm"
                    required
                  >
                    {deploymentEnvironments.map((env) => (
                      <option key={env.id} value={env.id}>{env.name}</option>
                    ))}
                  </select>
                  {formData.environment === 'production' && (
                    <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-800 rounded text-xs text-red-800 dark:text-red-300 flex items-start gap-2">
                      <AlertCircle className="w-3 h-3 md:w-4 md:h-4 flex-shrink-0 mt-0.5" />
                      <span>
                        Le déploiement en production nécessitera des approbations supplémentaires.
                      </span>
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Version
                  </label>
                  <input
                    type="text"
                    value={formData.version}
                    onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                    placeholder="Ex: 1.2.5"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white text-sm"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white text-sm"
                  placeholder="Décrivez le contenu de ce déploiement..."
                  required
                />
              </div>
            </div>
          )}
          
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm md:text-base font-medium text-gray-900 dark:text-white">Tâches prêtes</h3>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {selectedTaskIds.length} sélectionnée{selectedTaskIds.length !== 1 ? 's' : ''}
                </span>
              </div>
              
              {readyTasks.length === 0 ? (
                <div className="text-center p-6 md:p-8">
                  <div className="mx-auto h-10 w-10 md:h-12 md:w-12 text-gray-400 dark:text-gray-600">
                    <Rocket className="h-10 w-10 md:h-12 md:w-12" />
                  </div>
                  <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">Aucune tâche prête</h3>
                  <p className="mt-1 text-xs md:text-sm text-gray-500 dark:text-gray-400">
                    Il n'y a pas de tâches avec le statut "Approuvé" disponibles.
                  </p>
                </div>
              ) : (
                <div className="max-h-64 md:max-h-80 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                  {readyTasks
                    .filter(task => !formData.productId || task.productId === formData.productId)
                    .map((task) => (
                    <div 
                      key={task.id} 
                      className={`border-b last:border-b-0 border-gray-200 dark:border-gray-700 p-3 md:p-4 ${
                        selectedTaskIds.includes(task.id) ? 'bg-teal-50 dark:bg-teal-900/10' : ''
                      }`}
                    >
                      <div className="flex items-start">
                        <div className="flex-shrink-0 pt-0.5">
                          <input
                            type="checkbox"
                            checked={selectedTaskIds.includes(task.id)}
                            onChange={() => handleTaskSelection(task.id)}
                            className="h-4 w-4 md:h-5 md:w-5 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                          />
                        </div>
                        <div className="ml-3 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-xs md:text-sm font-medium text-gray-900 dark:text-white">{task.title}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 md:line-clamp-2 mt-1">{task.description}</p>
                            </div>
                            <div>
                              <span className={`px-2 py-0.5 text-[10px] md:text-xs rounded-full ${
                                task.priority === 'high' ? 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300' :
                                task.priority === 'medium' ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300' :
                                'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300'
                              }`}>
                                {task.priority}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {readyTasks.filter(task => !formData.productId || task.productId === formData.productId).length === 0 && (
                    <div className="p-4 text-center text-gray-500 dark:text-gray-400 text-xs md:text-sm">
                      Aucune tâche approuvée pour ce produit. Changez la sélection du produit ou assurez-vous que les tâches sont approuvées.
                    </div>
                  )}
                </div>
              )}
              
              {selectedTaskIds.length === 0 && readyTasks.length > 0 && (
                <div className="p-2 md:p-3 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-800 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 md:w-5 md:h-5 text-yellow-600 dark:text-yellow-400" />
                    <p className="text-xs md:text-sm text-yellow-700 dark:text-yellow-300">
                      Sélectionnez au moins une tâche pour le déploiement.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {step === 3 && (
            <div className="space-y-4 md:space-y-6">
              <div>
                <h3 className="text-sm md:text-base font-medium text-gray-900 dark:text-white mb-3 md:mb-4">Planification</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Date de déploiement
                    </label>
                    <input
                      type="date"
                      value={scheduledDateTime.date}
                      onChange={(e) => setScheduledDateTime({ ...scheduledDateTime, date: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white text-xs md:text-sm"
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Heure de déploiement
                    </label>
                    <input
                      type="time"
                      value={scheduledDateTime.time}
                      onChange={(e) => setScheduledDateTime({ ...scheduledDateTime, time: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white text-xs md:text-sm"
                      required
                    />
                  </div>
                </div>
              </div>
              
              <div>
                <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Plan de rollback
                </label>
                <textarea
                  value={formData.rollbackPlan}
                  onChange={(e) => setFormData({ ...formData, rollbackPlan: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white text-xs md:text-sm"
                  placeholder="Décrivez les étapes à suivre en cas d'échec du déploiement..."
                  required
                />
              </div>
              
              <div>
                <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Approbateurs
                </label>
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {formData.approvedBy?.map((approverId, index) => (
                      <div 
                        key={index}
                        className="px-2 py-1 bg-teal-100 dark:bg-teal-900/30 text-teal-800 dark:text-teal-300 rounded-full text-xs md:text-sm flex items-center"
                      >
                        <span>{approverId}</span>
                        <button
                          onClick={() => setFormData({
                            ...formData,
                            approvedBy: formData.approvedBy?.filter((_, i) => i !== index)
                          })}
                          className="ml-1 md:ml-2 text-teal-600 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-200"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="ID ou email de l'approbateur"
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white text-xs md:text-sm"
                      value={approver}
                      onChange={(e) => setApprover(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddApprover())}
                    />
                    <button
                      type="button"
                      onClick={handleAddApprover}
                      className="px-3 py-1 md:py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 text-xs md:text-sm"
                    >
                      Ajouter
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Avertissement pour la production */}
              {formData.environment === 'production' && (
                <div className="p-3 md:p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-800 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 md:w-5 md:h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-red-800 dark:text-red-300 text-xs md:text-sm">
                        Attention : Déploiement en Production
                      </h4>
                      <p className="mt-1 text-[10px] md:text-xs text-red-700 dark:text-red-300">
                        Le déploiement en production nécessite des vérifications supplémentaires et impactera les utilisateurs finaux. 
                        Assurez-vous d'avoir complété toutes les étapes de validation nécessaires.
                      </p>
                      <div className="mt-2 md:mt-3 flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          required 
                          id="production-confirmation" 
                          className="h-3 w-3 md:h-4 md:w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
                        />
                        <label htmlFor="production-confirmation" className="text-[10px] md:text-xs text-red-700 dark:text-red-300">
                          Je confirme que ce déploiement est prêt pour la production
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {step === 4 && (
            <div className="space-y-4 md:space-y-6">
              <h3 className="text-sm md:text-base font-medium text-gray-900 dark:text-white">Récapitulatif</h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 bg-gray-50 dark:bg-gray-700/30 p-3 rounded-lg">
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Nom</span>
                      <p className="text-xs md:text-sm font-medium text-gray-900 dark:text-white">{formData.name}</p>
                    </div>
                    
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Produit</span>
                      <p className="text-xs md:text-sm font-medium text-gray-900 dark:text-white">
                        {products.find(p => p.id === formData.productId)?.name || formData.productId}
                      </p>
                    </div>
                    
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Version</span>
                      <p className="text-xs md:text-sm font-medium text-gray-900 dark:text-white">{formData.version}</p>
                    </div>
                    
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Environnement</span>
                      <p className="text-xs md:text-sm font-medium text-gray-900 dark:text-white">
                        {formData.environment === 'production' ? 'Production' : 'Pré-production'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-2 bg-gray-50 dark:bg-gray-700/30 p-3 rounded-lg">
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Date planifiée</span>
                      <p className="text-xs md:text-sm font-medium text-gray-900 dark:text-white">
                        {scheduledDateTime.date} à {scheduledDateTime.time}
                      </p>
                    </div>
                    
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Nombre de tâches</span>
                      <p className="text-xs md:text-sm font-medium text-gray-900 dark:text-white">{selectedTaskIds.length}</p>
                    </div>
                    
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Approbateurs</span>
                      <p className="text-xs md:text-sm font-medium text-gray-900 dark:text-white">
                        {formData.approvedBy?.length ? formData.approvedBy.join(', ') : 'Aucun'}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2 bg-gray-50 dark:bg-gray-700/30 p-3 rounded-lg">
                  <div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Description</span>
                    <p className="text-xs md:text-sm text-gray-900 dark:text-white mt-1">{formData.description}</p>
                  </div>
                </div>
                
                <div className="space-y-2 bg-gray-50 dark:bg-gray-700/30 p-3 rounded-lg">
                  <div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Plan de rollback</span>
                    <p className="text-xs md:text-sm text-gray-900 dark:text-white mt-1">{formData.rollbackPlan}</p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400">Tâches incluses</span>
                  <div className="max-h-32 md:max-h-40 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                    {readyTasks
                      .filter(task => selectedTaskIds.includes(task.id))
                      .map(task => (
                        <div 
                          key={task.id}
                          className="p-2 md:p-3 border-b last:border-b-0 border-gray-200 dark:border-gray-700"
                        >
                          <div className="flex justify-between items-center">
                            <p className="text-[10px] md:text-xs text-gray-900 dark:text-white truncate max-w-[200px] md:max-w-none">{task.title}</p>
                            <span className={`px-1.5 py-0.5 text-[10px] rounded-full ${
                              task.priority === 'high' ? 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300' :
                              task.priority === 'medium' ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300' :
                              'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300'
                            }`}>
                              {task.priority}
                            </span>
                          </div>
                        </div>
                      ))
                    }
                  </div>
                </div>
                
                {/* Clause de validation finale */}
                <div className="p-3 md:p-4 bg-teal-50 dark:bg-teal-900/10 border border-teal-100 dark:border-teal-800 rounded-lg">
                  <div className="flex items-start gap-2 md:gap-3">
                    <Check className="w-4 h-4 md:w-5 md:h-5 text-teal-600 dark:text-teal-400 flex-shrink-0 mt-0.5" />
                    <p className="text-[10px] md:text-sm text-teal-700 dark:text-teal-300">
                      En créant ce déploiement, vous confirmez que toutes les informations sont correctes et 
                      que le déploiement respecte les procédures et normes de l'organisation.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer avec boutons */}
        <div className="border-t border-gray-200 dark:border-gray-700 p-4 md:p-6 flex justify-between">
          <button
            type="button"
            onClick={step === 1 ? onClose : previousStep}
            className="px-3 py-1.5 md:px-4 md:py-2 text-sm text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            {step === 1 ? 'Annuler' : 'Précédent'}
          </button>
          
          <div>
            {step === 4 ? (
              <button
                type="button"
                onClick={handleSubmit}
                className="px-3 py-1.5 md:px-4 md:py-2 bg-teal-600 dark:bg-teal-700 text-white rounded-lg hover:bg-teal-700 dark:hover:bg-teal-600 text-sm"
              >
                Créer le déploiement
              </button>
            ) : (
              <button
                type="button"
                onClick={nextStep}
                disabled={!validateStep()}
                className="px-3 py-1.5 md:px-4 md:py-2 bg-teal-600 dark:bg-teal-700 text-white rounded-lg hover:bg-teal-700 dark:hover:bg-teal-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:text-gray-500 dark:disabled:text-gray-400 text-sm"
              >
                Suivant
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateDeploymentModal;