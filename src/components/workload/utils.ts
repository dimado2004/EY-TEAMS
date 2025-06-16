import type { Task } from '../../types/task';
import type { TeamMember, Absence } from '../../types/team';
import type { Product } from '../../types/product';
import type { WorkloadMetrics } from '../../types/workload';

// Fonction utilitaire pour calculer la capacité effective en tenant compte des absences
const calculateEffectiveCapacity = (
  member: TeamMember,
  timeframe: 'week' | 'month' | 'quarter',
  now: Date = new Date()
): number => {
  // Capacité de base (personnalisée ou par défaut)
  const baseCapacity = member.weeklyCapacity || 40; // 40h par défaut
  
  // Déterminer le nombre de semaines dans la période
  let weeksInPeriod: number;
  switch (timeframe) {
    case 'week':
      weeksInPeriod = 1;
      break;
    case 'month':
      weeksInPeriod = 4; // Approximation
      break;
    case 'quarter':
      weeksInPeriod = 13; // Approximation
      break;
    default:
      weeksInPeriod = 1;
  }
  
  // Capacité totale pour la période
  const totalCapacity = baseCapacity * weeksInPeriod;
  
  // Si pas d'absences, retourner la capacité totale
  if (!member.absences || member.absences.length === 0) {
    return totalCapacity;
  }
  
  // Calculer les heures d'absence pour la période
  let totalAbsenceHours = 0;
  
  member.absences.forEach((absence: Absence) => {
    // Vérifier si l'absence est approuvée et dans la période
    if (absence.status !== 'approved') return;
    
    const absenceStart = new Date(absence.startDate.seconds * 1000);
    const absenceEnd = new Date(absence.endDate.seconds * 1000);
    
    // Déterminer la période de référence
    let periodStart: Date;
    switch (timeframe) {
      case 'week':
        periodStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        periodStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'quarter':
        periodStart = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        periodStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }
    
    // Vérifier si l'absence chevauche la période
    if (absenceEnd >= periodStart && absenceStart <= now) {
      // Calculer l'intersection entre l'absence et la période
      const overlapStart = new Date(Math.max(absenceStart.getTime(), periodStart.getTime()));
      const overlapEnd = new Date(Math.min(absenceEnd.getTime(), now.getTime()));
      
      // Calculer le nombre de jours d'absence dans la période
      const daysDiff = Math.ceil((overlapEnd.getTime() - overlapStart.getTime()) / (1000 * 60 * 60 * 24));
      const hoursPerDay = absence.hoursPerDay || 8; // 8h par jour par défaut
      
      totalAbsenceHours += daysDiff * hoursPerDay;
    }
  });
  
  // Retourner la capacité effective (capacité totale moins les heures d'absence)
  return Math.max(0, totalCapacity - totalAbsenceHours);
};

