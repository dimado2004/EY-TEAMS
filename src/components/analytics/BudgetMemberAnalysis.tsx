import React from 'react';
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';

interface BudgetMemberAnalysisProps {
  members: {
    member: {
      id: string;
      name: string;
      role: string;
      avatar: string;
    };
    allocated: number;
    spent: number;
    projects: number;
    efficiency: number;
  }[];
}

const BudgetMemberAnalysis: React.FC<BudgetMemberAnalysisProps> = ({ members }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Rendement par membre</h3>
      <div className="space-y-6">
        {members
          .sort((a, b) => b.allocated - a.allocated)
          .map(({ member, allocated, spent, projects, efficiency }) => {
            const status = efficiency > 20 ? 'positive' : efficiency > 5 ? 'neutral' : 'negative';

            return (
              <div key={member.id} className="border border-gray-100 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div>
                      <h4 className="font-medium text-gray-900">{member.name}</h4>
                      <p className="text-sm text-gray-600">{member.role}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Budget alloué</div>
                    <div className="font-medium text-gray-900">
                      {allocated.toLocaleString()}€
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm text-gray-600">Dépensé</div>
                    <div className="font-medium text-gray-900">
                      {spent.toLocaleString()}€
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Projets actifs</div>
                    <div className="font-medium text-gray-900">{projects}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Efficacité</div>
                    <div className="flex items-center gap-1">
                      {status === 'positive' && <ArrowUp className="w-4 h-4 text-green-500" />}
                      {status === 'neutral' && <Minus className="w-4 h-4 text-yellow-500" />}
                      {status === 'negative' && <ArrowDown className="w-4 h-4 text-red-500" />}
                      <span className={`font-medium ${
                        status === 'positive' ? 'text-green-600' :
                        status === 'neutral' ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {efficiency.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Barre de progression */}
                <div className="mt-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        status === 'positive' ? 'bg-green-500' :
                        status === 'neutral' ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                      style={{ width: `${(spent / allocated) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default BudgetMemberAnalysis;