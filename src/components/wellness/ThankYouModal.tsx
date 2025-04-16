import React from 'react';
import { Trophy, Star, Award, X, Heart } from 'lucide-react';

interface ThankYouModalProps {
  onClose: () => void;
  points: number;
}

const ThankYouModal: React.FC<ThankYouModalProps> = ({ onClose, points }) => {
  return (
    <div className="fixed inset-0 bg-black/60 dark:bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="relative bg-white dark:bg-gray-800 rounded-xl w-full max-w-md overflow-hidden">
        {/* Header avec animation de confetti */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 dark:from-pink-600 dark:to-purple-700 p-6 text-white relative overflow-hidden">
          {/* Effet de particules animées */}
          <div className="absolute inset-0">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute bg-white/20 rounded-full animate-float"
                style={{
                  width: Math.random() * 10 + 5 + 'px',
                  height: Math.random() * 10 + 5 + 'px',
                  top: Math.random() * 100 + '%',
                  left: Math.random() * 100 + '%',
                  animationDuration: Math.random() * 6 + 3 + 's',
                  animationDelay: `-${Math.random() * 2}s`
                }}
              />
            ))}
          </div>
          
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-white/80 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="relative z-10 flex items-center justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-white/30 rounded-full blur-lg animate-pulse"></div>
              <div className="relative bg-white/20 p-4 rounded-full">
                <Heart className="w-16 h-16 text-white" />
              </div>
            </div>
          </div>
          
          <div className="text-center relative z-10">
            <h2 className="text-2xl font-bold">
              Merci d'avoir partagé !
            </h2>
            <p className="text-white/90 mt-2">
              Votre sondage nous aide à améliorer l'environnement de travail
            </p>
          </div>
        </div>
        
        {/* Contenu */}
        <div className="p-6">
          {/* Informations de récompense */}
          <div className="mb-6 bg-gray-50 dark:bg-gray-700/40 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500 dark:text-yellow-400" />
                <span className="font-medium text-gray-900 dark:text-white">Récompense</span>
              </div>
              <div className="flex items-center gap-1 text-yellow-600 dark:text-yellow-400">
                <Star className="w-5 h-5" />
                <span className="font-bold">+{points} XP</span>
              </div>
            </div>
            
            <div className="mt-3 text-sm text-gray-600 dark:text-gray-300">
              <p>
                Merci d'avoir pris le temps de compléter ce sondage de bien-être. 
                Vos réponses nous aident à créer un environnement de travail plus sain et plus positif.
              </p>
            </div>
          </div>
          
          {/* Avantages */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-purple-500 dark:text-purple-400" />
              Avantages de participer
            </h3>
            
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5" />
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  Gagnez des points XP pour progresser
                </span>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5" />
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  Améliorez votre environnement de travail
                </span>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5" />
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  Suivez votre progression au fil du temps
                </span>
              </div>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2"
          >
            <Heart className="w-4 h-4" />
            <span>Continuer</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ThankYouModal;