import type { Task } from '../../../types/task';

export const getTaskDaysRemaining = (dueDate: any): number => {
  const dueDateObj = new Date(dueDate.seconds * 1000);
  const now = new Date();
  const diffTime = dueDateObj.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export const sortAndFilterTasks = (
  tasks: Task[], 
  filters: {
    showCompleted: boolean;
    showInProgress: boolean;
    showTodo: boolean;
    priority: 'all' | 'high' | 'medium' | 'low';
    product: string; // Filter by product
  },
  searchQuery: string,
  priorities: Record<string, number>
) => {
  return tasks.filter(task => {
    // Filter by status
    if (!filters.showCompleted && (task.status === 'done' || task.status === 'production' || task.status === 'archived')) return false;
    if (!filters.showInProgress && (task.status === 'in-progress' || task.status === 'review' || task.status === 'testing' || task.status === 'approved' || task.status === 'staging')) return false;
    if (!filters.showTodo && task.status === 'todo') return false;
    
    // Filter by priority
    if (filters.priority !== 'all' && task.priority !== filters.priority) return false;

    // Filter by product
    if (filters.product !== 'all' && task.productId !== filters.product) return false;
    
    // Search filter
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      return (
        task.title.toLowerCase().includes(searchLower) ||
        task.description.toLowerCase().includes(searchLower) ||
        task.assignees.some(a => a.name.toLowerCase().includes(searchLower))
      );
    }
    
    return true;
  }).sort((a, b) => {
    // First sort by priority (high, medium, low)
    const priorityDiff = (priorities[b.priority] || 0) - (priorities[a.priority] || 0);
    if (priorityDiff !== 0) return priorityDiff;
    
    // Then sort by days remaining (overdue tasks first)
    const aDaysRemaining = getTaskDaysRemaining(a.dueDate);
    const bDaysRemaining = getTaskDaysRemaining(b.dueDate);
    
    // Overdue tasks should be at the top
    if (aDaysRemaining < 0 && bDaysRemaining >= 0) return -1;
    if (aDaysRemaining >= 0 && bDaysRemaining < 0) return 1;
    
    // If both are overdue or not overdue, sort by actual days remaining
    return aDaysRemaining - bDaysRemaining;
  });
};

export const groupTasksByStatus = (filteredTasks: Task[]) => {
  return {
    todo: filteredTasks.filter(task => task.status === 'todo'),
    inProgress: filteredTasks.filter(task => task.status === 'in-progress'),
    review: filteredTasks.filter(task => task.status === 'review'),
    testing: filteredTasks.filter(task => task.status === 'testing'),
    approved: filteredTasks.filter(task => task.status === 'approved'),
    staging: filteredTasks.filter(task => task.status === 'staging'),
    production: filteredTasks.filter(task => task.status === 'production'),
    done: filteredTasks.filter(task => task.status === 'done' || task.status === 'archived')
  };
};

export const calculateTaskStats = (tasks: Task[]) => {
  return {
    overdueTasks: tasks.filter(t => getTaskDaysRemaining(t.dueDate) < 0 && !['done', 'production', 'archived'].includes(t.status)).length,
    highPriorityTasks: tasks.filter(t => t.priority === 'high' && !['done', 'production', 'archived'].includes(t.status)).length,
    dueSoonTasks: tasks.filter(t => {
      const days = getTaskDaysRemaining(t.dueDate);
      return days >= 0 && days <= 3 && !['done', 'production', 'archived'].includes(t.status);
    }).length,
    totalUrgentTasks: tasks.filter(t => 
      (t.priority === 'high' || getTaskDaysRemaining(t.dueDate) < 0) && !['done', 'production', 'archived'].includes(t.status)
    ).length
  };
};