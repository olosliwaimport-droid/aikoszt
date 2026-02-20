import type { User as FirebaseUser } from 'firebase/auth';

export interface User extends FirebaseUser {
  // You can add custom properties to the user object here
}

export interface UserProfile {
  id: string;
  email: string;
  companyName?: string;
  companyLogoUrl?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface LineItem {
  id: string;
  estimateId: string;
  userId: string;
  lp?: string;
  basis?: string;
  description?: string;
  unit?: string;
  quantity?: number;
  unitPrice?: number;
  value?: number;
  imageUrls?: string[];
  createdAt?: any;
  updatedAt?: any;
}

export interface Estimate {
  id: string;
  userId: string;
  name: string;
  status: 'Draft' | 'Sent' | 'Approved';
  totalValue: number;
  createdAt: any;
  updatedAt: any;
}
