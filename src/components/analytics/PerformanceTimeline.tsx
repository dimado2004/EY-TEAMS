import React from 'react';
import { Calendar, MessageSquare, CheckSquare, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface PerformanceTimelineProps {
  tasks: any[];
  feedback: any[];
  timeframe: 'week' | 'month' | 'quarter';
}

const PerformanceTimeline: React.FC<PerformanceTimelineProps> = ({ tasks, feedback, timeframe }) => {
  // Fusionner les tâches et les feedbacks pour la timeline
  const createTimelineItems = () => {
    const items: TimelineItem[] = [];
    
    // Ajouter les tâches
    tasks.forEach(task => {
      items.push({
        id: `task-${task.id}`,
        type: 'task',
        title: task.title,
        date: new Date(task.dueDate.seconds * 1000),
        status: task.status,
        priority: task.priority,
        data: task
      });
    });
    
    // Ajouter les feedbacks
    feedback.forEach(fb => {
      items.push({
        id: `feedback-${fb.id}`,
        type: 'feedback',
        title: `Feedback de ${fb.from.name}`,
        date: new Date(fb.timestamp.seconds * 1000),
        category: fb.category,
        feedbackType: fb.type,
        data: fb
      });
    });
    
    // Trier par date (du plus récent au plus ancien)
    return items.sort((a, b) => b.date.getTime() - a.date.getTime());
  };
  
  const items = createTimelineItems();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
        <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        Historique d'activité
        <span className="ml-2 text-sm font-normal text-gray-500 dark:text-gray-400">
          {timeframe === 'week' ? 'Cette semaine' : 
           timeframe === 'month' ? 'Ce mois-ci' : 
           'Ce trimestre'}
        </span>
      </h3>

      {items.length === 0 ? (
        <div className="text-center py-12">
          <Calendar className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600" />
          <p className="mt-4 text-gray-500 dark:text-gray-400">Aucune activité trouvée pour cette période</p>
        </div>
      ) : (
        <div className="relative pl-8 border-l-2 border-gray-200 dark:border-gray-700 space-y-8 mb-10">
          {items.map((item, index) => (
            <TimelineEvent key={item.id} item={item} index={index} />
          ))}
        </div>
      )}
    </div>
  );
};

interface TimelineItem {
  id: string;
  type: 'task' | 'feedback';
  title: string;
  date: Date;
  status?: string;
  priority?: 'high' | 'medium' | 'low';
  category?: string;
  feedbackType?: string;
  data: any;
}

const TimelineEvent: React.FC<{ item: TimelineItem; index: number }> = ({ item, index }) => {
  return (
    <div className="relative">
      {/* Point with icon on timeline */}
      <div className="absolute -left-11 mt-1.5">
        <div className={`p-1.5 rounded-full border-2 border-white dark:border-gray-800 ${
          item.type === 'task' 
            ? item.status === 'done' 
              ? 'bg-green-500 dark:bg-green-600'
              : 'bg-blue-500 dark:bg-blue-600'
            : 'bg-purple-500 dark:bg-purple-600'
        }`}>
          {item.type === 'task' 
            ? item.status === 'done' 
              ? <CheckSquare className="w-3 h-3 text-white" />
              : <AlertCircle className="w-3 h-3 text-white" />
            : <MessageSquare className="w-3 h-3 text-white" />
          }
        </div>
      </div>

      {/* Event content */}
      <div className={`bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow`}>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white">{item.title}</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {format(item.date, 'PPP à HH:mm', { locale: fr })}
            </p>
          </div>

          {item.type === 'task' && (
            <div className="flex flex-wrap gap-2 mt-2 sm:mt-0">
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                item.status === 'done' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                item.status === 'in-progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' : 
                'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
              }`}>
                {item.status === 'done' ? 'Terminé' : item.status === 'in-progress' ? 'En cours' : 'À faire'}
              </span>
              
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                item.priority === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                item.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
              }`}>
                {item.priority === 'high' ? 'Haute' : item.priority === 'medium' ? 'Moyenne' : 'Basse'}
              </span>
            </div>
          )}

          {item.type === 'feedback' && (
            <div className="flex flex-wrap gap-2 mt-2 sm:mt-0">
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                item.feedbackType === 'praise' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                item.feedbackType === 'suggestion' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' : 
                'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
              }`}>
                {item.feedbackType}
              </span>
              
              <span className="px-2 py-0.5 rounded-full text-xs bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300">
                {item.category}
              </span>
            </div>
          )}
        </div>

        {/* Event details */}
        {item.type === 'task' && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 line-clamp-2">
            {item.data.description}
          </p>
        )}

        {item.type === 'feedback' && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 line-clamp-2">
            "{item.data.content}"
          </p>
        )}
      </div>
    </div>
  );
};

export default PerformanceTimeline;