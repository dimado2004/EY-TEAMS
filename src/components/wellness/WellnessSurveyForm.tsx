import React, { useState } from 'react';
import { Heart, FileText, Target, Send, Info, X } from 'lucide-react';

interface WellnessSurveyFormProps {
  onSubmit: (data: {
    workloadSatisfaction: number;
    stressLevel: number;
    teamSatisfaction: number;
    workLifeBalance: number;
    motivation: number;
    comments?: string;
  }) => Promise<any>;
  loading: boolean;
}

const WellnessSurveyForm: React.FC<WellnessSurveyFormProps> = ({ onSubmit, loading }) => {
  const [formData, setFormData] = useState({
    workloadSatisfaction: 5,
    stressLevel: 5,
    teamSatisfaction: 5,
    workLifeBalance: 5,
    motivation: 5,
    comments: ''
  });
  
  const [showTooltip, setShowTooltip] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      await onSubmit(formData);
    } catch (err) {
      console.error('Error submitting survey:', err);
      setError((err as Error).message || 'Une erreur est survenue lors de la soumission du sondage');
    }
  };
  
  const handleInputChange = (field: string, value: number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const tooltips = {
    workloadSatisfaction: 'Évaluez votre satisfaction concernant votre charge de travail actuelle. 1 = très insatisfait, 10 = très satisfait',
    stressLevel: 'Évaluez votre niveau de stress actuel. 1 = pas du tout stressé, 10 = extrêmement stressé',
    teamSatisfaction: 'Évaluez votre satisfaction concernant les interactions avec votre équipe. 1 = très insatisfait, 10 = très satisfait',
    workLifeBalance: 'Évaluez votre équilibre entre vie professionnelle et personnelle. 1 = très mauvais équilibre, 10 = excellent équilibre',
    motivation: 'Évaluez votre niveau de motivation actuel. 1 = pas du tout motivé, 10 = extrêmement motivé'
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
      <div className="bg-gradient-to-r from-pink-100 to-purple-100 dark:from-pink-900/20 dark:to-purple-900/20 p-4 border-b border-pink-200 dark:border-pink-800 flex justify-between items-center">
        <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2">
          <Heart className="w-5 h-5 text-pink-600 dark:text-pink-400" />
          <span>Comment vous sentez-vous aujourd'hui ?</span>
        </h3>
        <div className="text-sm text-gray-600 dark:text-gray-300">
          {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>
      
      {error && (
        <div className="mx-6 mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
            <Info className="w-5 h-5" />
            <span>{error}</span>
            <button 
              onClick={() => setError(null)}
              className="ml-auto text-red-700 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-base font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
              Satisfaction de la charge de travail
              <button
                type="button"
                onClick={() => setShowTooltip(showTooltip === 'workloadSatisfaction' ? null : 'workloadSatisfaction')}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <Info className="w-4 h-4" />
              </button>
            </label>
            <span className="text-lg font-medium text-gray-700 dark:text-gray-300">
              {formData.workloadSatisfaction}
            </span>
          </div>
          
          {showTooltip === 'workloadSatisfaction' && (
            <div className="mb-3 p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-sm">
              {tooltips.workloadSatisfaction}
            </div>
          )}
          
          <input
            type="range"
            min="1"
            max="10"
            value={formData.workloadSatisfaction}
            onChange={(e) => handleInputChange('workloadSatisfaction', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-pink-500"
            required
          />
          
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
            <span>1</span>
            <span>5</span>
            <span>10</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-base font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
              Niveau de stress
              <button
                type="button"
                onClick={() => setShowTooltip(showTooltip === 'stressLevel' ? null : 'stressLevel')}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <Info className="w-4 h-4" />
              </button>
            </label>
            <span className="text-lg font-medium text-gray-700 dark:text-gray-300">
              {formData.stressLevel}
            </span>
          </div>
          
          {showTooltip === 'stressLevel' && (
            <div className="mb-3 p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-sm">
              {tooltips.stressLevel}
            </div>
          )}
          
          <input
            type="range"
            min="1"
            max="10"
            value={formData.stressLevel}
            onChange={(e) => handleInputChange('stressLevel', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-pink-500"
            required
          />
          
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
            <span>1</span>
            <span>5</span>
            <span>10</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-base font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
              Satisfaction avec l'équipe
              <button
                type="button"
                onClick={() => setShowTooltip(showTooltip === 'teamSatisfaction' ? null : 'teamSatisfaction')}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <Info className="w-4 h-4" />
              </button>
            </label>
            <span className="text-lg font-medium text-gray-700 dark:text-gray-300">
              {formData.teamSatisfaction}
            </span>
          </div>
          
          {showTooltip === 'teamSatisfaction' && (
            <div className="mb-3 p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-sm">
              {tooltips.teamSatisfaction}
            </div>
          )}
          
          <input
            type="range"
            min="1"
            max="10"
            value={formData.teamSatisfaction}
            onChange={(e) => handleInputChange('teamSatisfaction', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-pink-500"
            required
          />
          
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
            <span>1</span>
            <span>5</span>
            <span>10</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-base font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
              Équilibre vie professionnelle/personnelle
              <button
                type="button"
                onClick={() => setShowTooltip(showTooltip === 'workLifeBalance' ? null : 'workLifeBalance')}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <Info className="w-4 h-4" />
              </button>
            </label>
            <span className="text-lg font-medium text-gray-700 dark:text-gray-300">
              {formData.workLifeBalance}
            </span>
          </div>
          
          {showTooltip === 'workLifeBalance' && (
            <div className="mb-3 p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-sm">
              {tooltips.workLifeBalance}
            </div>
          )}
          
          <input
            type="range"
            min="1"
            max="10"
            value={formData.workLifeBalance}
            onChange={(e) => handleInputChange('workLifeBalance', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-pink-500"
            required
          />
          
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
            <span>1</span>
            <span>5</span>
            <span>10</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-base font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
              Motivation
              <button
                type="button"
                onClick={() => setShowTooltip(showTooltip === 'motivation' ? null : 'motivation')}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <Info className="w-4 h-4" />
              </button>
            </label>
            <span className="text-lg font-medium text-gray-700 dark:text-gray-300">
              {formData.motivation}
            </span>
          </div>
          
          {showTooltip === 'motivation' && (
            <div className="mb-3 p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-sm">
              {tooltips.motivation}
            </div>
          )}
          
          <input
            type="range"
            min="1"
            max="10"
            value={formData.motivation}
            onChange={(e) => handleInputChange('motivation', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-pink-500"
            required
          />
          
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
            <span>1</span>
            <span>5</span>
            <span>10</span>
          </div>
        </div>

        <div>
          <label className="block text-base font-medium text-gray-700 dark:text-gray-300 mb-2">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              <span>Commentaires additionnels</span>
            </div>
          </label>
          <textarea
            value={formData.comments}
            onChange={(e) => setFormData(prev => ({ ...prev, comments: e.target.value }))}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
            placeholder="Partagez vos commentaires ou préoccupations..."
          />
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Ces commentaires sont confidentiels et seront utilisés pour améliorer le bien-être de l'équipe.
          </p>
        </div>

        <div className="flex justify-center">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white rounded-lg shadow-md hover:shadow-lg transition-all disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
            <span>{loading ? 'Envoi en cours...' : 'Soumettre le sondage'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default WellnessSurveyForm;