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
      if (onStreakUpdate && result) {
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
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Flame className="w-8 h-8 text-orange-500" />
            {streak.current >= 7 && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
                <Trophy className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Série de présence</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Maintenez votre activité quotidienne</p>
          </div>
        </div>
        <button
          onClick={() => setShowInfo(!showInfo)}
          className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
        >
          <Info className="w-5 h-5" />
        </button>
      </div>
      
      {showInfo && (
        <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg">
          <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-2">Comment ça marche ?</h4>
          <ul className="text-sm text-blue-700 dark:text-blue-200 space-y-2">
            <li className="flex items-center gap-2">
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Connectez-vous chaque jour pour maintenir votre série</span>
            </li>
            <li className="flex items-center gap-2">
              <Star className="w-4 h-4 shrink-0" />
              <span>Gagnez des points bonus pour chaque jour consécutif</span>
            </li>
            <li className="flex items-center gap-2">
              <Trophy className="w-4 h-4 shrink-0" />
              <span>Débloquez des badges spéciaux à 7, 30 et 90 jours</span>
            </li>
          </ul>
        </div>
      )}
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Flame className="w-5 h-5 text-orange-500" />
            <span className="text-sm text-gray-600 dark:text-gray-300">Série actuelle</span>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">{streak.current}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">jours consécutifs</div>
        </div>
        
        <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <span className="text-sm text-gray-600 dark:text-gray-300">Record personnel</span>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">{streak.longest}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">jours consécutifs</div>
        </div>
      </div>
      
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