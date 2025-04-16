import React, { useState } from 'react';
import { Calendar, Flame, Clock, Award, Trophy, Info, Gift, Star } from 'lucide-react';
import { format, parseISO, differenceInDays, isToday } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useAuth } from '../../contexts/AuthContext';
import { gamificationService } from '../../services/gamificationService';

interface StreakTrackerProps {
  streak: {
    current: number;
    longest: number;
    lastActive: string;
  };
  onStreakUpdate?: (newStreak: number) => void;
}

const StreakTracker: React.FC<StreakTrackerProps> = ({ streak, onStreakUpdate }) => {
  const { userProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [streakUpdated, setStreakUpdated] = useState(false);
  
  // Calculer si la série est à jour pour aujourd'hui
  const isStreakUpdatedToday = () => {
    if (!streak.lastActive) return false;
    try {
      const lastActiveDate = parseISO(streak.lastActive);
      return isToday(lastActiveDate);
    } catch (error) {
      console.error('Error parsing lastActive date:', error);
      return false;
    }
  };
  
  // Vérifier si la série est encore maintenue ou a été perdue
  const isStreakMaintained = () => {
    if (!streak.lastActive) return false;
    try {
      const lastActiveDate = parseISO(streak.lastActive);
      const today = new Date();
      const daysSince = differenceInDays(today, lastActiveDate);
      return daysSince <= 1; // La série est maintenue si l'utilisateur était actif hier ou aujourd'hui
    } catch (error) {
      console.error('Error calculating streak maintenance:', error);
      return false;
    }
  };
  
  // Formatage de la date de dernière activité
  const getLastActiveFormatted = () => {
    if (!streak.lastActive) return 'Jamais';
    try {
      return format(parseISO(streak.lastActive), 'dd MMMM yyyy', { locale: fr });
    } catch {
      return streak.lastActive;
    }
  };
  
  // Mise à jour de la série
  const handleUpdateStreak = async () => {
    if (!userProfile?.uid || streakUpdated || isStreakUpdatedToday()) return;
    
    try {
      setLoading(true);
      const result = await gamificationService.updateStreak(userProfile.uid);
      setStreakUpdated(true);
      if (onStreakUpdate) {
        onStreakUpdate(result.current);
      }
    } catch (error) {
      console.error('Error updating streak:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // Déterminer l'état visuel de la série
  const getStreakStatus = () => {
    if (streakUpdated || isStreakUpdatedToday()) {
      return { status: 'updated', text: 'Série à jour', color: 'text-green-500 dark:text-green-400' };
    }
    if (isStreakMaintained()) {
      return { status: 'maintain', text: 'Connectez-vous pour maintenir', color: 'text-yellow-500 dark:text-yellow-400' };
    }
    return { status: 'broken', text: 'Série perdue', color: 'text-red-500 dark:text-red-400' };
  };
  
  const streakStatus = getStreakStatus();
  
  // Générer les points pour le graphique de série
  const generateStreakPoints = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      // Pour cet exemple, nous générons des points aléatoires
      // En production, cela serait remplacé par les données réelles des jours actifs
      const isActive = i < streak.current % 7;
      days.push({ day: i, active: isActive });
    }
    return days;
  };
  
  const streakPoints = generateStreakPoints();
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500 dark:text-orange-400" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Série actuelle</h3>
        </div>
        <button
          onClick={() => setShowInfo(!showInfo)}
          className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>
      
      {showInfo && (
        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg">
          <p className="text-sm text-blue-800 dark:text-blue-300">
            Maintenez votre série en vous connectant chaque jour. Vous recevrez des points bonus pour chaque jour consécutif d'activité. Si vous manquez un jour, votre série sera réinitialisée.
          </p>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-gradient-to-br from-orange-100 to-yellow-100 dark:from-orange-900/30 dark:to-yellow-900/30 rounded-xl p-4 flex items-center justify-between relative overflow-hidden">
          {/* Effet de flamme en arrière-plan */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-orange-400/10 dark:bg-orange-500/10 rounded-full blur-xl"></div>
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-yellow-400/10 dark:bg-yellow-500/10 rounded-full blur-lg"></div>
          
          <div className="relative z-10">
            <span className="block text-sm text-orange-800 dark:text-orange-300">Série actuelle</span>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-orange-600 dark:text-orange-400">{streak.current}</span>
              <span className="text-sm text-orange-500 dark:text-orange-300">jours</span>
            </div>
          </div>
          
          <Flame className="w-10 h-10 text-orange-500/50 dark:text-orange-400/50 relative z-10" />
        </div>
        
        <div className="bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-900/30 dark:to-indigo-900/30 rounded-xl p-4 flex items-center justify-between relative overflow-hidden">
          {/* Effet de trophée en arrière-plan */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-400/10 dark:bg-purple-500/10 rounded-full blur-xl"></div>
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-indigo-400/10 dark:bg-indigo-500/10 rounded-full blur-lg"></div>
          
          <div className="relative z-10">
            <span className="block text-sm text-purple-800 dark:text-purple-300">Série la plus longue</span>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-purple-600 dark:text-purple-400">{streak.longest}</span>
              <span className="text-sm text-purple-500 dark:text-purple-300">jours</span>
            </div>
          </div>
          
          <Trophy className="w-10 h-10 text-purple-500/50 dark:text-purple-400/50 relative z-10" />
        </div>
      </div>
      
      {/* Visualisation de série */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Cette semaine</h4>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Dernière activité: {getLastActiveFormatted()}
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          {streakPoints.map((point, index) => (
            <div key={index} className="flex flex-col items-center gap-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                point.active 
                  ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 border-2 border-orange-500 dark:border-orange-400'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500'
              }`}>
                <Flame className={`w-4 h-4 ${point.active ? 'text-orange-500' : 'text-gray-400 dark:text-gray-500'}`} />
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {['L', 'M', 'M', 'J', 'V', 'S', 'D'][index]}
              </span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Statut et action */}
      <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            <span className={`text-sm font-medium ${streakStatus.color}`}>
              {streakStatus.text}
            </span>
          </div>
          
          {streakStatus.status === 'updated' && (
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500 dark:text-yellow-400" />
              <span className="text-sm text-yellow-600 dark:text-yellow-400">+50 XP</span>
            </div>
          )}
        </div>
        
        {streakStatus.status === 'maintain' && (
          <button
            onClick={handleUpdateStreak}
            disabled={loading || streakUpdated}
            className="w-full mt-2 py-2 px-4 bg-orange-600 hover:bg-orange-700 text-white rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                <span>Mise à jour...</span>
              </>
            ) : (
              <>
                <Gift className="w-4 h-4" />
                <span>Maintenir la série</span>
              </>
            )}
          </button>
        )}
        
        {streakStatus.status === 'broken' && (
          <button
            onClick={handleUpdateStreak}
            disabled={loading || streakUpdated}
            className="w-full mt-2 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                <span>Redémarrage...</span>
              </>
            ) : (
              <>
                <Award className="w-4 h-4" />
                <span>Redémarrer une série</span>
              </>
            )}
          </button>
        )}
        
        {streakUpdated && (
          <div className="mt-2 p-2 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-lg">
            <p className="text-sm text-green-800 dark:text-green-300 text-center">
              Série mise à jour avec succès! Revenez demain pour la maintenir.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StreakTracker;