import React, { useState, useEffect } from 'react';
import { 
  Brain, Clock, Package, AlertTriangle, 
  ChevronRight, ArrowUp, Activity, Info
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { TeamMember } from '../types/team';
import type { Task } from '../types/task';
import type { Product } from '../types/product';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import { useNavigate } from 'react-router-dom';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend, TooltipItem } from 'chart.js';
import { Bar } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard: React.FC = () => {
  const { userProfile } = useAuth();
  const navigate = useNavigate();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'quarter'>('week');
  const [showInfoTooltip, setShowInfoTooltip] = useState<string | null>(null);

  const setupListeners = async () => {
    try {
      setLoading(true);
      setError(null);

      // Listener pour les membres d'équipe
      const membersQuery = query(
        collection(db, 'teamMembers'),
        orderBy('createdAt', 'desc')
      );
      
      const unsubscribeMembers = onSnapshot(
        membersQuery,
        (snapshot) => {
          const membersData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as TeamMember[];
          
          setTeamMembers(membersData);
          setLoading(false);
        },
        (error) => {
          console.error('Erreur listener membres:', error);
          setError(error as Error);
          setLoading(false);
        }
      );

      // Listener pour les tâches
      const tasksQuery = query(
        collection(db, 'tasks'),
        orderBy('createdAt', 'desc')
      );
      
      const unsubscribeTasks = onSnapshot(
        tasksQuery,
        (snapshot) => {
          const tasksData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Task[];
          
          setTasks(tasksData);
          setLoading(false);
        },
        (error) => {
          console.error('Erreur listener tâches:', error);
          setError(error as Error);
          setLoading(false);
        }
      );

      // Listener pour les produits
      const productsQuery = query(
        collection(db, 'products'),
        orderBy('createdAt', 'desc')
      );
      
      const unsubscribeProducts = onSnapshot(
        productsQuery,
        (snapshot) => {
          const productsData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Product[];
          
          setProducts(productsData);
          setLoading(false);
        },
        (error) => {
          console.error('Erreur listener produits:', error);
          setError(error as Error);
          setLoading(false);
        }
      );

      return () => {
        unsubscribeMembers();
        unsubscribeTasks();
        unsubscribeProducts();
      };
    } catch (err) {
      console.error('Erreur setup listeners:', err);
      setError(err as Error);
      setLoading(false);
      return () => {};
    }
  };

  useEffect(() => {
    const unsubscribe = setupListeners();
    return () => {
      unsubscribe.then(cleanup => cleanup());
    };
  }, []);

  // Fonction utilitaire pour calculer la tendance
  const calculateTrend = (current: number, previous: number): string => {
    if (previous === 0) return '+0%';
    const trend = ((current - previous) / previous) * 100;
    return `${trend > 0 ? '+' : ''}${trend.toFixed(1)}%`;
  };

  // Fonction pour filtrer les données par période
  const filterByTimeframe = (date: Date): boolean => {
    const now = new Date();
    let startDate = new Date();
    
    switch (timeframe) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        break;
      case 'quarter':
        startDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        break;
      default:
        return true;
    }
    
    return date >= startDate;
  };

  // Fonction pour obtenir la période précédente
  const getPreviousPeriodFilter = (date: Date): boolean => {
    const now = new Date();
    let periodStart = new Date();
    let periodEnd = new Date();
    
    switch (timeframe) {
      case 'week':
        periodStart = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
        periodEnd = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        periodStart = new Date(now.getFullYear(), now.getMonth() - 2, now.getDate());
        periodEnd = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        break;
      case 'quarter':
        periodStart = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
        periodEnd = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        break;
      default:
        return false;
    }
    
    return date >= periodStart && date < periodEnd;
  };

  // Calcul des KPIs avec périodes
  const kpis = {
    teamPerformance: {
      taskCompletion: (() => {
        const currentTasks = tasks.filter(t => filterByTimeframe(t.createdAt.toDate()));
        const previousTasks = tasks.filter(t => getPreviousPeriodFilter(t.createdAt.toDate()));
        
        const currentRate = currentTasks.length > 0 
          ? (currentTasks.filter(t => t.status === 'done').length / currentTasks.length * 100)
          : 0;
        const previousRate = previousTasks.length > 0
          ? (previousTasks.filter(t => t.status === 'done').length / previousTasks.length * 100)
          : 0;

        return {
          rate: currentRate,
          trend: calculateTrend(currentRate, previousRate),
          info: 'Taux calculé sur le nombre de tâches terminées par rapport au nombre total de tâches'
        };
      })(),

      productivity: (() => {
        const currentTasks = tasks.filter(t => filterByTimeframe(t.createdAt.toDate()));
        const previousTasks = tasks.filter(t => getPreviousPeriodFilter(t.createdAt.toDate()));

        const calculateProductivityScore = (tasks: Task[]) => {
          if (tasks.length === 0) return 0;

          // Tâches complétées dans les délais
          const completedOnTime = tasks.filter(t => {
            const dueDate = t.dueDate?.toDate();
            const completionDate = t.completedAt?.toDate();
            return t.status === 'done' && dueDate && completionDate && completionDate <= dueDate;
          }).length;

          // Tâches prioritaires complétées
          const highPriorityCompleted = tasks.filter(t => 
            t.status === 'done' && (t.priority === 'high' || t.priority === 'urgent')
          ).length;

          // Tâches respectant les estimations
          const estimatedVsActual = tasks.reduce((acc, t) => {
            if (t.estimatedHours && t.actualHours && t.status === 'done') {
              return acc + (t.estimatedHours >= t.actualHours ? 1 : 0);
            }
            return acc;
          }, 0);

          // Calcul du score total avec pondération
          const completionWeight = 0.5; // 50% pour les délais
          const priorityWeight = 0.3;   // 30% pour les tâches prioritaires
          const estimationWeight = 0.2; // 20% pour les estimations

          const completionScore = tasks.length ? (completedOnTime / tasks.length) * 100 : 0;
          const priorityScore = tasks.length ? (highPriorityCompleted / tasks.length) * 100 : 0;
          const estimationScore = tasks.length ? (estimatedVsActual / tasks.length) * 100 : 0;

          const totalScore = Math.round(
            (completionScore * completionWeight) +
            (priorityScore * priorityWeight) +
            (estimationScore * estimationWeight)
          );

          return Math.min(100, Math.max(0, totalScore));
        };

        const currentScore = calculateProductivityScore(currentTasks);
        const previousScore = calculateProductivityScore(previousTasks);

        return {
          score: currentScore,
          trend: calculateTrend(currentScore, previousScore),
          info: 'Score basé sur les délais (50%), priorités (30%) et estimations (20%)'
        };
      })(),

      workload: (() => {
        const currentTasks = tasks.filter(t => 
          filterByTimeframe(t.createdAt.toDate()) && 
          t.status === 'in-progress'
        );
        const previousTasks = tasks.filter(t => 
          getPreviousPeriodFilter(t.createdAt.toDate()) && 
          t.status === 'in-progress'
        );

        const calculateWorkloadScore = (tasks: Task[]) => {
          if (teamMembers.length === 0) return 0;
          
          // Calculer la charge moyenne par membre
          const tasksPerMember = new Map<string, number>();
          tasks.forEach(task => {
            task.assignees.forEach(assignee => {
              const current = tasksPerMember.get(assignee.id) || 0;
              tasksPerMember.set(assignee.id, current + 1);
            });
          });

          // Calculer la moyenne
          let totalLoad = 0;
          tasksPerMember.forEach(load => totalLoad += load);
          return totalLoad / teamMembers.length;
        };

        const currentScore = calculateWorkloadScore(currentTasks);
        const previousScore = calculateWorkloadScore(previousTasks);

        return {
          score: currentScore,
          trend: calculateTrend(currentScore, previousScore),
          info: 'Nombre moyen de tâches en cours par membre de l\'équipe'
        };
      })()
    },

    projects: {
      active: products.filter(p => p.status === 'in_development').length,
      delayed: (() => {
        const now = new Date();
        const currentDelayed = products.filter(p => {
          const endDate = p.endDate?.toDate();
          return p.status === 'in_development' && endDate && endDate < now;
        }).length;

        const previousPeriodEnd = new Date();
        switch (timeframe) {
          case 'week':
            previousPeriodEnd.setDate(previousPeriodEnd.getDate() - 7);
            break;
          case 'month':
            previousPeriodEnd.setMonth(previousPeriodEnd.getMonth() - 1);
            break;
          case 'quarter':
            previousPeriodEnd.setMonth(previousPeriodEnd.getMonth() - 3);
            break;
        }

        const previousDelayed = products.filter(p => {
          const endDate = p.endDate?.toDate();
          return p.status === 'in_development' && endDate && endDate < previousPeriodEnd;
        }).length;

        return {
          count: currentDelayed,
          trend: calculateTrend(currentDelayed, previousDelayed)
        };
      })(),

      completion: (() => {
        const currentProducts = products.filter(p => filterByTimeframe(p.createdAt.toDate()));
        const previousProducts = products.filter(p => getPreviousPeriodFilter(p.createdAt.toDate()));

        const calculateCompletionRate = (prods: Product[]) => {
          if (prods.length === 0) return 0;
          return (prods.filter(p => p.status === 'deployed').length / prods.length) * 100;
        };

        const currentRate = calculateCompletionRate(currentProducts);
        const previousRate = calculateCompletionRate(previousProducts);

        return {
          rate: currentRate,
          trend: calculateTrend(currentRate, previousRate),
          info: 'Pourcentage de projets déployés par rapport au nombre total de projets'
        };
      })()
    },

    risks: {
      highPriority: (() => {
        const currentHighPriority = tasks.filter(t => 
          filterByTimeframe(t.createdAt.toDate()) &&
          (t.priority === 'high' || t.priority === 'urgent') && 
          t.status !== 'done'
        ).length;

        const previousHighPriority = tasks.filter(t =>
          getPreviousPeriodFilter(t.createdAt.toDate()) &&
          (t.priority === 'high' || t.priority === 'urgent') &&
          t.status !== 'done'
        ).length;

        return {
          count: currentHighPriority,
          trend: calculateTrend(currentHighPriority, previousHighPriority)
        };
      })(),

      overdue: (() => {
        const now = new Date();
        const currentOverdue = tasks.filter(t => {
          const dueDate = t.dueDate?.toDate();
          return dueDate && 
                 filterByTimeframe(t.createdAt.toDate()) &&
                 dueDate < now && 
                 t.status !== 'done';
        }).length;

        const previousOverdue = tasks.filter(t => {
          const dueDate = t.dueDate?.toDate();
          const previousPeriodEnd = new Date();
          switch (timeframe) {
            case 'week':
              previousPeriodEnd.setDate(previousPeriodEnd.getDate() - 7);
              break;
            case 'month':
              previousPeriodEnd.setMonth(previousPeriodEnd.getMonth() - 1);
              break;
            case 'quarter':
              previousPeriodEnd.setMonth(previousPeriodEnd.getMonth() - 3);
              break;
          }
          return dueDate && 
                 getPreviousPeriodFilter(t.createdAt.toDate()) &&
                 dueDate < previousPeriodEnd && 
                 t.status !== 'done';
        }).length;

        return {
          count: currentOverdue,
          trend: calculateTrend(currentOverdue, previousOverdue)
        };
      })(),

      blocked: (() => {
        const currentBlocked = tasks.filter(t => 
          filterByTimeframe(t.createdAt.toDate()) &&
          t.status === 'blocked'
        ).length;

        const previousBlocked = tasks.filter(t =>
          getPreviousPeriodFilter(t.createdAt.toDate()) &&
          t.status === 'blocked'
        ).length;

        return {
          count: currentBlocked,
          trend: calculateTrend(currentBlocked, previousBlocked)
        };
      })(),

      info: 'Tâches à risque basées sur la priorité, les délais et les blocages'
    }
  };

  // Configuration des KPIs par rôle
  const roleKPIs = {
    viewer: ['teamPerformance.taskCompletion', 'teamPerformance.workload'],
    developer: ['teamPerformance.taskCompletion', 'teamPerformance.productivity', 'teamPerformance.workload'],
    team_lead: ['teamPerformance.taskCompletion', 'teamPerformance.productivity', 'teamPerformance.workload', 'projects.active', 'projects.delayed'],
    manager: ['teamPerformance.taskCompletion', 'teamPerformance.productivity', 'teamPerformance.workload', 'projects.active', 'projects.delayed', 'projects.completion', 'risks.highPriority', 'risks.overdue', 'risks.blocked'],
    admin: ['teamPerformance.taskCompletion', 'teamPerformance.productivity', 'teamPerformance.workload', 'projects.active', 'projects.delayed', 'projects.completion', 'risks.highPriority', 'risks.overdue', 'risks.blocked'],
    superadmin: ['teamPerformance.taskCompletion', 'teamPerformance.productivity', 'teamPerformance.workload', 'projects.active', 'projects.delayed', 'projects.completion', 'risks.highPriority', 'risks.overdue', 'risks.blocked']
  };

  // Fonction pour vérifier si un KPI doit être affiché pour le rôle actuel
  const shouldShowKPI = (kpiPath: string) => {
    const userRole = userProfile?.role || 'viewer';
    return roleKPIs[userRole]?.includes(kpiPath);
  };

  // Prepare chart data
  const chartData = {
    labels: ['Tâches complétées', 'Productivité', 'Charge de travail', 'Qualité', 'Collaboration'],
    datasets: [
      {
        label: 'Performance actuelle',
        data: [
          kpis.teamPerformance.taskCompletion.rate.toFixed(1),
          kpis.teamPerformance.productivity.score,
          85, // Normalized workload score for visualization
          88, // Quality score (example data)
          92  // Collaboration score (example data)
        ],
        backgroundColor: 'rgba(59, 130, 246, 0.5)', // blue-500 with opacity
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1
      },
      {
        label: 'Objectifs',
        data: [95, 90, 80, 92, 95],
        backgroundColor: 'rgba(147, 51, 234, 0.3)', // purple-600 with opacity
        borderColor: 'rgb(147, 51, 234)',
        borderWidth: 1,
        borderDash: [5, 5]
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        type: 'linear' as const,
        beginAtZero: true,
        max: 100,
        grid: {
          color: 'rgba(156, 163, 175, 0.1)' // gray-400 with opacity
        },
        ticks: {
          callback: (value: number | string) => `${value}%`
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    },
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          boxWidth: 12,
          usePointStyle: true
        }
      },
      tooltip: {
        callbacks: {
          label: function(tooltipItem: TooltipItem<"bar">) {
            return `${tooltipItem.dataset.label || ''}: ${tooltipItem.raw}%`;
          }
        }
      }
    }
  };

  if (loading) {
    return <LoadingState message="Chargement du tableau de bord..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={() => setupListeners()} />;
  }

  return (
    <div className="space-y-4">
      {/* En-tête */}
      <div className="bg-gradient-to-br from-eyone-blue via-eyone-blue/90 to-indigo-600 rounded-lg shadow-lg overflow-hidden">
        <div className="p-5 sm:p-7">
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6 sm:mb-8">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-inner">
                <Activity className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl font-bold text-white truncate">
                  Bonjour, {userProfile?.displayName || 'Manager'}
                </h1>
                <p className="text-blue-100 text-sm sm:text-base mt-1">
                  Vue d'ensemble équipe & projets
                </p>
              </div>
            </div>

            {/* Timeframe Buttons */}
            <div className="flex gap-2 sm:gap-3 mt-2 sm:mt-0 sm:ml-auto">
              {(['week', 'month', 'quarter'] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setTimeframe(period)}
                  className={`flex-1 sm:flex-initial px-2 sm:px-4 py-2 sm:py-2.5 rounded-lg text-xs sm:text-base transition-all ${
                    timeframe === period
                      ? 'bg-white text-eyone-blue dark:bg-white/90 shadow-lg font-medium'
                      : 'text-white hover:bg-white/10 backdrop-blur-sm'
                  }`}
                >
                  {period === 'week' ? 'S' :
                   period === 'month' ? 'M' : 'T'}
                  <span className="hidden sm:inline">
                    {period === 'week' ? 'emaine' :
                     period === 'month' ? 'ois' : 'rimestre'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {/* Performance de l'équipe */}
            {shouldShowKPI('teamPerformance.taskCompletion') && (
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 sm:p-5 transition-all hover:bg-white/20">
                <div className="flex items-center gap-2 sm:gap-3 mb-3">
                  <Activity className="w-5 h-5 sm:w-6 sm:h-6 text-blue-100" />
                  <span className="text-sm sm:text-base font-medium text-blue-100 line-clamp-1">Performance</span>
                  <button
                    onClick={() => setShowInfoTooltip(showInfoTooltip === 'performance' ? null : 'performance')}
                    className="ml-auto hover:text-white transition-colors text-blue-100"
                  >
                    <Info className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
                <div className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
                  {kpis.teamPerformance.taskCompletion.rate.toFixed(1)}%
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2 mt-2 text-xs sm:text-sm text-green-300">
                  <ArrowUp className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                  {kpis.teamPerformance.taskCompletion.trend}
                </div>
                {showInfoTooltip === 'performance' && (
                  <div className="mt-3 p-2 sm:p-3 bg-black/20 backdrop-blur-sm rounded-lg text-xs sm:text-sm text-blue-100 animate-fadeIn">
                    {kpis.teamPerformance.taskCompletion.info}
                  </div>
                )}
              </div>
            )}

            {/* Projets actifs */}
            {shouldShowKPI('projects.active') && (
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 sm:p-5 transition-all hover:bg-white/20">
                <div className="flex items-center gap-2 sm:gap-3 mb-3">
                  <Package className="w-5 h-5 sm:w-6 sm:h-6 text-blue-100" />
                  <span className="text-sm sm:text-base font-medium text-blue-100 line-clamp-1">Projets</span>
                  <button
                    onClick={() => setShowInfoTooltip(showInfoTooltip === 'projects' ? null : 'projects')}
                    className="ml-auto hover:text-white transition-colors text-blue-100"
                  >
                    <Info className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
                <div className="text-2xl sm:text-4xl font-bold text-white tracking-tight">{kpis.projects.active}</div>
                <div className="text-xs sm:text-sm text-blue-200 dark:text-blue-300 mt-2">
                  {kpis.projects.delayed.count} en retard
                </div>
                {showInfoTooltip === 'projects' && (
                  <div className="mt-3 p-2 sm:p-3 bg-black/20 backdrop-blur-sm rounded-lg text-xs sm:text-sm text-blue-100 animate-fadeIn">
                    {kpis.projects.completion.info}
                  </div>
                )}
              </div>
            )}

            {/* Productivité */}
            {shouldShowKPI('teamPerformance.productivity') && (
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 sm:p-5 transition-all hover:bg-white/20">
                <div className="flex items-center gap-2 sm:gap-3 mb-3">
                  <Brain className="w-5 h-5 sm:w-6 sm:h-6 text-blue-100" />
                  <span className="text-sm sm:text-base font-medium text-blue-100 line-clamp-1">Productivité</span>
                  <button
                    onClick={() => setShowInfoTooltip(showInfoTooltip === 'productivity' ? null : 'productivity')}
                    className="ml-auto hover:text-white transition-colors text-blue-100"
                  >
                    <Info className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
                <div className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
                  {kpis.teamPerformance.productivity.score}%
                </div>
                <div className="text-xs sm:text-sm text-green-300 dark:text-green-400 mt-2">
                  {kpis.teamPerformance.productivity.trend}
                </div>
                {showInfoTooltip === 'productivity' && (
                  <div className="mt-3 p-2 sm:p-3 bg-black/20 backdrop-blur-sm rounded-lg text-xs sm:text-sm text-blue-100 animate-fadeIn">
                    {kpis.teamPerformance.productivity.info}
                  </div>
                )}
              </div>
            )}

            {/* Risques */}
            {shouldShowKPI('risks.highPriority') && (
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 sm:p-5 transition-all hover:bg-white/20">
                <div className="flex items-center gap-2 sm:gap-3 mb-3">
                  <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-blue-100" />
                  <span className="text-sm sm:text-base font-medium text-blue-100 line-clamp-1">Risques</span>
                  <button
                    onClick={() => setShowInfoTooltip(showInfoTooltip === 'risks' ? null : 'risks')}
                    className="ml-auto hover:text-white transition-colors text-blue-100"
                  >
                    <Info className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
                <div className="text-2xl sm:text-4xl font-bold text-white tracking-tight">{kpis.risks.highPriority.count}</div>
                <div className="text-xs sm:text-sm text-blue-200 dark:text-blue-300 mt-2">
                  {kpis.risks.overdue.count} tâches en retard
                </div>
                {showInfoTooltip === 'risks' && (
                  <div className="mt-3 p-2 sm:p-3 bg-black/20 backdrop-blur-sm rounded-lg text-xs sm:text-sm text-blue-100 animate-fadeIn">
                    {kpis.risks.info}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grille principale */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance de l'équipe */}
        {(shouldShowKPI('teamPerformance.taskCompletion') || 
          shouldShowKPI('teamPerformance.productivity') || 
          shouldShowKPI('teamPerformance.workload')) && (
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Performance de l'équipe</h2>
              <button 
                onClick={() => navigate('/workload')}
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
              >
                Voir détails
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-300">Productivité</span>
                  <span className="text-xs text-green-600 dark:text-green-400">
                    {kpis.teamPerformance.productivity.trend}
                  </span>
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {kpis.teamPerformance.productivity.score}%
                </div>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-300">Tâches complétées</span>
                  <span className="text-xs text-green-600 dark:text-green-400">
                    {kpis.teamPerformance.taskCompletion.trend}
                  </span>
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {kpis.teamPerformance.taskCompletion.rate.toFixed(1)}%
                </div>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-300">Charge moyenne</span>
                  <span className="text-xs text-red-600 dark:text-red-400">
                    {kpis.teamPerformance.workload.trend}
                  </span>
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {kpis.teamPerformance.workload.score.toFixed(1)}
                </div>
              </div>
            </div>

            {/* Graphique de performance */}
            <div className="h-64 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>
        )}

        {/* Top contributeurs - visible pour team_lead et supérieurs */}
        {userProfile?.role && ['team_lead', 'manager', 'admin', 'superadmin'].includes(userProfile.role) && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Top contributeurs</h2>
              <button 
                onClick={() => navigate('/team')}
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
              >
                Voir l'équipe
              </button>
            </div>
            <div className="space-y-4">
              {teamMembers.slice(0, 5).map((member, index) => {
                const memberTasks = tasks.filter(t => 
                  t.assignees.some(a => a.id === member.id)
                );
                const completedTasks = memberTasks.filter(t => t.status === 'done');
                const completionRate = memberTasks.length ? 
                  (completedTasks.length / memberTasks.length) * 100 : 0;

                return (
                  <div key={member.id} className="flex items-center gap-4">
                    <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={member.avatar}
                            alt={member.name}
                            className="w-8 h-8 rounded-full"
                          />
                          <div>
                            <h3 className="font-medium text-gray-900 dark:text-white truncate max-w-[150px]">
                              {member.name}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-[150px]">{member.role}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-gray-900 dark:text-white">
                            {completionRate.toFixed(0)}%
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {completedTasks.length}/{memberTasks.length} tâches
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Projets - visible pour team_lead et supérieurs */}
        {userProfile?.role && ['team_lead', 'manager', 'admin', 'superadmin'].includes(userProfile.role) && (
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Projets en cours</h2>
              <button 
                onClick={() => navigate('/products')}
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1"
              >
                Voir tous les projets
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {products
                .filter(p => p.status === 'in_development')
                .slice(0, 3)
                .map(product => {
                  const productTasks = tasks.filter(t => t.productId === product.id);
                  const completedTasks = productTasks.filter(t => t.status === 'done');
                  const inProgressTasks = productTasks.filter(t => t.status === 'in-progress');
                  const todoTasks = productTasks.filter(t => t.status === 'todo');
                  const progress = productTasks.length > 0 ? 
                    (completedTasks.length / productTasks.length) * 100 : 0;

                  // Calculer les jours restants
                  const endDate = product.endDate?.toDate();
                  const daysRemaining = endDate ? Math.ceil((endDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : null;
                  const isOverdue = daysRemaining !== null && daysRemaining < 0;

                  return (
                    <div key={product.id} className="p-5 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700/50 dark:to-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-600 hover:shadow-lg transition-shadow">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-gray-900 dark:text-white text-lg">{product.name}</h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              progress >= 75 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                              progress >= 50 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                              'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                            }`}>
                              {progress.toFixed(0)}% complété
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                            {product.description || 'Aucune description disponible'}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600">
                          <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                            {productTasks.length}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">Total tâches</div>
                        </div>
                        <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600">
                          <div className="text-lg font-bold text-green-600 dark:text-green-400">
                            {completedTasks.length}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">Terminées</div>
                        </div>
                        <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600">
                          <div className="text-lg font-bold text-yellow-600 dark:text-yellow-400">
                            {inProgressTasks.length}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">En cours</div>
                        </div>
                        <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600">
                          <div className="text-lg font-bold text-red-600 dark:text-red-400">
                            {todoTasks.length}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">À faire</div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Progression globale</span>
                          <span className="font-medium text-gray-900 dark:text-white">{progress.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-3 overflow-hidden">
                          <div
                            className={`h-3 rounded-full transition-all duration-500 ease-out ${
                              progress >= 75 ? 'bg-gradient-to-r from-green-400 to-green-500' :
                              progress >= 50 ? 'bg-gradient-to-r from-yellow-400 to-yellow-500' :
                              'bg-gradient-to-r from-red-400 to-red-500'
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        
                        {daysRemaining !== null && (
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Échéance</span>
                            <span className={`font-medium ${
                              isOverdue 
                                ? 'text-red-600 dark:text-red-400' 
                                : daysRemaining <= 7 
                                ? 'text-yellow-600 dark:text-yellow-400'
                                : 'text-green-600 dark:text-green-400'
                            }`}>
                              {isOverdue 
                                ? `${Math.abs(daysRemaining)} jour(s) en retard`
                                : daysRemaining === 0 
                                ? 'Aujourd\'hui'
                                : `${daysRemaining} jour(s) restant(s)`
                              }
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              
              {products.filter(p => p.status === 'in_development').length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Package className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                  <p className="text-lg font-medium">Aucun projet en cours</p>
                  <p className="text-sm">Commencez par créer un nouveau projet</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Alertes et risques - visible pour manager et supérieurs */}
        {userProfile?.role && ['manager', 'admin', 'superadmin'].includes(userProfile.role) && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Alertes et risques</h2>
              <button 
                onClick={() => navigate('/taskforce')}
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
              >
                Voir les tâches
              </button>
            </div>
            <div className="space-y-4">
              {kpis.risks.highPriority.count > 0 && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <div className="flex items-center gap-2 text-red-800 dark:text-red-300 mb-2">
                    <AlertTriangle className="w-5 h-5" />
                    <h3 className="font-medium">Tâches prioritaires</h3>
                  </div>
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {kpis.risks.highPriority.count} tâches haute priorité nécessitent votre attention
                  </p>
                </div>
              )}

              {kpis.risks.overdue.count > 0 && (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <div className="flex items-center gap-2 text-yellow-800 dark:text-yellow-300 mb-2">
                    <Clock className="w-5 h-5" />
                    <h3 className="font-medium">Tâches en retard</h3>
                  </div>
                  <p className="text-sm text-yellow-600 dark:text-yellow-400">
                    {kpis.risks.overdue.count} tâches ont dépassé leur date d'échéance
                  </p>
                </div>
              )}

              {kpis.projects.delayed.count > 0 && (
                <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
                  <div className="flex items-center gap-2 text-orange-800 dark:text-orange-300 mb-2">
                    <Package className="w-5 h-5" />
                    <h3 className="font-medium">Projets en retard</h3>
                  </div>
                  <p className="text-sm text-orange-600 dark:text-orange-400">
                    {kpis.projects.delayed.count} projets sont en retard sur le planning
                    <span className="ml-2 text-xs">
                      ({kpis.projects.delayed.trend})
                    </span>
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;