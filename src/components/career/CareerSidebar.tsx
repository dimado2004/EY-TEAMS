import React from 'react';
import { Target, Award, Book, Users, Settings } from 'lucide-react';
import type { CareerDevelopment } from '../../types/career';

interface CareerSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  careerData: CareerDevelopment;
}

const CareerSidebar: React.FC<CareerSidebarProps> = ({ 
  activeTab, 
  onTabChange,
  careerData 
}) => {
  const navigationItems = [
    { 
      id: 'goals', 
      label: 'Objectifs', 
      icon: Target, 
      count: careerData.goals.shortTerm.length + careerData.goals.midTerm.length + careerData.goals.longTerm.length 
    },
    { 
      id: 'skills', 
      label: 'Compétences', 
      icon: Award, 
      count: careerData.skills.desired.length
    },
    { 
      id: 'trainings', 
      label: 'Formations', 
      icon: Book, 
      count: careerData.trainings.planned.length + careerData.trainings.completed.length 
    },
    { 
      id: 'mentorship', 
      label: 'Mentorat', 
      icon: Users, 
      count: (careerData.mentorship.mentor ? 1 : 0) + careerData.mentorship.mentees.length 
    }
  ];

  return (
    <aside className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
      <div className="space-y-1">
        {navigationItems.map((item) => (
          <button
            key={item.id}
            className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
              activeTab === item.id
                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300'
            }`}
            onClick={() => onTabChange(item.id)}
          >
            <div className="flex items-center gap-3">
              <item.icon className={`w-5 h-5 ${
                activeTab === item.id ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
              }`} />
              <span className="font-medium">{item.label}</span>
            </div>
            <span className="bg-gray-100 dark:bg-gray-700 w-6 h-6 flex items-center justify-center rounded-full text-xs">
              {item.count}
            </span>
          </button>
        ))}
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700 mt-4 pt-4">
        <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
          Dernière mise à jour : 
          {careerData.updatedAt ? new Date(careerData.updatedAt.seconds * 1000).toLocaleDateString() : 'Jamais'}
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Le développement de carrière vous aide à définir vos objectifs et à suivre votre progression vers vos aspirations professionnelles.
        </p>
      </div>
    </aside>
  );
};

export default CareerSidebar;