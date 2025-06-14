import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import wellnessService from '../services/wellnessService';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { WellnessSurvey, WellnessStats, WellnessResource } from '../types/wellness';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import WellnessHeader from './wellness/WellnessHeader';
import WellnessSurveyForm from './wellness/WellnessSurveyForm';
import WellnessStats from './wellness/WellnessStats';
import WellnessResources from './wellness/WellnessResources';
import WellnessEvents from './wellness/WellnessEvents';
import WellnessHistory from './wellness/WellnessHistory';
import WellnessRecommendations from './wellness/WellnessRecommendations';
import ThankYouModal from './wellness/ThankYouModal';

interface WellnessTrackerProps {
  employeeId: string;
  surveys?: WellnessSurvey[];
  onSubmitSurvey?: (survey: WellnessSurvey) => void;
}

const WellnessTracker: React.FC<WellnessTrackerProps> = ({ 
  employeeId 
}) => {
  const { userProfile } = useAuth();
  const [surveys, setSurveys] = useState<WellnessSurvey[]>([]);
  const [stats, setStats] = useState<WellnessStats | null>(null);
  const [resources, setResources] = useState<WellnessResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'resources' | 'events'>('dashboard');
  const [showThankYou, setShowThankYou] = useState(false);
  const [surveyCompleted, setSurveyCompleted] = useState(false);
  
  // État pour suivre si l'utilisateur a soumis un sondage aujourd'hui
  const [hasSubmittedToday, setHasSubmittedToday] = useState(false);

  // Charger les données
  useEffect(() => {
    loadData();
  }, [employeeId]);

  const loadData = async () => {
    if (!employeeId) return;
    
    try {
      setLoading(true);
      
      // Charger les sondages de l'utilisateur
      const userSurveys = await wellnessService.getUserSurveys(employeeId);
      setSurveys(userSurveys);
      
      // Vérifier si l'utilisateur a soumis un sondage aujourd'hui
      const hasSubmittedToday = userSurveys.some(survey => {
        const surveyDate = new Date(survey.date.seconds * 1000);
        const today = new Date();
        return surveyDate.toDateString() === today.toDateString();
      });
      setHasSubmittedToday(hasSubmittedToday);
      
      // Charger les statistiques
      const userStats = await wellnessService.getUserStats(employeeId);
      setStats(userStats);
      
      // Charger les ressources
      let resources = await wellnessService.getAllResources();
      
      // Si aucune ressource n'existe, utiliser les ressources par défaut
      if (resources.length === 0) {
        resources = wellnessService.getDefaultResources();
      }
      
      setResources(resources);
      
      setError(null);
    } catch (err) {
      console.error('Error loading wellness data:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitSurvey = async (surveyData: {
    workloadSatisfaction: number;
    stressLevel: number;
    teamSatisfaction: number;
    workLifeBalance: number;
    motivation: number;
    comments?: string;
  }) => {
    if (!employeeId) return;
    
    try {
      setLoading(true);
      
      const data = {
        employeeId,
        responses: {
          workloadSatisfaction: surveyData.workloadSatisfaction,
          stressLevel: surveyData.stressLevel,
          teamSatisfaction: surveyData.teamSatisfaction,
          workLifeBalance: surveyData.workLifeBalance,
          motivation: surveyData.motivation
        },
        comments: surveyData.comments
      };
      
      const result = await wellnessService.submitSurvey(data);
      
      // Mettre à jour l'état local
      setSurveys(prev => [result, ...prev]);
      setHasSubmittedToday(true);
      setSurveyCompleted(true);
      setShowThankYou(true);
      
      // Recharger les statistiques
      await loadData();
      
      return result;
    } catch (err) {
      console.error('Error submitting wellness survey:', err);
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleResourceAdded = (newResource: WellnessResource) => {
    setResources(prev => [newResource, ...prev]);
  };

  const handleResourceUpdated = (updatedResource: WellnessResource) => {
    setResources(prev => 
      prev.map(resource => 
        resource.id === updatedResource.id ? updatedResource : resource
      )
    );
  };

  const handleResourceDeleted = (resourceId: string) => {
    setResources(prev => prev.filter(resource => resource.id !== resourceId));
  };

  if (loading && !surveys.length) {
    return <LoadingState message="Chargement des données de bien-être..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  const mostRecentSurvey = surveys.length > 0 ? surveys[0] : null;
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <WellnessHeader 
        wellnessScore={stats?.wellnessScore || 0} 
        stats={stats}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      
      {/* Contenu principal en fonction de l'onglet actif */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Formulaire de sondage quotidien (seulement s'il n'a pas été soumis aujourd'hui) */}
          {!hasSubmittedToday && (
            <WellnessSurveyForm
              onSubmit={handleSubmitSurvey}
              loading={loading}
            />
          )}
          
          {/* Statistiques et analyse */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <WellnessStats stats={stats} />
            </div>
            
            <div>
              <WellnessRecommendations 
                recommendations={stats?.recommendations || []}
                resources={resources.slice(0, 3)}
              />
            </div>
          </div>
          
          {/* Afficher les ressources recommandées */}
          <WellnessResources 
            resources={resources.slice(0, 3)} 
            showViewAll={true}
            onViewAll={() => setActiveTab('resources')}
            onResourceAdded={handleResourceAdded}
            onResourceUpdated={handleResourceUpdated}
            onResourceDeleted={handleResourceDeleted}
          />
        </div>
      )}
      
      {activeTab === 'history' && (
        <WellnessHistory surveys={surveys} />
      )}
      
      {activeTab === 'resources' && (
        <WellnessResources 
          resources={resources}
          showViewAll={false}
          onResourceAdded={handleResourceAdded}
          onResourceUpdated={handleResourceUpdated}
          onResourceDeleted={handleResourceDeleted}
        />
      )}
      
      {activeTab === 'events' && (
        <WellnessEvents employeeId={employeeId} />
      )}
      
      {/* Modal de remerciement */}
      {showThankYou && (
        <ThankYouModal
          onClose={() => setShowThankYou(false)}
          points={25}
        />
      )}
    </div>
  );
};

export default WellnessTracker;