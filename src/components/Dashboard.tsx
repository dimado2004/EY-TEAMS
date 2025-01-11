import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  BarChart2, Users, Calendar, CheckSquare, TrendingUp, Target, Award, 
  Brain, Clock, DollarSign, Star, Package, AlertTriangle 
} from 'lucide-react';
import { teamService } from '../services/teamService';
import { taskService } from '../services/taskService';
import { productService } from '../services/productService';
import type { TeamMember, Task, Product } from '../types';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';

const Dashboard: React.FC = () => {
  const { userProfile } = useAuth();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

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

  // Calcul des métriques
  const metrics = {
    tasks: {
      total: tasks.length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t.status === 'done').length,
      completion: tasks.length ? (tasks.filter(t => t.status === 'done').length / tasks.length) * 100 : 0
    },
    products: {
      total: products.length,
      active: products.filter(p => p.status === 'active').length,
      draft: products.filter(p => p.status === 'draft').length,
      archived: products.filter(p => p.status === 'archived').length
    },
    team: {
      activityRate: 85, // À calculer en fonction des tâches assignées et complétées
      averageCompletion: tasks.length ? 
        (tasks.filter(t => t.status === 'done').length / tasks.length) * 100 : 0,
      topContributors: teamMembers
        .map(member => ({
          member,
          completedTasks: tasks.filter(t => t.assigneeId === member.id && t.status === 'done').length
        }))
        .sort((a, b) => b.completedTasks - a.completedTasks)
        .slice(0, 5)
    }
  };

  // Fonction pour calculer la répartition financière
  const calculateFinancialDistribution = () => {
    const distribution = teamMembers.map(member => {
      const memberTasks = tasks.filter(task => task.assigneeId === member.id);
      let totalAmount = 0;
      let productContributions: { productId: string; amount: number }[] = [];

      memberTasks.forEach(task => {
        const product = products.find(p => p.id === task.productId);
        if (product) {
          const productTasks = tasks.filter(t => t.productId === product.id);
          const contributionShare = product.price / productTasks.length;
          totalAmount += contributionShare;

          const existingContribution = productContributions.find(pc => pc.productId === product.id);
          if (existingContribution) {
            existingContribution.amount += contributionShare;
          } else {
            productContributions.push({
              productId: product.id,
              amount: contributionShare
            });
          }
        }
      });

      return {
        member,
        totalAmount,
        productContributions
      };
    });

    return distribution.sort((a, b) => b.totalAmount - a.totalAmount);
  };

  if (loading) {
    return <LoadingState message="Chargement du tableau de bord..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  const financialDistribution = calculateFinancialDistribution();
  const totalBudget = products.reduce((acc, product) => acc + product.price, 0);

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Bienvenue, {userProfile?.displayName || 'Utilisateur'}
        </h1>
        <p className="text-gray-600 mt-2">
          Voici un aperçu de vos activités et de vos tâches en cours
        </p>
      </div>

      {/* Vue d'ensemble */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <CheckSquare className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Tâches en cours</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.tasks.inProgress}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <Package className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Produits actifs</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.products.active}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="bg-purple-100 p-3 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Taux d'activité</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.team.activityRate}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <BarChart2 className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Taux de complétion</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.team.averageCompletion.toFixed(1)}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Équipe et Tâches */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Liste des membres */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Membres de l'équipe
          </h2>
          <div className="space-y-4">
            {teamMembers.map(member => (
              <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-10 h-10 rounded-full"
                  />
                  <div>
                    <h3 className="font-medium text-gray-900">{member.name}</h3>
                    <p className="text-sm text-gray-600">{member.role}</p>
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  {tasks.filter(t => t.assigneeId === member.id && t.status === 'in-progress').length} tâches en cours
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Progression des tâches */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-blue-600" />
            Progression des tâches
          </h2>
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{metrics.tasks.total}</div>
                <div className="text-sm text-gray-600">Total</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">{metrics.tasks.inProgress}</div>
                <div className="text-sm text-gray-600">En cours</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{metrics.tasks.completed}</div>
                <div className="text-sm text-gray-600">Terminées</div>
              </div>
            </div>

            <div className="space-y-4">
              {['todo', 'in-progress', 'review', 'done'].map((status) => {
                const count = tasks.filter(t => t.status === status).length;
                const percentage = (count / metrics.tasks.total) * 100 || 0;
                return (
                  <div key={status}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600 capitalize">{status.replace('-', ' ')}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          status === 'done' ? 'bg-green-500' :
                          status === 'in-progress' ? 'bg-yellow-500' :
                          status === 'review' ? 'bg-purple-500' :
                          'bg-gray-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* État des produits */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
          <Package className="w-5 h-5 text-blue-600" />
          État des produits
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(product => {
            const productTasks = tasks.filter(t => t.productId === product.id);
            const completedTasks = productTasks.filter(t => t.status === 'done').length;
            const progress = productTasks.length ? (completedTasks / productTasks.length) * 100 : 0;
            
            return (
              <div key={product.id} className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-medium text-gray-900">{product.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{product.price.toLocaleString()}€</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    product.status === 'active' ? 'bg-green-100 text-green-800' :
                    product.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {product.status}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Progression</span>
                    <span>{progress.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{completedTasks}/{productTasks.length} tâches</span>
                    <span>{new Date(product.endDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top contributeurs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-blue-600" />
            Top contributeurs
          </h2>
          <div className="space-y-4">
            {metrics.team.topContributors.map(({ member, completedTasks }, index) => (
              <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 flex items-center justify-center bg-blue-100 text-blue-600 rounded-full font-bold">
                    {index + 1}
                  </div>
                  <div className="flex items-center gap-3">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <h3 className="font-medium text-gray-900">{member.name}</h3>
                      <p className="text-sm text-gray-600">{completedTasks} tâches complétées</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span className="font-medium">{member.points} pts</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Répartition financière */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-blue-600" />
            Répartition financière
          </h2>
          <div className="space-y-4">
            {financialDistribution.slice(0, 5).map(({ member, totalAmount }) => (
              <div key={member.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-8 h-8 rounded-full"
                    />
                    <span className="font-medium text-gray-900">{member.name}</span>
                  </div>
                  <span className="font-medium">{totalAmount.toLocaleString()}€</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${(totalAmount / totalBudget) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;