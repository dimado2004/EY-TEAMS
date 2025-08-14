import React, { useState, useRef } from 'react';
import { 
  Paperclip, 
  X, 
  Download, 
  Eye, 
  File, 
  Image, 
  FileText, 
  Archive,
  Video,
  Music,
  Trash2,
  Upload,
  Loader2
} from 'lucide-react';
import { Timestamp } from 'firebase/firestore';

interface Attachment {
  name: string;
  url: string;
  type: string;
  size?: number;
  uploadedAt?: Timestamp;
}

interface TaskAttachmentsProps {
  attachments: Attachment[];
  onChange: (attachments: Attachment[]) => void;
  readOnly?: boolean;
  onUpload?: (file: File) => Promise<string>; // Fonction pour uploader un fichier
}

const TaskAttachments: React.FC<TaskAttachmentsProps> = ({
  attachments,
  onChange,
  readOnly = false,
  onUpload
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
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
    if (!files || !onUpload) return;

    setIsUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const url = await onUpload(file);
        
        const newAttachment: Attachment = {
          name: file.name,
          url,
          type: file.type,
          size: file.size,
          uploadedAt: Timestamp.now()
        };
        
        onChange([...attachments, newAttachment]);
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

  const removeAttachment = (index: number) => {
    const newAttachments = attachments.filter((_, i) => i !== index);
    onChange(newAttachments);
  };

  const openPreview = (attachment: Attachment) => {
    if (attachment.type.startsWith('image/')) {
      setPreviewImage(attachment.url);
    } else {
      window.open(attachment.url, '_blank');
    }
  };

  const downloadAttachment = (attachment: Attachment) => {
    const link = document.createElement('a');
    link.href = attachment.url;
    link.download = attachment.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Paperclip className="w-4 h-4" />
          <h3 className="text-sm font-medium text-gray-900 dark:text-white">
            Pièces jointes
          </h3>
          {attachments.length > 0 && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {attachments.length} fichier{attachments.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
        {!readOnly && onUpload && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 disabled:opacity-50"
          >
            {isUploading ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Upload className="w-3 h-3" />
            )}
            {isUploading ? 'Upload...' : 'Ajouter'}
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

      {/* Liste des pièces jointes */}
      <div className="space-y-2">
        {attachments.map((attachment, index) => (
          <div
            key={index}
            className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            {/* Icône du fichier */}
            <div className="flex-shrink-0 text-gray-500 dark:text-gray-400">
              {getFileIcon(attachment.type)}
            </div>

            {/* Informations du fichier */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {attachment.name}
                </span>
                {attachment.size && (
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    ({formatFileSize(attachment.size)})
                  </span>
                )}
              </div>
              {attachment.uploadedAt && (
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Ajouté le {attachment.uploadedAt.toDate().toLocaleDateString('fr-FR')}
                </span>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => openPreview(attachment)}
                className="p-1 text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
                title="Aperçu"
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => downloadAttachment(attachment)}
                className="p-1 text-gray-400 hover:text-green-500 dark:hover:text-green-400 transition-colors"
                title="Télécharger"
              >
                <Download className="w-4 h-4" />
              </button>
              {!readOnly && (
                <button
                  type="button"
                  onClick={() => removeAttachment(index)}
                  className="p-1 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                  title="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* État vide */}
      {attachments.length === 0 && (
        <div className="text-center py-6 text-gray-500 dark:text-gray-400">
          <Paperclip className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Aucune pièce jointe</p>
          {!readOnly && onUpload && (
            <p className="text-xs mt-1">Glissez-déposez des fichiers ou cliquez sur "Ajouter"</p>
          )}
        </div>
      )}

      {/* Modal de preview d'image */}
      {previewImage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="relative max-w-4xl max-h-full p-4">
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-2 right-2 text-white hover:text-gray-300 z-10"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={previewImage}
              alt="Preview"
              className="max-w-full max-h-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskAttachments;
