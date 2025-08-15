import React, { useState, useRef } from 'react';
import { 
  FileText, 
  X, 
  Download, 
  Eye, 
  File, 
  Image, 
  Archive,
  Video,
  Music,
  Trash2,
  Upload,
  Loader2,
  Edit,
  Save,
  Plus
} from 'lucide-react';
import { Timestamp } from 'firebase/firestore';

interface Document {
  id: string;
  title: string; // Titre personnalisé pour le document
  name: string; // Nom original du fichier
  url: string;
  type: string;
  size?: number;
  uploadedAt?: Timestamp;
  uploadedBy?: {
    id: string;
    name: string;
    avatar: string;
  };
}

interface ProductDocumentsProps {
  documents: Document[];
  onChange: (documents: Document[]) => void;
  readOnly?: boolean;
  onUpload?: (file: File) => Promise<string>; // Fonction pour uploader un fichier
  currentUser?: {
    id: string;
    name: string;
    avatar: string;
  };
}

const ProductDocuments: React.FC<ProductDocumentsProps> = ({
  documents,
  onChange,
  readOnly = false,
  onUpload,
  currentUser
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <Image className="w-4 h-4" />;
    if (type.startsWith('video/')) return <Video className="w-4 h-4" />;
    if (type.startsWith('audio/')) return <Music className="w-4 h-4" />;
    if (type.includes('pdf') || type.includes('document')) return <FileText className="w-4 h-4" />;
    if (type.includes('zip') || type.includes('rar') || type.includes('tar')) return <Archive className="w-4 h-4" />;
    return <File className="w-4 h-4" />;
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || !onUpload || !currentUser) return;

    setIsUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const url = await onUpload(file);
        
        // Générer un titre par défaut basé sur le nom du fichier
        const defaultTitle = file.name.replace(/\.[^/.]+$/, ""); // Enlever l'extension
        
        const newDocument: Document = {
          id: Date.now().toString() + i,
          title: defaultTitle,
          name: file.name,
          url,
          type: file.type,
          size: file.size,
          uploadedAt: Timestamp.now(),
          uploadedBy: {
            id: currentUser.id,
            name: currentUser.name,
            avatar: currentUser.avatar
          }
        };
        
        onChange([...documents, newDocument]);
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Erreur lors de l\'upload du fichier');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeDocument = (index: number) => {
    const newDocuments = documents.filter((_, i) => i !== index);
    onChange(newDocuments);
  };

  const startEditTitle = (documentId: string, currentTitle: string) => {
    setEditingTitle(documentId);
    setNewTitle(currentTitle);
  };

  const saveTitle = (documentId: string) => {
    if (!newTitle.trim()) return;
    
    const updatedDocuments = documents.map(doc => 
      doc.id === documentId ? { ...doc, title: newTitle.trim() } : doc
    );
    onChange(updatedDocuments);
    setEditingTitle(null);
    setNewTitle('');
  };

  const cancelEditTitle = () => {
    setEditingTitle(null);
    setNewTitle('');
  };

  const handleImagePreview = (url: string, type: string) => {
    if (type.startsWith('image/')) {
      setPreviewImage(url);
    } else {
      window.open(url, '_blank');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          Documents du projet
        </h3>
        {!readOnly && (
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isUploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            {isUploading ? 'Upload en cours...' : 'Ajouter des documents'}
          </button>
        )}
      </div>

      {/* Input file caché */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileSelect}
        className="hidden"
        accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.zip,.rar,.tar"
      />

      {/* Liste des documents */}
      <div className="space-y-3">
        {documents.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Aucun document ajouté</p>
            {!readOnly && (
              <p className="text-sm mt-1">Cliquez sur "Ajouter des documents" pour commencer</p>
            )}
          </div>
        ) : (
          documents.map((document, index) => (
            <div
              key={document.id}
              className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              {/* Icône du fichier */}
              <div className="flex-shrink-0 text-gray-500 dark:text-gray-400">
                {getFileIcon(document.type)}
              </div>

              {/* Informations du document */}
              <div className="flex-1 min-w-0">
                {/* Titre du document */}
                <div className="flex items-center gap-2 mb-1">
                  {editingTitle === document.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        className="px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            saveTitle(document.id);
                          }
                        }}
                        autoFocus
                      />
                      <button
                        onClick={() => saveTitle(document.id)}
                        className="p-1 text-green-600 hover:text-green-700"
                      >
                        <Save className="w-3 h-3" />
                      </button>
                      <button
                        onClick={cancelEditTitle}
                        className="p-1 text-gray-600 hover:text-gray-700"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {document.title}
                      </span>
                      {!readOnly && (
                        <button
                          onClick={() => startEditTitle(document.id, document.title)}
                          className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Nom original et métadonnées */}
                <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                  <div>Fichier original: {document.name}</div>
                  {document.size && (
                    <div>Taille: {formatFileSize(document.size)}</div>
                  )}
                  {document.uploadedAt && (
                    <div>
                      Ajouté le {document.uploadedAt.toDate().toLocaleDateString('fr-FR')}
                      {document.uploadedBy && (
                        <span> par {document.uploadedBy.name}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleImagePreview(document.url, document.type)}
                  className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                  title={document.type.startsWith('image/') ? 'Aperçu' : 'Ouvrir'}
                >
                  {document.type.startsWith('image/') ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                </button>
                {!readOnly && (
                  <button
                    onClick={() => removeDocument(index)}
                    className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal d'aperçu d'image */}
      {previewImage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Aperçu de l'image
              </h3>
              <button
                onClick={() => setPreviewImage(null)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4">
              <img
                src={previewImage}
                alt="Aperçu"
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDocuments;
