import React, { useState } from 'react';
import { X, Award, CheckCircle2 } from 'lucide-react';

interface AddSkillModalProps {
  onClose: () => void;
  onSubmit: (skillData: { name: string, currentLevel: number, targetLevel: number }) => void;
}

const AddSkillModal: React.FC<AddSkillModalProps> = ({ 
  onClose,
  onSubmit 
}) => {
  const [name, setName] = useState('');
  const [currentLevel, setCurrentLevel] = useState(1);
  const [targetLevel, setTargetLevel] = useState(3);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() === '') return;
    
    try {
      setLoading(true);
      await onSubmit({ 
        name: name.trim(), 
        currentLevel, 
        targetLevel 
      });
      onClose();
    } catch (error) {
      console.error('Error submitting skill:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // Détermine le niveau d'expertise basé sur un niveau (1-5)
  const getExpertiseLevel = (level: number) => {
    switch (level) {
      case 1: return 'Débutant';
      case 2: return 'Novice';
      case 3: return 'Intermédiaire';
      case 4: return 'Avancé';
      case 5: return 'Expert';
      default: return 'N/A';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md">
        <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/30 border-b border-blue-100 dark:border-blue-800">
          <div className="flex items-center gap-3">
            <Award className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg font-semibold text-blue-800 dark:text-blue-300">
              Ajouter une compétence à développer
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-blue-500 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nom de la compétence
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: React.js, Leadership, UX Design..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Niveau actuel
              </label>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {getExpertiseLevel(currentLevel)}
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {currentLevel}/5
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={currentLevel}
                  onChange={(e) => {
                    const newLevel = parseInt(e.target.value);
                    setCurrentLevel(newLevel);
                    if (newLevel > targetLevel) {
                      setTargetLevel(newLevel);
                    }
                  }}
                  className="w-full"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Niveau cible
              </label>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {getExpertiseLevel(targetLevel)}
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {targetLevel}/5
                  </span>
                </div>
                <input
                  type="range"
                  min={currentLevel}
                  max="5"
                  value={targetLevel}
                  onChange={(e) => setTargetLevel(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>
          
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-500 dark:text-blue-400 mt-0.5" />
              <div>
                <p className="text-blue-800 dark:text-blue-300 font-medium">
                  Définition des niveaux
                </p>
                <ul className="mt-1 text-blue-700 dark:text-blue-400 space-y-1">
                  <li><strong>1 - Débutant:</strong> Connaissances de base</li>
                  <li><strong>2 - Novice:</strong> Utilisation avec supervision</li>
                  <li><strong>3 - Intermédiaire:</strong> Autonomie sur des tâches courantes</li>
                  <li><strong>4 - Avancé:</strong> Maîtrise approfondie</li>
                  <li><strong>5 - Expert:</strong> Expertise reconnue, capacité à former</li>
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
              disabled={loading || !name.trim() || currentLevel === targetLevel}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSkillModal;