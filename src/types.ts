import type { Timestamp } from 'firebase/firestore';

export type ToolCategory = 'print-photos' | 'pdf-docs' | 'cards-resumes' | 'shop-coaching';

export type UserRole = 'user' | 'operator' | 'admin';
export type PlanTier = 'free' | 'basic' | 'pro';
export type AccountStatus = 'active' | 'suspended';
export type RequestStatus = 'pending' | 'approved' | 'rejected';
export type InquiryStatus = 'new' | 'contacted' | 'completed';
export type PackageType = 'starter' | 'business' | 'ecommerce' | 'portal';

export interface ToolDefinition {
  id: string;
  name: string;
  shortDesc: string;
  category: ToolCategory;
  popular?: boolean;
  saveable?: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  plan: PlanTier;
  status: AccountStatus;
  shopName: string;
  credits: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface UserPrivateInfo {
  uid: string;
  email: string;
  phone: string;
  address: string;
  gstin: string;
  updatedAt: Timestamp | null;
}

export interface SavedDocument {
  id: string;
  ownerId: string;
  toolId: string;
  title: string;
  category: ToolCategory;
  payload: Record<string, unknown>;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ToolActivity {
  id: string;
  ownerId: string;
  userName: string;
  toolId: string;
  toolName: string;
  category: ToolCategory;
  summary: string;
  createdAt: Timestamp | null;
}

export interface PlanRequest {
  id: string;
  ownerId: string;
  userName: string;
  currentPlan: PlanTier;
  requestedPlan: 'basic' | 'pro';
  note: string;
  status: RequestStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface WebsiteInquiry {
  id: string;
  ownerId: string;
  name: string;
  shopName: string;
  phone: string;
  city: string;
  packageType: PackageType;
  message: string;
  status: InquiryStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface GovServiceGuide {
  id: string;
  title: string;
  shortDesc?: string;
  isNew?: boolean;
  category: 'Identity' | 'Tax & Business' | 'Health & Welfare' | 'Transport & Travel';
  portalName: string;
  officialUrl: string;
  documents: string[];
  typicalFee: string;
  turnaround: string;
  summary: string;
}

export type AppView = 'home' | 'tools' | 'services' | 'drafts' | 'web-design' | 'contact';
