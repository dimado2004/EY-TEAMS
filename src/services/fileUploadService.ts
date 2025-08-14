import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../lib/firebase';

export const fileUploadService = {
  // Upload un fichier vers Firebase Storage
  async uploadFile(file: File, path: string = 'task-attachments'): Promise<string> {
    try {
      // Générer un nom de fichier unique
      const timestamp = Date.now();
      const fileName = `${timestamp}-${file.name}`;
      const fileRef = ref(storage, `${path}/${fileName}`);

      // Upload du fichier
      const snapshot = await uploadBytes(fileRef, file);
      
      // Récupérer l'URL de téléchargement
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      return downloadURL;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw new Error('Erreur lors de l\'upload du fichier');
    }
  },

  // Supprimer un fichier de Firebase Storage
  async deleteFile(url: string): Promise<void> {
    try {
      // Extraire le chemin du fichier depuis l'URL
      const fileRef = ref(storage, url);
      await deleteObject(fileRef);
    } catch (error) {
      console.error('Error deleting file:', error);
      throw new Error('Erreur lors de la suppression du fichier');
    }
  },

  // Vérifier si un fichier est une image
  isImage(file: File): boolean {
    return file.type.startsWith('image/');
  },

  // Vérifier si un fichier est une vidéo
  isVideo(file: File): boolean {
    return file.type.startsWith('video/');
  },

  // Vérifier si un fichier est un document
  isDocument(file: File): boolean {
    const documentTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'text/html'
    ];
    return documentTypes.includes(file.type);
  },

  // Formater la taille du fichier
  formatFileSize(bytes: number): string {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  },

  // Valider un fichier (taille, type, etc.)
  validateFile(file: File, maxSize: number = 10 * 1024 * 1024): { valid: boolean; error?: string } {
    // Vérifier la taille
    if (file.size > maxSize) {
      return {
        valid: false,
        error: `Le fichier est trop volumineux. Taille maximale: ${this.formatFileSize(maxSize)}`
      };
    }

    // Vérifier le type de fichier
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/webm',
      'video/ogg',
      'audio/mpeg',
      'audio/wav',
      'audio/ogg',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'application/zip',
      'application/x-rar-compressed',
      'application/x-tar'
    ];

    if (!allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: 'Type de fichier non supporté'
      };
    }

    return { valid: true };
  }
};
