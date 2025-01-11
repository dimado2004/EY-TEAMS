import { Timestamp } from 'firebase/firestore';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  status: 'active' | 'draft' | 'archived';
  category?: string;
  imageUrl?: string;
  startDate: Timestamp;
  endDate: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}