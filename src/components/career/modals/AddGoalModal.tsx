import React, { useState } from 'react';
import { X, Target, CheckCircle2 } from 'lucide-react';

interface AddGoalModalProps {
  goalType: 'shortTerm' | 'midTerm' | 'longTerm';
  onClose: () => void;
  onSubmit: (goalData: { type: 'shortTerm' | 'midTerm' | 'longTerm', content: string }) => void;
}

const AddGoalModal: React.FC<AddGoalModalProps> = ({ 
  goalType,
  onClose,
  onSubmit 
}) => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim() === '') return;
    
    try {
      setLoading(true);
      await onSubmit({ type: goalType, content: content.trim() });
      onClose();
    } catch (error) {
      console.error('Error submitting goal:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const getTypeLabel = () => {
    switch (goalType) {
      case 'shortTerm': return 'à court terme (3-6 mois)';
      case 'midTerm': return 'à moyen terme (6-12 mois)';
      case 'longTerm': return 'à long terme (1-3 ans)';
    }
  };
  
  const getTypeColor = () => {
    switch (goalType) {
      case 'shortTerm': return 'green';
      case 'midTerm': return 'blue';
      case 'longTerm': return 'purple';
    }
  };
  
  const color = getTypeColor();

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md">
        <div className={`flex items-center justify-between p-4 bg-${color}-50 dark:bg-${color}-900/30 border-b border-${color}-100 dark:border-${color}-800`}>
          <div className="flex items-center gap-3">
            <Target className={`w-5 h-5 text-${color}-600 dark:text-${color}-400`} />
            <h2 className={`text-lg font-semibold text-${color}-800 dark:text-${color}-300`}>
              Ajouter un objectif {getTypeLabel()}
            </h2>
          </div>
          <button
            onClick={onClose}
            className={`text-${color}-500 dark:text-${color}-400 hover:text-${color}-700 dark:hover:text-${color}-300`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Objectif
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              placeholder="Décrivez votre objectif..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>
          
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-500 dark:text-blue-400 mt-0.5" />
              <div>
                <p className="text-blue-800 dark:text-blue-300 font-medium">
                  Astuces pour un objectif efficace
                </p>
                <ul className="mt-1 list-disc pl-5 space-y-1 text-blue-700 dark:text-blue-400">
                  <li>Soyez spécifique et précis</li>
                  <li>L'objectif doit être mesurable</li>
                  <li>Il doit être réalisable et réaliste</li>
                  <li>Précisez une date ou période cible</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading || !content.trim()}
              className={`px-4 py-2 bg-${color}-600 text-white rounded-lg hover:bg-${color}-700 disabled:opacity-50`}
            >
              {loading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddGoalModal;