import type { User as FirebaseUser } from 'firebase/auth';

export interface User extends FirebaseUser {
  // You can add custom properties to the user object here
  companyLogoUrl?: string;
}

export interface LineItem {
  id: string;
  lp?: string;
  basis?: string;
  description?: string;
  unit?: string;
  quantity?: number;
  unitPrice?: number;
  value?: number;
  imageUrls?: string[];
}

export interface Estimate {
  id: string;
  name: string;
  status: 'Draft' | 'Sent' | 'Approved';
  totalValue: number;
  createdAt: string; // Using string for mock data, can be Firestore Timestamp
  lineItems: LineItem[];
  userId?: string;
}
