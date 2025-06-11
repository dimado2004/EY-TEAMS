import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import { toastService } from '../../services/toastService';
import { doc, updateDoc, query, collection, where, getDocs, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';

const SignUpForm: React.FC = () => {
  const [emailPrefix, setEmailPrefix] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordsMatch, setPasswordsMatch] = useState(true);
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const DOMAIN = '@eyone.net';

  useEffect(() => {
    // Récupérer l'email depuis les paramètres d'URL
    const params = new URLSearchParams(location.search);
    const email = params.get('email');
    if (email) {
      const prefix = email.split('@')[0];
      setEmailPrefix(prefix);
    }
  }, [location]);

  useEffect(() => {
    setPasswordsMatch(password === confirmPassword);
  }, [password, confirmPassword]);

  const validatePassword = (password: string) => {
    const rules = [
      { test: /.{8,}/, message: 'Au moins 8 caractères' },
      { test: /[A-Z]/, message: 'Au moins une majuscule' },
      { test: /[a-z]/, message: 'Au moins une minuscule' },
      { test: /[0-9]/, message: 'Au moins un chiffre' },
      { test: /[^A-Za-z0-9]/, message: 'Au moins un caractère spécial' }
    ];

    const failedRules = rules.filter(rule => !rule.test.test(password));
    return failedRules;
  };

  const updateInvitationStatus = async (email: string): Promise<string | null> => {
    try {
      // Rechercher l'invitation
      const invitationsQuery = query(
        collection(db, 'teamInvitations'),
        where('invitedEmail', '==', email),
        where('status', '==', 'pending')
      );

      const snapshot = await getDocs(invitationsQuery);
      if (!snapshot.empty) {
        const invitationDoc = snapshot.docs[0];
        const invitationData = invitationDoc.data();
        
        // Mettre à jour le statut de l'invitation
        await updateDoc(doc(db, 'teamInvitations', invitationDoc.id), {
          status: 'accepted',
          updatedAt: new Date()
        });

        return invitationData.groupId;
      }
      return null;
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut de l\'invitation:', error);
      return null;
    }
  };

  const addUserToGroup = async (userId: string, groupId: string, role: string) => {
    try {
      // Récupérer les informations du groupe
      const groupDoc = await getDoc(doc(db, 'teamGroups', groupId));
      if (!groupDoc.exists()) {
        throw new Error('Groupe non trouvé');
      }

      // Mettre à jour le profil utilisateur avec l'ID du groupe
      await updateDoc(doc(db, 'users', userId), {
        groupId: groupId,
        groupName: groupDoc.data().name,
        role: role
      });

      // Ajouter l'utilisateur à la liste des membres du groupe
      await updateDoc(doc(db, 'teamGroups', groupId), {
        members: [...(groupDoc.data().members || []), userId]
      });

    } catch (error) {
      console.error('Erreur lors de l\'ajout de l\'utilisateur au groupe:', error);
      throw error;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!emailPrefix.trim() || !password || !confirmPassword) {
      setError('Tous les champs sont requis');
      toastService.error('⚠️ Tous les champs sont requis');
      return;
    }

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      toastService.error('⚠️ Les mots de passe ne correspondent pas');
      return;
    }

    const failedRules = validatePassword(password);
    if (failedRules.length > 0) {
      setError(`Le mot de passe doit contenir : ${failedRules.map(r => r.message).join(', ')}`);
      toastService.error('⚠️ Le mot de passe ne respecte pas les critères de sécurité');
      return;
    }

    setLoading(true);
    const email = emailPrefix + DOMAIN;
    const loadingToastId = toastService.loading('🔄 Création de votre compte...');

    try {
      // Créer le compte utilisateur
      const userProfile = await signUp(email, password, `${firstName} ${lastName}`, 'viewer');

      // Mettre à jour le statut de l'invitation et récupérer le groupId
      const groupId = await updateInvitationStatus(email);

      if (groupId && userProfile.role) {
        // Ajouter l'utilisateur au groupe
        await addUserToGroup(userProfile.uid, groupId, userProfile.role);
        toastService.success('✨ Compte créé et ajouté au groupe avec succès', loadingToastId);
      } else {
        toastService.success('✨ Compte créé avec succès', loadingToastId);
      }

      navigate('/');
    } catch (err) {
      console.error('Erreur lors de l\'inscription:', err);
      setError('Erreur lors de la création du compte');
      toastService.error('❌ Erreur lors de la création du compte', loadingToastId);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      <Toaster />
      {/* Panneau de gauche - Animation galactique */}
      <div className="hidden lg:flex lg:w-1/2 absolute inset-0 bg-gradient-to-br from-eyone-blue via-indigo-900 to-black overflow-hidden">
        {/* Étoiles scintillantes */}
        <div className="absolute inset-0">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white animate-pulse"
              style={{
                width: Math.random() * 3 + 'px',
                height: Math.random() * 3 + 'px',
                top: Math.random() * 100 + '%',
                left: Math.random() * 100 + '%',
                animationDuration: Math.random() * 3 + 1 + 's',
                animationDelay: Math.random() * 2 + 's'
              }}
            />
          ))}
        </div>

        {/* Nébuleuses animées */}
        <div className="absolute inset-0">
          <div className="absolute w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse-slow"
               style={{ top: '20%', left: '10%' }} />
          <div className="absolute w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse-slow"
               style={{ top: '50%', right: '10%', animationDelay: '1s' }} />
          <div className="absolute w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse-slow"
               style={{ bottom: '10%', left: '30%', animationDelay: '2s' }} />
        </div>

        {/* Particules flottantes */}
        <div className="absolute inset-0">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute bg-white/30 rounded-full animate-float"
              style={{
                width: Math.random() * 5 + 'px',
                height: Math.random() * 5 + 'px',
                top: Math.random() * 100 + '%',
                left: Math.random() * 100 + '%',
                animation: `float ${Math.random() * 10 + 5}s linear infinite`,
                animationDelay: `-${Math.random() * 10}s`
              }}
            />
          ))}
        </div>

        {/* Contenu */}
        <div className="relative flex flex-col items-center justify-center w-full p-12 text-white z-10">
          <div className="relative">
            <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-xl animate-pulse" />
            <img 
              src="https://cdn1.vc4a.com/media/2017/06/eyone-logo.png"
              alt="Eyone Logo"
              className="w-32 h-32 mb-8 object-contain relative z-10"
            />
          </div>
          <h1 className="text-4xl font-bold mb-4 text-center relative">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-white animate-pulse">
              Rejoignez l'équipe
            </span>
          </h1>
          <p className="text-xl text-blue-100 text-center relative z-10">
            Créez votre compte pour accéder à votre espace de travail.
          </p>
        </div>
      </div>

      {/* Panneau de droite - Formulaire */}
      <div className="w-full lg:w-1/2 lg:ml-auto min-h-screen flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          {/* En-tête */}
          <div>
            <div className="flex justify-center lg:hidden">
              <img 
                src="https://cdn1.vc4a.com/media/2017/06/eyone-logo.png"
                alt="Eyone Logo"
                className="w-24 h-24 object-contain"
              />
            </div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
              Créer un compte
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-300">
              Ou{' '}
              <Link to="/login" className="font-medium text-eyone-blue hover:text-eyone-blue/80">
                connectez-vous à votre compte existant
              </Link>
            </p>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            </div>
          )}

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            {/* Nom et prénom */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                  Prénom
                </label>
                <input
                  id="firstName"
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-eyone-blue focus:border-eyone-blue sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                  Nom
                </label>
                <input
                  id="lastName"
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-eyone-blue focus:border-eyone-blue sm:text-sm"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email-prefix" className="block text-sm font-medium text-gray-700">
                Adresse email
              </label>
              <div className="mt-1 flex rounded-md shadow-sm">
                <input
                  id="email-prefix"
                  type="text"
                  required
                  value={emailPrefix}
                  onChange={(e) => setEmailPrefix(e.target.value)}
                  className="flex-1 min-w-0 block w-full px-3 py-2 rounded-l-md border border-r-0 border-gray-300 focus:ring-eyone-blue focus:border-eyone-blue sm:text-sm"
                  placeholder="prenom.nom"
                />
                <span className="inline-flex items-center px-3 py-2 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm">
                  {DOMAIN}
                </span>
              </div>
            </div>

            {/* Mot de passe */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Mot de passe
              </label>
              <div className="mt-1 relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-eyone-blue focus:border-eyone-blue sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? <EyeOff className="h-5 w-5 text-gray-400" /> : <Eye className="h-5 w-5 text-gray-400" />}
                </button>
              </div>
            </div>

            {/* Confirmer le mot de passe */}
            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700">
                Confirmer le mot de passe
              </label>
              <div className="mt-1 relative">
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`appearance-none block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-eyone-blue focus:border-eyone-blue sm:text-sm ${
                    !passwordsMatch && confirmPassword 
                      ? 'border-red-300 focus:border-red-500' 
                      : 'border-gray-300'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5 text-gray-400" /> : <Eye className="h-5 w-5 text-gray-400" />}
                </button>
              </div>
              {!passwordsMatch && confirmPassword && (
                <p className="mt-1 text-sm text-red-600">Les mots de passe ne correspondent pas</p>
              )}
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Le mot de passe doit contenir :</h3>
              <ul className="space-y-2">
                {[
                  { test: /.{8,}/, message: 'Au moins 8 caractères' },
                  { test: /[A-Z]/, message: 'Au moins une majuscule' },
                  { test: /[a-z]/, message: 'Au moins une minuscule' },
                  { test: /[0-9]/, message: 'Au moins un chiffre' },
                  { test: /[^A-Za-z0-9]/, message: 'Au moins un caractère spécial' }
                ].map((rule, index) => (
                  <li 
                    key={index}
                    className={`flex items-center gap-2 text-sm ${
                      rule.test.test(password) ? 'text-green-600' : 'text-gray-500'
                    }`}
                  >
                    <div className={`w-2 h-2 rounded-full ${
                      rule.test.test(password) ? 'bg-green-500' : 'bg-gray-300'
                    }`} />
                    {rule.message}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading || !passwordsMatch}
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-eyone-orange hover:bg-eyone-orange/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-eyone-orange disabled:opacity-50"
              >
                {loading ? 'Création du compte...' : 'Créer un compte'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignUpForm;