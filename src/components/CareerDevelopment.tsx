import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { careerService } from '../services/careerService';
import { teamService } from '../services/teamService';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import CareerHeader from './career/CareerHeader';
import CareerSidebar from './career/CareerSidebar';
import CareerGoals from './career/CareerGoals';
import SkillsProgressCard from './career/SkillsProgressCard';
import MentorshipCard from './career/MentorshipCard';
import TrainingsCard from './career/TrainingsCard';
import AddGoalModal from './career/modals/AddGoalModal';
import AddSkillModal from './career/modals/AddSkillModal';
import AddTrainingModal from './career/modals/AddTrainingModal';

const CareerDevelopment: React.FC = () => {
  const { userProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [careerData, setCareerData] = useState<any>(null);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<string>('goals');
  
  // Modals
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [showTrainingModal, setShowTrainingModal] = useState(false);
  const [selectedGoalType, setSelectedGoalType] = useState<'shortTerm' | 'midTerm' | 'longTerm'>('shortTerm');
  
  useEffect(() => {
    if (userProfile) {
      loadData();
    }
  }, [userProfile]);

  const loadData = async () => {
    if (!userProfile) return;
    
    try {
      setLoading(true);
      const [careerData, teamData] = await Promise.all([
        careerService.getUserCareerData(userProfile.uid),
        teamService.getAllMembers()
      ]);
      
      setCareerData(careerData);
      setTeamMembers(teamData);
      setError(null);
    } catch (err) {
      console.error('Error loading career data:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddGoal = async (goalData: { type: 'shortTerm' | 'midTerm' | 'longTerm', content: string }) => {
    if (!userProfile || !careerData) return;
    
    try {
      setLoading(true);
      await careerService.addCareerGoal(
        userProfile.uid,
        goalData.type,
        goalData.content
      );
      await loadData();
      setShowGoalModal(false);
    } catch (err) {
      console.error('Error adding goal:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleRemoveGoal = async (goalType: 'shortTerm' | 'midTerm' | 'longTerm', goalIndex: number) => {
    if (!userProfile || !careerData) return;
    
    try {
      setLoading(true);
      await careerService.removeCareerGoal(
        userProfile.uid,
        goalType,
        goalIndex
      );
      await loadData();
    } catch (err) {
      console.error('Error removing goal:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleAddSkill = async (skill: { name: string, currentLevel: number, targetLevel: number }) => {
    if (!userProfile || !careerData) return;
    
    try {
      setLoading(true);
      await careerService.addDesiredSkill(
        userProfile.uid,
        skill.name,
        skill.currentLevel,
        skill.targetLevel
      );
      await loadData();
      setShowSkillModal(false);
    } catch (err) {
      console.error('Error adding skill:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleRemoveSkill = async (skillName: string) => {
    if (!userProfile || !careerData) return;
    
    try {
      setLoading(true);
      await careerService.removeDesiredSkill(
        userProfile.uid,
        skillName
      );
      await loadData();
    } catch (err) {
      console.error('Error removing skill:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleAddTraining = async (training: { 
    name: string, 
    provider: string, 
    type: string, 
    targetDate: string, 
    status: string 
  }) => {
    if (!userProfile || !careerData) return;
    
    try {
      setLoading(true);
      await careerService.addPlannedTraining(
        userProfile.uid,
        training
      );
      await loadData();
      setShowTrainingModal(false);
    } catch (err) {
      console.error('Error adding training:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleCompleteTraining = async (trainingId: string) => {
    if (!userProfile || !careerData) return;
    
    try {
      setLoading(true);
      await careerService.completeTraining(
        userProfile.uid,
        trainingId
      );
      await loadData();
    } catch (err) {
      console.error('Error completing training:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenGoalModal = (type: 'shortTerm' | 'midTerm' | 'longTerm') => {
    setSelectedGoalType(type);
    setShowGoalModal(true);
  };

  if (loading && !careerData) {
    return <LoadingState message="Chargement des données de développement de carrière..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <CareerHeader 
        careerData={careerData} 
        userProfile={userProfile} 
      />
      
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="w-full lg:w-64 flex-shrink-0">
          <CareerSidebar 
            activeTab={activeTab}
            onTabChange={setActiveTab}
            careerData={careerData} 
          />
        </div>
        
        {/* Main Content */}
        <div className="flex-grow">
          {activeTab === 'goals' && (
            <CareerGoals 
              careerData={careerData}
              onOpenGoalModal={handleOpenGoalModal}
              onRemoveGoal={handleRemoveGoal}
            />
          )}
          
          {activeTab === 'skills' && (
            <SkillsProgressCard 
              skills={careerData.skills} 
              onAddSkill={() => setShowSkillModal(true)}
              onRemoveSkill={handleRemoveSkill}
            />
          )}
          
          {activeTab === 'mentorship' && (
            <MentorshipCard
              mentorshipData={careerData.mentorship}
              teamMembers={teamMembers}
              userId={userProfile?.uid || ''}
            />
          )}
          
          {activeTab === 'trainings' && (
            <TrainingsCard
              trainings={careerData.trainings}
              onAddTraining={() => setShowTrainingModal(true)}
              onCompleteTraining={handleCompleteTraining}
            />
          )}
        </div>
      </div>
      
      {/* Modals */}
      {showGoalModal && (
        <AddGoalModal
          goalType={selectedGoalType}
          onClose={() => setShowGoalModal(false)}
          onSubmit={handleAddGoal}
        />
      )}
      
      {showSkillModal && (
        <AddSkillModal
          onClose={() => setShowSkillModal(false)}
          onSubmit={handleAddSkill}
        />
      )}
      
      {showTrainingModal && (
        <AddTrainingModal
          onClose={() => setShowTrainingModal(false)}
          onSubmit={handleAddTraining}
        />
      )}
    </div>
  );
};

export default CareerDevelopment;