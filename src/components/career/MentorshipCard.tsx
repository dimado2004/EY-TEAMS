import React, { useState } from 'react';
import { Users, User, UserPlus, Award, Heart, MessageSquare, X, Check } from 'lucide-react';
import type { Mentorship } from '../../types/career';
import type { TeamMember } from '../../types/team';
import { careerService } from '../../services/careerService';

interface MentorshipCardProps {
  mentorshipData: Mentorship;
  teamMembers: TeamMember[];
  userId: string;
}

const MentorshipCard: React.FC<MentorshipCardProps> = ({ 
  mentorshipData,
  teamMembers,
  userId
}) => {
  const [potentialMentorId, setPotentialMentorId] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Obtenir les détails du mentor
  const mentor = teamMembers.find(m => m.id === mentorshipData.mentor);
  
  // Obtenir les détails des mentorés
  const mentees = teamMembers.filter(m => mentorshipData.mentees.includes(m.id));
  
  const handleRequestMentor = async () => {
    if (!potentialMentorId) return;
    
    try {
      setLoading(true);
      await careerService.requestMentor(userId, potentialMentorId);
      alert('Demande de mentorat envoyée avec succès!');
      // Recharger la page pour actualiser les données
      window.location.reload();
    } catch (error) {
      console.error('Error requesting mentor:', error);
      alert('Une erreur est survenue lors de la demande de mentorat.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleAcceptMentee = async (menteeId: string) => {
    try {
      setLoading(true);
      await careerService.acceptMentee(userId, menteeId);
      alert('Demande de mentorat acceptée!');
      // Recharger la page pour actualiser les données
      window.location.reload();
    } catch (error) {
      console.error('Error accepting mentee:', error);
      alert('Une erreur est survenue lors de l\'acceptation de la demande.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleCancelMentorship = async (relationId: string, isMentor: boolean) => {
    if (!confirm('Êtes-vous sûr de vouloir mettre fin à cette relation de mentorat?')) return;
    
    try {
      setLoading(true);
      await careerService.cancelMentorship(userId, relationId, isMentor);
      alert('Relation de mentorat terminée avec succès!');
      // Recharger la page pour actualiser les données
      window.location.reload();
    } catch (error) {
      console.error('Error canceling mentorship:', error);
      alert('Une erreur est survenue lors de la suppression de la relation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Mentorat
        </h3>
      </div>
      
      <div className="p-4 space-y-6">
        {/* Section Mentor */}
        <div>
          <h4 className="text-gray-800 dark:text-gray-200 font-medium mb-3 flex items-center gap-2">
            <Award className="w-4 h-4 text-yellow-500" />
            Mon mentor
          </h4>
          
          {mentor ? (
            <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <div className="flex items-center gap-3">
                <img 
                  src={mentor.avatar} 
                  alt={mentor.name} 
                  className="w-12 h-12 rounded-full"
                />
                <div>
                  <h5 className="font-medium text-gray-900 dark:text-white">
                    {mentor.name}
                  </h5>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {mentor.role}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  className="p-1 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded"
                  title="Envoyer un message"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleCancelMentorship(mentor.id, false)}
                  className="p-1 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
                  title="Terminer le mentorat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
              <div className="mb-4">
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
                  Vous n'avez pas encore de mentor. Choisissez un membre expérimenté de l'équipe comme mentor pour développer vos compétences.
                </p>
                
                <div className="flex gap-2">
                  <select
                    value={potentialMentorId}
                    onChange={(e) => setPotentialMentorId(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">Choisir un mentor</option>
                    {teamMembers
                      .filter(member => member.id !== userId)
                      .map(member => (
                        <option key={member.id} value={member.id}>{member.name} ({member.role})</option>
                      ))
                    }
                  </select>
                  
                  <button
                    onClick={handleRequestMentor}
                    disabled={!potentialMentorId || loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {loading ? 'Envoi...' : 'Demander'}
                  </button>
                </div>
              </div>
              
              {/* Si une demande est en cours */}
              {mentorshipData.mentorRequest && (
                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-100 dark:border-yellow-800 rounded-lg text-sm">
                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                    <div>
                      <p className="text-yellow-800 dark:text-yellow-300 font-medium">
                        Demande en cours
                      </p>
                      <p className="text-yellow-700 dark:text-yellow-400 mt-1">
                        Votre demande de mentorat a été envoyée et est en attente de confirmation.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Section Mentorés */}
        <div>
          <h4 className="text-gray-800 dark:text-gray-200 font-medium mb-3 flex items-center gap-2">
            <Heart className="w-4 h-4 text-red-500" />
            Mes mentorés
          </h4>
          
          <div className="space-y-4">
            {mentees.length === 0 ? (
              <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Vous ne mentorez actuellement personne. Lorsque des membres de l'équipe vous demandent d'être leur mentor, ils apparaîtront ici.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mentees.map(mentee => (
                  <div 
                    key={mentee.id}
                    className="flex items-center justify-between bg-gray-50 dark:bg-gray-700/30 p-3 rounded-lg border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-center gap-3">
                      <img 
                        src={mentee.avatar} 
                        alt={mentee.name} 
                        className="w-10 h-10 rounded-full"
                      />
                      <div>
                        <h5 className="font-medium text-gray-900 dark:text-white">
                          {mentee.name}
                        </h5>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {mentee.role}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCancelMentorship(mentee.id, true)}
                        className="p-1 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
                        title="Terminer le mentorat"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* Section Demandes de mentorat */}
        {false && ( // Remplacer 'false' par une condition qui vérifie s'il y a des demandes en attente
          <div>
            <h4 className="text-gray-800 dark:text-gray-200 font-medium mb-3 flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-green-500" />
              Demandes de mentorat
            </h4>
            
            <div className="space-y-3">
              {/* Exemple de demande */}
              <div className="flex items-center justify-between bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg border border-yellow-100 dark:border-yellow-800">
                <div className="flex items-center gap-3">
                  <img 
                    src="https://randomuser.me/api/portraits/men/1.jpg"
                    alt="Demandeur" 
                    className="w-10 h-10 rounded-full"
                  />
                  <div>
                    <h5 className="font-medium text-gray-900 dark:text-white">
                      Jean Dupont
                    </h5>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Développeur
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    className="p-1 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-full"
                    title="Accepter"
                  >
                    <Check className="w-5 h-5" />
                  </button>
                  <button
                    className="p-1 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-full"
                    title="Refuser"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Conseils sur le mentorat */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg p-4 text-sm text-blue-800 dark:text-blue-300">
          <h4 className="font-medium mb-2">Conseils pour un mentorat efficace :</h4>
          <ul className="list-disc pl-5 space-y-1">
            <li>Établissez des objectifs clairs pour la relation de mentorat</li>
            <li>Planifiez des réunions régulières avec des sujets spécifiques à aborder</li>
            <li>Fournissez des retours constructifs et respectueux</li>
            <li>Concentrez-vous sur le développement des compétences et la croissance professionnelle</li>
            <li>Célébrez les succès et tirez des leçons des échecs</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MentorshipCard;