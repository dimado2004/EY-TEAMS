import React from 'react';
import { BookOpen, Award, Target, Users, Brain, TrendingUp, Plus } from 'lucide-react';

const CareerDevelopment: React.FC = () => {
  const mockCareerPlan = {
    goals: {
      shortTerm: [
        'Maîtriser React Hooks avancés',
        'Obtenir la certification AWS'
      ],
      midTerm: [
        'Devenir Tech Lead',
        'Contribuer à des projets open source'
      ],
      longTerm: [
        'Diriger une équipe de développement',
        'Créer une startup tech'
      ]
    },
    skills: {
      current: [
        'React',
        'TypeScript',
        'Node.js',
        'Git',
        'AWS'
      ],
      desired: [
        'GraphQL',
        'Kubernetes',
        'Machine Learning',
        'Leadership'
      ]
    },
    certifications: {
      completed: [
        {
          name: 'AWS Developer Associate',
          date: '2024-01-15',
          issuer: 'Amazon Web Services'
        },
        {
          name: 'Professional Scrum Master',
          date: '2023-11-20',
          issuer: 'Scrum.org'
        }
      ],
      planned: [
        {
          name: 'Google Cloud Professional',
          targetDate: '2024-06-01'
        },
        {
          name: 'Kubernetes Administrator',
          targetDate: '2024-08-15'
        }
      ]
    },
    mentorship: {
      mentor: 'Sarah Johnson',
      mentees: ['Michael Chen', 'Emma Wilson']
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-6">
          <Brain className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Développement de Carrière</h2>
            <p className="text-purple-100">Planifiez et suivez votre progression professionnelle</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5" />
              <span>Objectifs</span>
            </div>
            <div className="text-2xl font-bold">
              {Object.values(mockCareerPlan.goals).flat().length}
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-5 h-5" />
              <span>Certifications</span>
            </div>
            <div className="text-2xl font-bold">
              {mockCareerPlan.certifications.completed.length}
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-5 h-5" />
              <span>Mentorés</span>
            </div>
            <div className="text-2xl font-bold">
              {mockCareerPlan.mentorship.mentees.length}
            </div>
          </div>
        </div>
      </div>

      {/* Objectifs */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Objectifs de Carrière</h3>
        <div className="space-y-6">
          {/* Court terme */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-gray-900">Court Terme (3-6 mois)</h4>
              <button className="text-blue-600 hover:text-blue-700">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {mockCareerPlan.goals.shortTerm.map((goal, index) => (
                <div key={index} className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                  <Target className="w-5 h-5 text-blue-600" />
                  <span>{goal}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Moyen terme */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-gray-900">Moyen Terme (6-12 mois)</h4>
              <button className="text-blue-600 hover:text-blue-700">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {mockCareerPlan.goals.midTerm.map((goal, index) => (
                <div key={index} className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                  <span>{goal}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Long terme */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-gray-900">Long Terme (1-3 ans)</h4>
              <button className="text-blue-600 hover:text-blue-700">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {mockCareerPlan.goals.longTerm.map((goal, index) => (
                <div key={index} className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                  <Brain className="w-5 h-5 text-green-600" />
                  <span>{goal}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Compétences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Compétences Actuelles</h3>
          <div className="flex flex-wrap gap-2">
            {mockCareerPlan.skills.current.map((skill, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Compétences à Acquérir</h3>
          <div className="flex flex-wrap gap-2">
            {mockCareerPlan.skills.desired.map((skill, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Certifications */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Certifications</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-4">Certifications Obtenues</h4>
            <div className="space-y-4">
              {mockCareerPlan.certifications.completed.map((cert, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="font-medium text-gray-900">{cert.name}</h5>
                      <p className="text-sm text-gray-600">{cert.issuer}</p>
                    </div>
                    <Award className="w-5 h-5 text-yellow-500" />
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    Obtenue le {new Date(cert.date).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-4">Certifications Planifiées</h4>
            <div className="space-y-4">
              {mockCareerPlan.certifications.planned.map((cert, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="font-medium text-gray-900">{cert.name}</h5>
                      <p className="text-sm text-gray-600">
                        Prévue pour {new Date(cert.targetDate).toLocaleDateString()}
                      </p>
                    </div>
                    <BookOpen className="w-5 h-5 text-blue-500" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mentorat */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Programme de Mentorat</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mockCareerPlan.mentorship.mentor && (
            <div>
              <h4 className="font-medium text-gray-900 mb-4">Mon Mentor</h4>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-900">{mockCareerPlan.mentorship.mentor}</h5>
                    <p className="text-sm text-gray-600">Mentor actif</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div>
            <h4 className="font-medium text-gray-900 mb-4">Mes Mentorés</h4>
            <div className="space-y-4">
              {mockCareerPlan.mentorship.mentees.map((mentee, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                      <Users className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900">{mentee}</h5>
                      <p className="text-sm text-gray-600">Mentoré actif</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CareerDevelopment;