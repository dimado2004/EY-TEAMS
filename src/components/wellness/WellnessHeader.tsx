import React from 'react';
import { Heart, Smile, Frown, Meh, Activity, History, BookOpen, Calendar, info, Info } from 'lucide-react';
import type { WellnessStats } from '../../types/wellness';

interface WellnessHeaderProps {
  wellnessScore: number;
  stats: WellnessStats | null;
  activeTab: 'dashboard' | 'history' | 'resources' | 'events';
  onTabChange: (tab: 'dashboard' | 'history' | 'resources' | 'events') => void;
}

const WellnessHeader: React.FC<WellnessHeaderProps> = ({ 
  wellnessScore, 
  stats,
  activeTab,
  onTabChange
}) => {
  // Déterminer l'émoticône et la couleur en fonction du score
  const getWellnessEmoji = () => {
    if (wellnessScore >= 8) return { icon: Smile, color: 'text-green-500' };
    if (wellnessScore >= 6) return { icon: Smile, color: 'text-blue-500' };
    if (wellnessScore >= 4) return { icon: Meh, color: 'text-yellow-500' };
    return { icon: Frown, color: 'text-red-500' };
  };
  
  const { icon: WellnessIcon, color } = getWellnessEmoji();
  
  // Tendance pour l'affichage
  const getTrendIcon = (direction: 'up' | 'down' | 'stable') => {
    if (direction === 'up') return { icon: '↑', color: 'text-green-500' };
    if (direction === 'down') return { icon: '↓', color: 'text-red-500' };
    return { icon: '→', color: 'text-blue-500' };
  };
  
  const weeklyTrend = stats?.trends.weekly;
  const weeklyTrendDisplay = weeklyTrend 
    ? getTrendIcon(weeklyTrend.direction)
    : { icon: '→', color: 'text-blue-500' };

  return (
    <div className="bg-gradient-to-r from-pink-600 to-purple-600 dark:from-pink-900 dark:to-purple-800 rounded-lg p-6 text-white relative overflow-hidden">
      {/* Formes décoratives en arrière-plan */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute -top-16 -left-16 w-64 h-64 bg-white/5 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-300/5 rounded-full blur-3xl"></div>
      </div>

      {/* Contenu principal */}
      <div className="relative z-10">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <Heart className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Bien-être</h2>
              <p className="text-pink-100 dark:text-pink-200">Suivez et améliorez votre bien-être professionnel</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <WellnessIcon className={`w-8 h-8 ${color}`} />
            <div className="text-right">
              <div className="text-2xl font-bold">{wellnessScore.toFixed(1)}/10</div>
              <div className="flex items-center gap-1 text-sm">
                <span className={weeklyTrendDisplay.color}>{weeklyTrendDisplay.icon}</span>
                <span className="text-pink-100">
                  {weeklyTrend?.percentage.toFixed(1)}% cette semaine
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5" />
              <span>Niveau de stress</span>
            </div>
            <div className="text-2xl font-bold">{stats?.averageScores.stressLevel.toFixed(1) || '0.0'}</div>
            <div className="text-sm text-pink-200">sur 10</div>
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Smile className="w-5 h-5" />
              <span>Satisfaction d'équipe</span>
            </div>
            <div className="text-2xl font-bold">{stats?.averageScores.teamSatisfaction.toFixed(1) || '0.0'}</div>
            <div className="text-sm text-pink-200">sur 10</div>
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Heart className="w-5 h-5" />
              <span>Équilibre travail-vie</span>
            </div>
            <div className="text-2xl font-bold">{stats?.averageScores.workLifeBalance.toFixed(1) || '0.0'}</div>
            <div className="text-sm text-pink-200">sur 10</div>
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Smile className="w-5 h-5" />
              <span>Motivation</span>
            </div>
            <div className="text-2xl font-bold">{stats?.averageScores.motivation.toFixed(1) || '0.0'}</div>
            <div className="text-sm text-pink-200">sur 10</div>
          </div>
        </div>
      </div>
      
      {/* Onglets de navigation */}
      <div className="flex mt-6 gap-2 bg-white/10 dark:bg-white/5 p-1 rounded-lg backdrop-blur-sm w-fit">
        <button 
          onClick={() => onTabChange('dashboard')}
          className={`flex items-center gap-2 px-4 py-2 ${
            activeTab === 'dashboard'
              ? 'bg-white text-purple-700 dark:text-purple-800 rounded-md'
              : 'text-white hover:bg-white/20 rounded-md'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Tableau de bord</span>
        </button>
        
        <button 
          onClick={() => onTabChange('history')}
          className={`flex items-center gap-2 px-4 py-2 ${
            activeTab === 'history'
              ? 'bg-white text-purple-700 dark:text-purple-800 rounded-md'
              : 'text-white hover:bg-white/20 rounded-md'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Historique</span>
        </button>
        
        <button 
          onClick={() => onTabChange('resources')}
          className={`flex items-center gap-2 px-4 py-2 ${
            activeTab === 'resources'
              ? 'bg-white text-purple-700 dark:text-purple-800 rounded-md'
              : 'text-white hover:bg-white/20 rounded-md'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Ressources</span>
        </button>
        
        <button 
          onClick={() => onTabChange('events')}
          className={`flex items-center gap-2 px-4 py-2 ${
            activeTab === 'events'
              ? 'bg-white text-purple-700 dark:text-purple-800 rounded-md'
              : 'text-white hover:bg-white/20 rounded-md'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Événements</span>
        </button>
      </div>
    </div>
  );
};

export default WellnessHeader;