import React from 'react';
import { CheckSquare, Clock, Flag, AlertTriangle, BarChart2 } from 'lucide-react';
import type { Task } from '../../types/task';

interface TaskPerformanceProps {
  tasks: Task[];
}

const TaskPerformance: React.FC<TaskPerformanceProps> = ({ tasks }) => {
  if (!tasks || tasks.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Analyse des tâches
        </h3>
        <div className="text-center py-12">
          <CheckSquare className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600" />
          <p className="mt-4 text-gray-500 dark:text-gray-400">Aucune tâche trouvée pour cette période</p>
        </div>
      </div>
    );
  }

  // Calculer les statistiques
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'done' || t.status === 'archived' || t.status === 'production').length;
  const inProgressTasks = tasks.filter(t => ['in-progress', 'review', 'testing', 'approved', 'staging'].includes(t.status)).length;
  const pendingTasks = tasks.filter(t => t.status === 'todo').length;
  
  const overdueTasks = tasks.filter(t => {
    const dueDate = new Date(t.dueDate.seconds * 1000);
    return dueDate < new Date() && t.status !== 'done' && t.status !== 'archived' && t.status !== 'production';
  }).length;
  
  const highPriorityTasks = tasks.filter(t => t.priority === 'high').length;
  const mediumPriorityTasks = tasks.filter(t => t.priority === 'medium').length;
  const lowPriorityTasks = tasks.filter(t => t.priority === 'low').length;

  // Calculer le temps moyen pour terminer une tâche (en jours)
  const completedWithDates = tasks.filter(t => 
    (t.status === 'done' || t.status === 'archived' || t.status === 'production') && 
    t.createdAt && t.updatedAt
  );
  
  const avgCompletionTime = completedWithDates.length > 0 
    ? completedWithDates.reduce((sum, task) => {
        const createdDate = new Date(task.createdAt.seconds * 1000);
        const completedDate = new Date(task.updatedAt.seconds * 1000);
        const diffDays = Math.max(1, Math.ceil((completedDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24)));
        return sum + diffDays;
      }, 0) / completedWithDates.length
    : 0;

  // Préparer les données pour le graphique
  const statusData = [
    { name: 'Terminées', value: completedTasks, color: 'bg-green-500' },
    { name: 'En cours', value: inProgressTasks, color: 'bg-blue-500' },
    { name: 'À faire', value: pendingTasks, color: 'bg-gray-500' }
  ];

  const priorityData = [
    { name: 'Haute', value: highPriorityTasks, color: 'bg-red-500' },
    { name: 'Moyenne', value: mediumPriorityTasks, color: 'bg-yellow-500' },
    { name: 'Basse', value: lowPriorityTasks, color: 'bg-green-500' }
  ];

  // Calcul des pourcentages pour les graphiques
  const getPercentage = (value: number) => (totalTasks > 0 ? (value / totalTasks) * 100 : 0).toFixed(1);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
        <BarChart2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        Analyse des tâches
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Métriques clés */}
        <div className="bg-gray-50 dark:bg-gray-700/30 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 dark:text-white mb-4">Métriques</h4>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Tâches terminées</span>
              </div>
              <span className="font-medium text-gray-900 dark:text-white">{completedTasks}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Tâches en retard</span>
              </div>
              <span className="font-medium text-gray-900 dark:text-white">{overdueTasks}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Flag className="w-4 h-4 text-red-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Priorité haute</span>
              </div>
              <span className="font-medium text-gray-900 dark:text-white">{highPriorityTasks}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Temps moyen (jours)</span>
              </div>
              <span className="font-medium text-gray-900 dark:text-white">{avgCompletionTime.toFixed(1)}</span>
            </div>
          </div>
        </div>
        
        {/* Répartition par statut */}
        <div className="bg-gray-50 dark:bg-gray-700/30 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 dark:text-white mb-4">Par statut</h4>
          
          <div className="space-y-4">
            {statusData.map(item => (
              <div key={item.name}>
                <div className="flex justify-between items-center text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 dark:text-white">{item.value}</span>
                    <span className="text-gray-500 dark:text-gray-400">({getPercentage(item.value)}%)</span>
                  </div>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${item.color}`}
                    style={{ width: `${getPercentage(item.value)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Répartition par priorité */}
        <div className="bg-gray-50 dark:bg-gray-700/30 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 dark:text-white mb-4">Par priorité</h4>
          
          <div className="space-y-4">
            {priorityData.map(item => (
              <div key={item.name}>
                <div className="flex justify-between items-center text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 dark:text-white">{item.value}</span>
                    <span className="text-gray-500 dark:text-gray-400">({getPercentage(item.value)}%)</span>
                  </div>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${item.color}`}
                    style={{ width: `${getPercentage(item.value)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Analyse supplémentaire */}
      <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
        <h4 className="font-medium text-gray-900 dark:text-white mb-3">Efficacité</h4>
        
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[150px]">
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Taux de complétion</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(0) : 0}%
            </div>
            <div className="relative h-2 bg-gray-200 dark:bg-gray-600 rounded-full mt-2">
              <div 
                className="absolute top-0 left-0 h-full bg-green-500 rounded-full"
                style={{ width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
          
          <div className="flex-1 min-w-[150px]">
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Respect des délais</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {totalTasks > 0 ? (((totalTasks - overdueTasks) / totalTasks) * 100).toFixed(0) : 0}%
            </div>
            <div className="relative h-2 bg-gray-200 dark:bg-gray-600 rounded-full mt-2">
              <div 
                className="absolute top-0 left-0 h-full bg-blue-500 rounded-full"
                style={{ width: `${totalTasks > 0 ? ((totalTasks - overdueTasks) / totalTasks) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskPerformance;