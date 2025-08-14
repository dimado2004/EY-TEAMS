import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  Send, 
  AtSign, 
  User,
  MoreVertical,
  Edit,
  Trash2,
  Reply
} from 'lucide-react';
import { Timestamp } from 'firebase/firestore';
import type { TeamMember } from '../../types/team';

interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  timestamp: Timestamp;
  mentions?: string[]; // IDs des utilisateurs mentionnés
  replyTo?: string; // ID du commentaire parent
}

interface TaskCommentsProps {
  comments: Comment[];
  onChange: (comments: Comment[]) => void;
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar: string;
  teamMembers: TeamMember[];
  readOnly?: boolean;
}

const TaskComments: React.FC<TaskCommentsProps> = ({
  comments,
  onChange,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  teamMembers,
  readOnly = false
}) => {
  const [newComment, setNewComment] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [cursorPosition, setCursorPosition] = useState(0);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Filtrer les membres pour les mentions
  const filteredMembers = teamMembers.filter(member =>
    member.name.toLowerCase().includes(mentionFilter.toLowerCase()) &&
    member.id !== currentUserId
  );

  // Détecter les mentions dans le texte
  const detectMentions = (text: string): string[] => {
    const mentionRegex = /@(\w+)/g;
    const mentions: string[] = [];
    let match;
    
    while ((match = mentionRegex.exec(text)) !== null) {
      const mentionName = match[1];
      const member = teamMembers.find(m => 
        m.name.toLowerCase().includes(mentionName.toLowerCase())
      );
      if (member) {
        mentions.push(member.id);
      }
    }
    
    return [...new Set(mentions)]; // Supprimer les doublons
  };

  // Ajouter un commentaire
  const addComment = () => {
    if (!newComment.trim()) return;

    const mentions = detectMentions(newComment);
    
    const comment: Comment = {
      id: Date.now().toString(),
      userId: currentUserId,
      userName: currentUserName,
      userAvatar: currentUserAvatar,
      content: newComment.trim(),
      timestamp: Timestamp.now(),
      mentions
    };

    onChange([...comments, comment]);
    setNewComment('');
    setShowMentions(false);
  };

  // Modifier un commentaire
  const updateComment = (commentId: string) => {
    if (!editContent.trim()) return;

    const mentions = detectMentions(editContent);
    
    const updatedComments = comments.map(comment =>
      comment.id === commentId
        ? { ...comment, content: editContent.trim(), mentions }
        : comment
    );

    onChange(updatedComments);
    setEditingComment(null);
    setEditContent('');
  };

  // Supprimer un commentaire
  const deleteComment = (commentId: string) => {
    const updatedComments = comments.filter(comment => comment.id !== commentId);
    onChange(updatedComments);
  };

  // Gérer les mentions
  const handleMentionSelect = (member: TeamMember) => {
    const beforeMention = newComment.slice(0, cursorPosition - mentionFilter.length - 1);
    const afterMention = newComment.slice(cursorPosition);
    const updatedComment = `${beforeMention}@${member.name} ${afterMention}`;
    
    setNewComment(updatedComment);
    setShowMentions(false);
    setMentionFilter('');
    
    // Focus sur le textarea après la mention
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        const newPosition = beforeMention.length + member.name.length + 2;
        textareaRef.current.setSelectionRange(newPosition, newPosition);
      }
    }, 0);
  };

  // Gérer les changements dans le textarea
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setNewComment(value);
    
    // Détecter si on tape @
    const cursorPos = e.target.selectionStart;
    const beforeCursor = value.slice(0, cursorPos);
    const lastAtSign = beforeCursor.lastIndexOf('@');
    
    if (lastAtSign !== -1 && lastAtSign < cursorPos) {
      const filter = beforeCursor.slice(lastAtSign + 1);
      setMentionFilter(filter);
      setShowMentions(true);
      setCursorPosition(cursorPos);
    } else {
      setShowMentions(false);
    }
  };

  // Formater le contenu avec les mentions
  const formatContent = (content: string) => {
    return content.replace(/@(\w+)/g, (match, name) => {
      const member = teamMembers.find(m => 
        m.name.toLowerCase().includes(name.toLowerCase())
      );
      if (member) {
        return `<span class="text-blue-600 dark:text-blue-400 font-medium">@${member.name}</span>`;
      }
      return match;
    });
  };

  // Gérer les touches du clavier
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      addComment();
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <MessageSquare className="w-4 h-4" />
        <h3 className="text-sm font-medium text-gray-900 dark:text-white">
          Commentaires
        </h3>
        {comments.length > 0 && (
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {comments.length} commentaire{comments.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Zone de saisie de commentaire */}
      {!readOnly && (
        <div className="relative">
          <div className="flex gap-3">
            <img
              src={currentUserAvatar}
              alt={currentUserName}
              className="w-8 h-8 rounded-full flex-shrink-0"
            />
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={newComment}
                onChange={handleTextareaChange}
                onKeyPress={handleKeyPress}
                placeholder="Ajouter un commentaire... Utilisez @ pour mentionner quelqu'un"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white resize-none"
                rows={3}
              />
              
              {/* Dropdown des mentions */}
              {showMentions && (
                <div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-48 overflow-y-auto z-10">
                  {filteredMembers.length > 0 ? (
                    filteredMembers.map(member => (
                      <button
                        key={member.id}
                        onClick={() => handleMentionSelect(member)}
                        className="w-full px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                      >
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="w-6 h-6 rounded-full"
                        />
                        <span className="text-sm text-gray-900 dark:text-white">
                          {member.name}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {member.role}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
                      Aucun membre trouvé
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex justify-between items-center mt-2">
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Appuyez sur Entrée pour envoyer, Shift+Entrée pour une nouvelle ligne
            </div>
            <button
              onClick={addComment}
              disabled={!newComment.trim()}
              className="flex items-center gap-1 px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-3 h-3" />
              Envoyer
            </button>
          </div>
        </div>
      )}

      {/* Liste des commentaires */}
      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-3">
            <img
              src={comment.userAvatar}
              alt={comment.userName}
              className="w-8 h-8 rounded-full flex-shrink-0"
            />
            <div className="flex-1">
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {comment.userName}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {comment.timestamp.toDate().toLocaleString('fr-FR')}
                    </span>
                  </div>
                  
                  {!readOnly && comment.userId === currentUserId && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingComment(comment.id);
                          setEditContent(comment.content);
                        }}
                        className="p-1 text-gray-400 hover:text-blue-500 dark:hover:text-blue-400"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => deleteComment(comment.id)}
                        className="p-1 text-gray-400 hover:text-red-500 dark:hover:text-red-400"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
                
                {editingComment === comment.id ? (
                  <div className="space-y-2">
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateComment(comment.id)}
                        className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Enregistrer
                      </button>
                      <button
                        onClick={() => {
                          setEditingComment(null);
                          setEditContent('');
                        }}
                        className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
                      >
                        Annuler
                      </button>
                    </div>
                  </div>
                ) : (
                  <div 
                    className="text-sm text-gray-700 dark:text-gray-300"
                    dangerouslySetInnerHTML={{ __html: formatContent(comment.content) }}
                  />
                )}
                
                {/* Mentions */}
                {comment.mentions && comment.mentions.length > 0 && (
                  <div className="flex items-center gap-1 mt-2">
                    <AtSign className="w-3 h-3 text-gray-400" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Mentionné : {comment.mentions.map(mentionId => {
                        const member = teamMembers.find(m => m.id === mentionId);
                        return member ? member.name : '';
                      }).filter(Boolean).join(', ')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* État vide */}
      {comments.length === 0 && (
        <div className="text-center py-6 text-gray-500 dark:text-gray-400">
          <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Aucun commentaire</p>
          {!readOnly && (
            <p className="text-xs mt-1">Soyez le premier à commenter cette tâche</p>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskComments;
