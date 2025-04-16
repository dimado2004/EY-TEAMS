import React from 'react';
import { Brain, Target, Book, Award, BarChart as ChartBar, Calendar } from 'lucide-react';
import type { CareerDevelopment } from '../../types/career';
import type { UserProfile } from '../../types/auth';

interface CareerHeaderProps {
  careerData: CareerDevelopment;
  userProfile: UserProfile | null;
}

const CareerHeader: React.FC<CareerHeaderProps> = ({ careerData, userProfile }) => {
  // Calcul des statistiques
  const completedGoals = [
    ...careerData.goals.shortTerm.filter(g => g.completed),
    ...careerData.goals.midTerm.filter(g => g.completed),
    ...careerData.goals.longTerm.filter(g => g.completed)
  ].length;
  
  const totalGoals = 
    careerData.goals.shortTerm.length + 
    careerData.goals.midTerm.length + 
    careerData.goals.longTerm.length;
    
  const completedTrainings = careerData.trainings.completed.length;
  
  const plannedTrainings = careerData.trainings.planned.length;
  
  const skillsInProgress = careerData.skills.desired.filter(s => s.progress > 0 && s.progress < 100).length;
  
  const skillsMastered = careerData.skills.desired.filter(s => s.progress >= 100).length;

  return (
    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-800 dark:to-indigo-800 rounded-lg p-6 text-white">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Brain className="w-8 h-8" />
          <div>
            <h1 className="text-2xl font-bold">Développement de carrière</h1>
            <p className="text-blue-100 dark:text-blue-200">Définissez vos objectifs et suivez votre progression</p>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-5 h-5" />
            <span>Objectifs</span>
          </div>
          <div className="text-xl md:text-3xl font-bold">{completedGoals}/{totalGoals}</div>
          <div className="text-sm text-blue-200">complété{completedGoals > 1 ? 's' : ''}</div>
        </div>
        
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Book className="w-5 h-5" />
            <span>Formations</span>
          </div>
          <div className="text-xl md:text-3xl font-bold">{completedTrainings}</div>
          <div className="text-sm text-blue-200">{plannedTrainings} planifiée{plannedTrainings > 1 ? 's' : ''}</div>
        </div>
        
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-5 h-5" />
            <span>Compétences</span>
          </div>
          <div className="text-xl md:text-3xl font-bold">{skillsMastered}</div>
          <div className="text-sm text-blue-200">{skillsInProgress} en progression</div>
        </div>
        
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <ChartBar className="w-5 h-5" />
            <span>Niveau actuel</span>
          </div>
          <div className="text-xl md:text-3xl font-bold">{userProfile?.level || 1}</div>
          <div className="text-sm text-blue-200">{userProfile?.points || 0} XP</div>
        </div>
      </div>
    </div>
  );
};

export default CareerHeader;