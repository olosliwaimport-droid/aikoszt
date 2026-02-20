import { Timestamp } from 'firebase/firestore';

// Defines the structure for a user's company branding information
export interface CompanyBranding {
  logoUrl?: string;       // URL to the company's logo
  primaryColor?: string;  // Primary HEX color for UI themes
  secondaryColor?: string; // Secondary HEX color
  font?: string;          // Suggested font family
}

// Defines the structure for a user profile in Firestore
export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  plan: 'starter' | 'pro' | 'team' | 'enterprise'; // SaaS subscription plan
  branding?: CompanyBranding; // Branding information
  createdAt: Timestamp;
}

// Defines the structure for a single line item within an estimate
export interface EstimateItem {
  id: string;              // Unique identifier for the item (e.g., from a hash or DB)
  pos: string;             // Position number (e.g., '1.1', '2a')
  description: string;     // Description of the work
  unit: string;            // Unit of measurement (e.g., 'm2', 'szt.', 'kg')
  quantity: number;        // Quantity of the item
  price: number;           // Unit price
  total: number;           // Total value for the item (quantity * price)

  // Detailed cost breakdown (R, M, S)
  workmanship?: number;     // Cost of labor (Robocizna)
  materials?: number;       // Cost of materials (Materiały)
  equipment?: number;       // Cost of equipment (Sprzęt)

  // Multimedia attachments
  photoURLs?: string[];     // Array of URLs to photos from Gallery 2.0
  aiGeneratedImage?: string; // URL to an AI-generated context image
}

// Defines the structure for a complete estimate document
export interface Estimate {
  id: string;                // Firestore document ID
  fileName: string;          // Original name of the imported file
  items: EstimateItem[];     // Array of all items in the estimate
  createdAt: any;   // Timestamp of creation
  isFinanciallyValidated?: boolean; // AI check for mathematical correctness
  clientPreviewId?: string;  // Unique ID for the shareable client preview link
}