export const calculateWorkloadMetrics = (
  member: TeamMember,
  tasks: Task[],
  products: Product[],
  timeframe: 'week' | 'month' | 'quarter'
): WorkloadMetrics => {
  const memberTasks = tasks.filter(task => task.assignees.some(a => a.id === member.id));
  const now = new Date();
  
  // Calculer la capacité effective en tenant compte des absences
  const effectiveCapacity = calculateEffectiveCapacity(member, timeframe, now);
  
  // Filtrer les tâches en fonction du timeframe
  const filteredTasks = memberTasks.filter(task => {
    const taskDate = new Date(task.dueDate.seconds * 1000);
    switch (timeframe) {
      case 'week': {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return taskDate >= weekAgo;
      }
      case 'month': {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return taskDate >= monthAgo;
      }
      case 'quarter': {
        const quarterAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        return taskDate >= quarterAgo;
      }
      default:
        return true;
    }
  });

  // Calcul des métriques avancées
  const totalEstimatedHours = filteredTasks.reduce((acc, task) => acc + (task.estimatedHours || 0), 0);
  const completedTasks = filteredTasks.filter(t => t.status === 'done');
  const completedHours = completedTasks.reduce((acc, task) => acc + (task.actualHours || task.estimatedHours || 0), 0);
  const overdueTasks = filteredTasks.filter(task => {
    const dueDate = new Date(task.dueDate.seconds * 1000);
    return dueDate < now && task.status !== 'done';
  });

  // Calcul de l'efficacité et de la productivité
  const efficiency = completedTasks.length > 0 
    ? completedTasks.reduce((acc, task) => acc + task.progress, 0) / completedTasks.length 
    : 0;
  
  const productivity = completedHours > 0 
    ? (completedTasks.length / filteredTasks.length) * 100 
    : 0;

  // Calcul du score de charge de travail basé sur la capacité effective
  const workloadScore = effectiveCapacity > 0 
    ? Math.min(100, (totalEstimatedHours / effectiveCapacity) * 100)
    : 0;

  // Analyse des compétences utilisées
  const skillsUsage = member.skills.map(skill => {
    const tasksWithSkill = filteredTasks.filter(task => 
      task.tags?.includes(skill.toLowerCase())
    );
    return {
      skill,
      usage: (tasksWithSkill.length / filteredTasks.length) * 100 || 0
    };
  });

  // Projets impliqués
  const involvedProjects = products.filter(project =>
    filteredTasks.some(task => task.productId === project.id)
  );

  // Générer les recommandations
  const recommendations: string[] = [];
  if (workloadScore >= 80) {
    recommendations.push("Redistribuer certaines tâches pour réduire la charge");
  }
  if (overdueTasks.length > 0) {
    recommendations.push(`Revoir les priorités des ${overdueTasks.length} tâches en retard`);
  }
  if (filteredTasks.filter(task => {
    const dueDate = new Date(task.dueDate.seconds * 1000);
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return dueDate > now && dueDate <= weekFromNow;
  }).length >= 3) {
    recommendations.push("Planifier une session de planification pour les échéances à venir");
  }
  if (efficiency < 70) {
    recommendations.push("Identifier les blocages potentiels affectant l'efficacité");
  }
  if (skillsUsage.some(s => s.usage < 30)) {
    recommendations.push("Opportunité de mieux utiliser certaines compétences sous-exploitées");
  }
  
  // Recommandations spécifiques aux absences
  const approvedAbsences = member.absences?.filter(a => a.status === 'approved') || [];
  const upcomingAbsences = approvedAbsences.filter(absence => {
    const absenceStart = new Date(absence.startDate.seconds * 1000);
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return absenceStart > now && absenceStart <= weekFromNow;
  });
  
  if (upcomingAbsences.length > 0) {
    recommendations.push(`Planifier les ${upcomingAbsences.length} absence(s) à venir dans la charge de travail`);
  }
  
  if (effectiveCapacity < (member.weeklyCapacity || 40) * 0.8) {
    recommendations.push("Capacité réduite due aux absences - ajuster la charge en conséquence");
  }

  // Calcul des tâches en cours (incluant tous les statuts actifs)
  const activeStatuses = ['in-progress', 'review', 'testing', 'approved', 'staging', 'production'];
  const currentTasks = memberTasks.filter(task => activeStatuses.includes(task.status));

  return {
    totalTasks: filteredTasks.length,
    completedTasks: completedTasks.length,
    overdueTasks: overdueTasks.length,
    upcomingDeadlines: filteredTasks.filter(task => {
      const dueDate = new Date(task.dueDate.seconds * 1000);
      const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      return dueDate > now && dueDate <= weekFromNow;
    }).length,
    averageCompletion: filteredTasks.reduce((acc, task) => acc + task.progress, 0) / filteredTasks.length || 0,
    workloadScore,
    efficiency,
    productivity,
    totalEstimatedHours,
    completedHours,
    effectiveCapacity,
    baseCapacity: member.weeklyCapacity || 40,
    skillsUsage,
    involvedProjects,
    highPriorityTasks: filteredTasks.filter(t => t.priority === 'high').length,
    xpEarned: completedTasks.reduce((acc, task) => acc + task.xpReward, 0),
    currentTasks: currentTasks,
    recommendations
  };
};