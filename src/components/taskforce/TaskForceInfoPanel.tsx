import React, { useState } from 'react';
import { Info, X, ChevronDown, ChevronUp } from 'lucide-react';

const TaskForceInfoPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md mb-6 overflow-hidden">
      <div 
        className="p-4 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 dark:border-blue-600 flex justify-between items-center cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          <Info className="w-5 h-5 text-blue-500 dark:text-blue-400" />
          <h3 className="font-medium text-blue-800 dark:text-blue-300">
            À propos de la Task Force
          </h3>
        </div>
        <button className="text-blue-500 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>
      
      {isOpen && (
        <div className="p-4 border-t border-gray-100 dark:border-gray-700">
          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            <p>
              La <strong>Task Force</strong> est un module conçu pour gérer rapidement les tâches urgentes qui nécessitent une attention immédiate.
            </p>
            
            <h4 className="font-medium text-gray-900 dark:text-white">Comment ça fonctionne :</h4>
            <ol className="list-decimal pl-5 space-y-2">
              <li>
                <strong>Créez une tâche urgente</strong> en utilisant le bouton "Nouvelle tâche urgente"
              </li>
              <li>
                <strong>Assignez la tâche</strong> à un ou plusieurs membres de l'équipe
              </li>
              <li>
                <strong>Définissez une priorité</strong> et une date d'échéance
              </li>
              <li>
                <strong>Suivez la progression</strong> grâce à la vue Kanban ou Liste
              </li>
              <li>
                <strong>Déplacez les tâches</strong> entre les colonnes pour mettre à jour leur statut
              </li>
            </ol>
            
            <h4 className="font-medium text-gray-900 dark:text-white">Avantages :</h4>
            <ul className="list-disc pl-5 space-y-2">
              <li>Visibilité immédiate sur les tâches critiques</li>
              <li>Processus simplifié pour une résolution rapide</li>
              <li>Collaboration en temps réel entre les membres de l'équipe</li>
              <li>Suivi des performances et des délais</li>
              <li>Historique des interventions d'urgence</li>
            </ul>
            
            <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg border-l-4 border-yellow-500">
              <p className="text-yellow-800 dark:text-yellow-300 text-sm">
                <strong>Note :</strong> Les tâches de la Task Force sont automatiquement considérées comme prioritaires et sont visibles par tous les membres de l'équipe concernée.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskForceInfoPanel;