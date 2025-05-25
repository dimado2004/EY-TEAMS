import React, { useState, useEffect } from 'react';
import { 
  BarChart2, Users, Calendar, CheckSquare, TrendingUp, Target, Award, 
  Brain, Clock, Star, Package, AlertTriangle, Filter,
  ChevronRight, ArrowUp, ArrowDown, Minus, Activity, Zap, Info, X,
  Eye, Search
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { teamService } from '../services/teamService';
import { taskService } from '../services/taskService';
import { productService } from '../services/productService';
import type { TeamMember, Task, Product } from '../types';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import { useNavigate } from 'react-router-dom';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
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
  const [showFilters, setShowFilters] = useState(false);
  const [showInfoTooltip, setShowInfoTooltip] = useState<string | null>(null);

  // États des filtres
  const [filters, setFilters] = useState({
    projectStatus: [] as string[],
    priority: [] as ('low' | 'medium' | 'high')[],
    teamMembers: [] as string[],
    dateRange: {
      start: '',
      end: ''
    },
    search: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [membersData, tasksData, productsData] = await Promise.all([
        teamService.getAllMembers(),
        taskService.getAllTasks(),
        productService.getAllProducts()
      ]);
      setTeamMembers(membersData);
      setTasks(tasksData);
      setProducts(productsData);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  // Calcul des KPIs
  const kpis = {
    teamPerformance: {
      taskCompletion: {
        rate: tasks.filter(t => t.status === 'done').length / tasks.length * 100 || 0,
        trend: '+8%',
        info: 'Taux calculé sur le nombre de tâches terminées par rapport au nombre total de tâches'
      },
      productivity: {
        score: 85,
        trend: '+12%',
        info: 'Score basé sur le temps moyen de complétion des tâches et le respect des délais'
      },
      workload: {
        score: teamMembers.reduce((acc, member) => {
          const memberTasks = tasks.filter(t => t.assignees.some(a => a.id === member.id));
          return acc + memberTasks.length;
        }, 0) / teamMembers.length,
        trend: '-5%',
        info: 'Nombre moyen de tâches par membre de l\'équipe'
      }
    },

    projects: {
      active: products.filter(p => p.status === 'in_development').length,
      delayed: products.filter(p => {
        const endDate = p.endDate?.toDate();
        return endDate && endDate < new Date() && p.status !== 'deployed';
      }).length,
      completion: {
        rate: products.filter(p => p.status === 'deployed').length / products.length * 100 || 0,
        trend: '+15%',
        info: 'Pourcentage de projets déployés par rapport au nombre total de projets'
      }
    },

    risks: {
      highPriority: tasks.filter(t => t.priority === 'high' && t.status !== 'done').length,
      overdue: tasks.filter(t => {
        const dueDate = t.dueDate.toDate();
        return dueDate < new Date() && t.status !== 'done';
      }).length,
      blocked: tasks.filter(t => t.status === 'blocked').length || 0,
      info: 'Tâches à risque basées sur la priorité, les délais et les blocages'
    }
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
        beginAtZero: true,
        max: 100,
        grid: {
          color: 'rgba(156, 163, 175, 0.1)' // gray-400 with opacity
        },
        ticks: {
          callback: (value: number) => `${value}%`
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
          label: function(context: any) {
            return `${context.dataset.label}: ${context.raw}%`;
          }
        }
      }
    }
  };

  if (loading) {
    return <LoadingState message="Chargement du tableau de bord..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-eyone-blue to-eyone-blue/80 dark:from-blue-900 dark:to-indigo-900 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">
              Bonjour, {userProfile?.displayName || 'Manager'}
            </h1>
            <p className="text-blue-100 dark:text-blue-200 mt-1">
              Voici une vue d'ensemble de votre équipe et de vos projets
            </p>
          </div>
          <div className="flex gap-2">
            {(['week', 'month', 'quarter'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setTimeframe(period)}
                className={`px-3 py-1 rounded-lg text-sm ${
                  timeframe === period
                    ? 'bg-white text-eyone-blue dark:bg-white/90'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                {period === 'week' ? 'Semaine' :
                 period === 'month' ? 'Mois' : 'Trimestre'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5" />
              <span>Performance équipe</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'performance' ? null : 'performance')}
                className="ml-auto"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold">
              {kpis.teamPerformance.taskCompletion.rate.toFixed(1)}%
            </div>
            <div className="flex items-center gap-1 text-sm text-green-300">
              <ArrowUp className="w-4 h-4" />
              {kpis.teamPerformance.taskCompletion.trend}
            </div>
            {showInfoTooltip === 'performance' && (
              <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
                {kpis.teamPerformance.taskCompletion.info}
              </div>
            )}
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-5 h-5" />
              <span>Projets actifs</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'projects' ? null : 'projects')}
                className="ml-auto"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold">{kpis.projects.active}</div>
            <div className="text-sm text-blue-200 dark:text-blue-300">
              {kpis.projects.delayed} en retard
            </div>
            {showInfoTooltip === 'projects' && (
              <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
                {kpis.projects.completion.info}
              </div>
            )}
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-5 h-5" />
              <span>Productivité</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'productivity' ? null : 'productivity')}
                className="ml-auto"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold">
              {kpis.teamPerformance.productivity.score}%
            </div>
            <div className="text-sm text-green-300 dark:text-green-400">
              {kpis.teamPerformance.productivity.trend}
            </div>
            {showInfoTooltip === 'productivity' && (
              <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
                {kpis.teamPerformance.productivity.info}
              </div>
            )}
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5" />
              <span>Risques</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'risks' ? null : 'risks')}
                className="ml-auto"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold">{kpis.risks.highPriority}</div>
            <div className="text-sm text-blue-200 dark:text-blue-300">
              {kpis.risks.overdue} tâches en retard
            </div>
            {showInfoTooltip === 'risks' && (
              <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
                {kpis.risks.info}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grille principale */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance de l'équipe */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Performance de l'équipe</h2>
            <button 
              onClick={() => navigate('/performance-analytics')}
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

        {/* Top contributeurs */}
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

        {/* Projets en cours */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Projets en cours</h2>
            <button 
              onClick={() => navigate('/products')}
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
            >
              Voir tous les projets
            </button>
          </div>

          <div className="space-y-4">
            {products
              .filter(p => p.status === 'in_development')
              .slice(0, 3)
              .map(product => {
                const productTasks = tasks.filter(t => t.productId === product.id);
                const completedTasks = productTasks.filter(t => t.status === 'done');
                const progress = productTasks.length ? 
                  (completedTasks.length / productTasks.length) * 100 : 0;

                return (
                  <div key={product.id} className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">{product.name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                          {product.description}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        progress >= 75 ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                        progress >= 50 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                        'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                      }`}>
                        {progress.toFixed(0)}% complété
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Équipe:</span>
                        <span className="ml-1 font-medium text-gray-900 dark:text-white">
                          {product.metadata?.teamSize || 0} membres
                        </span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Tâches:</span>
                        <span className="ml-1 font-medium text-gray-900 dark:text-white">
                          {completedTasks.length}/{productTasks.length}
                        </span>
                      </div>
                    </div>

                    <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          progress >= 75 ? 'bg-green-500' :
                          progress >= 50 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Alertes et risques */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Alertes et risques</h2>
            <button 
              onClick={() => navigate('/tasks')}
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
            >
              Voir les tâches
            </button>
          </div>
          <div className="space-y-4">
            {kpis.risks.highPriority > 0 && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="flex items-center gap-2 text-red-800 dark:text-red-300 mb-2">
                  <AlertTriangle className="w-5 h-5" />
                  <h3 className="font-medium">Tâches prioritaires</h3>
                </div>
                <p className="text-sm text-red-600 dark:text-red-400">
                  {kpis.risks.highPriority} tâches haute priorité nécessitent votre attention
                </p>
              </div>
            )}

            {kpis.risks.overdue > 0 && (
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <div className="flex items-center gap-2 text-yellow-800 dark:text-yellow-300 mb-2">
                  <Clock className="w-5 h-5" />
                  <h3 className="font-medium">Tâches en retard</h3>
                </div>
                <p className="text-sm text-yellow-600 dark:text-yellow-400">
                  {kpis.risks.overdue} tâches ont dépassé leur date d'échéance
                </p>
              </div>
            )}

            {kpis.projects.delayed > 0 && (
              <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
                <div className="flex items-center gap-2 text-orange-800 dark:text-orange-300 mb-2">
                  <Package className="w-5 h-5" />
                  <h3 className="font-medium">Projets en retard</h3>
                </div>
                <p className="text-sm text-orange-600 dark:text-orange-400">
                  {kpis.projects.delayed} projets sont en retard sur le planning
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;