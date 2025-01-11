import React, { useState } from 'react';
import { UserPlus, Mail, Link, Copy, Check } from 'lucide-react';

const InviteTeam: React.FC = () => {
  const [inviteLink] = useState('https://app.example.com/invite/xyz123');
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');

  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    // Logique d'invitation
    setEmail('');
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-6">
          <UserPlus className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Inviter des membres</h2>
            <p className="text-purple-100">Agrandissez votre équipe</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Invitations envoyées</div>
            <div className="text-3xl font-bold">8</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">En attente</div>
            <div className="text-3xl font-bold">3</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Acceptées</div>
            <div className="text-3xl font-bold">5</div>
          </div>
        </div>
      </div>

      {/* Formulaire d'invitation */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Inviter par email</h3>
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Adresse email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="colleague@company.com"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rôle
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="member">Membre</option>
              <option value="admin">Administrateur</option>
              <option value="viewer">Observateur</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
          >
            Envoyer l'invitation
          </button>
        </form>
      </div>

      {/* Lien d'invitation */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Lien d'invitation</h3>
        <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
          <Link className="w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={inviteLink}
            readOnly
            className="flex-1 bg-transparent border-none focus:ring-0 text-gray-600"
          />
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-2 px-3 py-1 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-green-500" />
                <span className="text-sm text-green-500">Copié</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-500">Copier</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Invitations en attente */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Invitations en attente</h3>
        <div className="space-y-4">
          {[
            { email: 'john.doe@example.com', role: 'member', date: '2024-03-15' },
            { email: 'jane.smith@example.com', role: 'admin', date: '2024-03-14' },
            { email: 'mike.wilson@example.com', role: 'viewer', date: '2024-03-13' }
          ].map((invitation, index) => (
            <div 
              key={index}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <div>
                <div className="font-medium text-gray-900">{invitation.email}</div>
                <div className="text-sm text-gray-500">
                  Invité le {new Date(invitation.date).toLocaleDateString()}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={`px-2 py-1 rounded-full text-xs ${
                  invitation.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                  invitation.role === 'member' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {invitation.role}
                </span>
                <button className="text-red-600 hover:text-red-700 text-sm">
                  Annuler
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InviteTeam;