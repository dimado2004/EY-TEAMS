import React from 'react';
import { Brain, Star, Code, Puzzle, Cpu } from 'lucide-react';
import type { TeamMember } from '../../types/team';
import type { Task } from '../../types/task';

interface SkillsBreakdownProps {
  member: TeamMember;
  tasks: Task[];
}

const SkillsBreakdown: React.FC<SkillsBreakdownProps> = ({ member, tasks }) => {
  // Simuler l'utilisation des compétences basée sur les tags des tâches 
  // ou les compétences du membre (si les tags ne sont pas disponibles)
  const getSkillUsage = () => {
    const skills = member.skills || [];
    
    // Si pas de compétences, retourner tableau vide
    if (!skills.length) return [];
    
    // Créer une carte de l'utilisation des compétences
    const skillUsage = skills.map(skill => {
      // Vérifier combien de tâches contiennent cette compétence dans leurs tags
      const tasksWithSkill = tasks.filter(task => 
        task.tags?.some(tag => tag.toLowerCase().includes(skill.toLowerCase()))
      );
      
      // Calculer le pourcentage d'utilisation (ou une valeur aléatoire si pas de correspondance dans les tags)
      const usage = tasksWithSkill.length ? 
        (tasksWithSkill.length / tasks.length) * 100 : 
        // Valeur de secours si on ne peut pas calculer à partir des tags
        Math.round(30 + Math.random() * 70);
      
      // Calculer le niveau de maîtrise (simulé)
      const masteryLevel = Math.min(100, Math.round(50 + Math.random() * 50));
      
      return { 
        name: skill, 
        usage: usage,
        masteryLevel, 
        tasksCount: tasksWithSkill.length 
      };
    }).sort((a, b) => b.usage - a.usage);
    
    return skillUsage;
  };

  const skillsData = getSkillUsage();
  
  // Si pas de compétences, afficher un message
  if (!skillsData.length) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
          <Brain className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Compétences
        </h3>
        <div className="text-center py-12">
          <Star className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600" />
          <p className="mt-4 text-gray-500 dark:text-gray-400">Aucune compétence définie</p>
        </div>
      </div>
    );
  }

  // Icône pour chaque compétence (simulation)
  const getSkillIcon = (skillName: string) => {
    const lowerSkill = skillName.toLowerCase();
    if (lowerSkill.includes('code') || lowerSkill.includes('dev') || lowerSkill.includes('program'))
      return <Code className="w-4 h-4 text-blue-500" />;
    if (lowerSkill.includes('design') || lowerSkill.includes('ui') || lowerSkill.includes('ux'))
      return <Puzzle className="w-4 h-4 text-purple-500" />;
    if (lowerSkill.includes('data') || lowerSkill.includes('analy') || lowerSkill.includes('ia'))
      return <Cpu className="w-4 h-4 text-green-500" />;
    return <Star className="w-4 h-4 text-yellow-500" />;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
        <Brain className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        Compétences et maîtrise
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Utilisation des compétences dans les projets */}
        <div>
          <h4 className="font-medium text-gray-900 dark:text-white mb-4 text-sm">Utilisation des compétences</h4>
          <div className="space-y-4">
            {skillsData.map(skill => (
              <div key={skill.name} className="space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getSkillIcon(skill.name)}
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{skill.name}</span>
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {skill.tasksCount} tâche{skill.tasksCount !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${skill.usage}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>Utilisation</span>
                  <span>{skill.usage.toFixed(0)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Niveau de maîtrise */}
        <div>
          <h4 className="font-medium text-gray-900 dark:text-white mb-4 text-sm">Niveau de maîtrise</h4>
          <div className="space-y-4">
            {skillsData.map(skill => (
              <div key={`mastery-${skill.name}`} className="space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getSkillIcon(skill.name)}
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{skill.name}</span>
                  </div>
                  <span className="text-xs px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-700 dark:text-gray-300">
                    {skill.masteryLevel >= 80 ? 'Expert' : 
                     skill.masteryLevel >= 60 ? 'Avancé' : 
                     skill.masteryLevel >= 40 ? 'Intermédiaire' : 'Débutant'}
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
                  <div
                    className="h-full bg-green-500 rounded-full"
                    style={{ width: `${skill.masteryLevel}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>Maîtrise</span>
                  <span>{skill.masteryLevel}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recommandations */}
      <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg p-4">
        <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-2 text-sm">Recommandations</h4>
        <ul className="space-y-2">
          {getRecommendations(skillsData).map((rec, index) => (
            <li key={index} className="text-sm text-blue-700 dark:text-blue-300 flex items-start gap-2">
              <Star className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
              <span>{rec}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

// Générer des recommandations basées sur les compétences
const getRecommendations = (skills: Array<{ name: string, usage: number, masteryLevel: number }>) => {
  const recommendations: string[] = [];
  
  // Compétences les moins utilisées
  const leastUsed = [...skills].sort((a, b) => a.usage - b.usage)[0];
  if (leastUsed && leastUsed.usage < 30) {
    recommendations.push(`Utiliser davantage votre compétence "${leastUsed.name}" dans vos projets.`);
  }
  
  // Compétences avec potentiel d'amélioration
  const improvable = skills.filter(s => s.masteryLevel < 70 && s.usage > 40);
  if (improvable.length > 0) {
    recommendations.push(`Développer votre maîtrise en "${improvable[0].name}" qui est fréquemment utilisée.`);
  }
  
  // Compétences à fort potentiel
  const highPotential = skills.filter(s => s.masteryLevel > 80 && s.usage < 50);
  if (highPotential.length > 0) {
    recommendations.push(`Chercher des projets qui utilisent votre expertise en "${highPotential[0].name}".`);
  }
  
  // Recommandation générale si pas assez spécifiques
  if (recommendations.length < 2) {
    recommendations.push("Diversifier vos compétences en participant à différents types de projets.");
  }
  
  return recommendations;
};

export default SkillsBreakdown;