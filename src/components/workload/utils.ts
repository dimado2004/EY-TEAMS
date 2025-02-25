import type { Task } from '../../types/task';
import type { TeamMember } from '../../types/team';
import type { Product } from '../../types/product';
import type { WorkloadMetrics } from '../../types/workload';

export const calculateWorkloadMetrics = (
  member: TeamMember,
  tasks: Task[],
  products: Product[],
  timeframe: 'week' | 'month' | 'quarter'
): WorkloadMetrics => {
  const memberTasks = tasks.filter(task => task.assignees.some(a => a.id === member.id));
  const now = new Date();
  
  // Filtrer les tâches en fonction du timeframe
  const filteredTasks = memberTasks.filter(task => {
    const taskDate = new Date(task.dueDate.seconds * 1000);
    switch (timeframe) {
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return taskDate >= weekAgo;
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return taskDate >= monthAgo;
      case 'quarter':
        const quarterAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        return taskDate >= quarterAgo;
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

  // Calcul du score de charge de travail
  const workloadScore = Math.min(100, (totalEstimatedHours / (40 * 4)) * 100); // 40h/semaine * 4 semaines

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
    skillsUsage,
    involvedProjects,
    highPriorityTasks: filteredTasks.filter(t => t.priority === 'high').length,
    xpEarned: completedTasks.reduce((acc, task) => acc + task.xpReward, 0),
    currentTasks: filteredTasks.filter(task => task.status === 'in-progress'),
    recommendations
  };
};