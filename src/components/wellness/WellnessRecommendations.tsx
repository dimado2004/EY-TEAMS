import React from 'react';
import { Lightbulb, BookOpen, ArrowRight, MoveRight } from 'lucide-react';
import type { WellnessResource } from '../../types/wellness';

interface WellnessRecommendationsProps {
  recommendations: string[];
  resources: WellnessResource[];
}

const WellnessRecommendations: React.FC<WellnessRecommendationsProps> = ({ 
  recommendations,
  resources
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
        <Lightbulb className="w-5 h-5 text-yellow-500 dark:text-yellow-400" />
        <span>Recommandations personnalisées</span>
      </h3>
      
      {recommendations.length === 0 ? (
        <div className="text-center py-8">
          <Lightbulb className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
          <p className="text-gray-500 dark:text-gray-400">
            Complétez un sondage pour recevoir des recommandations personnalisées
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Liste des recommandations */}
          <div className="space-y-3">
            {recommendations.map((recommendation, index) => (
              <div key={index} className="flex gap-3">
                <div className="w-6 h-6 flex-shrink-0 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center text-purple-800 dark:text-purple-300 text-sm font-medium">
                  {index + 1}
                </div>
                <div className="text-gray-700 dark:text-gray-300 text-sm">
                  {recommendation}
                </div>
              </div>
            ))}
          </div>
          
          {/* Ressources recommandées */}
          {resources.length > 0 && (
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>Ressources recommandées</span>
              </h4>
              
              <div className="space-y-3">
                {resources.map(resource => (
                  <div
                    key={resource.id} 
                    className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-purple-300 dark:hover:border-purple-700 hover:shadow-sm transition-all cursor-pointer"
                  >
                    <h5 className="font-medium text-gray-900 dark:text-white">{resource.title}</h5>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                      {resource.description}
                    </p>
                    
                    {resource.url && (
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 mt-2 text-sm text-purple-600 dark:text-purple-400 hover:underline"
                      >
                        <span>En savoir plus</span>
                        <MoveRight className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WellnessRecommendations;