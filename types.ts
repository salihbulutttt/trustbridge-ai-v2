export enum UserRole {
  SELLER_AGENT = 'SELLER_AGENT',
  BUYER_AGENT = 'BUYER_AGENT',
  AGENT = 'AGENT',
  CUSTOMER = 'CUSTOMER',
  OWNER = 'OWNER',
  CONTRACTOR = 'CONTRACTOR'
}

export enum SessionMode {
  SINGLE = 'SINGLE',
  MUTUAL = 'MUTUAL',
  SHOWING = 'SHOWING',
  QUICK_NDA = 'QUICK_NDA',
  AUTH_ONLY = 'AUTH_ONLY',
  BIDDING = 'BIDDING'
}

export enum DocType {
  SELLER_AUTH = 'SELLER_AUTH',
  BUYER_DEMAND = 'BUYER_DEMAND',
  SHOWING_DOC = 'SHOWING_DOC',
  TAPU = 'TAPU',
  IMAR = 'IMAR'
}

export enum VerificationStatus {
  GREEN = 'GREEN',
  RED = 'RED'
}

export enum PlanType {
  HOURLY = 'HOURLY',
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY'
}

export interface AgentInfo {
  fullName: string;
  licenseNo: string;
  agencyName: string;
  intermediaries?: string[];
  signature?: string; // Base64 signature
}

export interface CustomerInfo {
  fullName: string;
  tcNo: string;
  phone: string;
  signature?: string; // Base64 signature
}

export interface PropertyDetails {
  address: string;
  titleDeedInfo?: string; // Ada/Parsel
  price?: string;
  areaSize?: string;
  zoningStatus?: string; // İmar durumu
}

export interface Bid {
  id: string;
  contractorName: string;
  sharePercent: number;
  durationMonths: number;
  qualityLevel: string;
  additionalTerms?: string;
  timestamp: number;
}

export interface AuthorityScope {
  listing: boolean;
  showing: boolean;
  marketing: boolean;
  negotiation: boolean;
}

export interface AnalysisResult {
  summary: string;
  status: VerificationStatus;
  legitimacyScore: number;
  riskScore: number; // 0-100, 100 = very risky
  riskComments?: string;
  signatureChecked: boolean;
  stampChecked: boolean;
  rawResponse?: string;
}

export interface DocumentState {
  file?: File;
  previewUrl?: string;
  mimeType?: string;
  analysis?: AnalysisResult;
  isVerified: boolean;
}

export interface MatchData {
  score: number;
  details: string;
}

export interface BridgeState {
  id: string;
  active: boolean;
  termsAccepted?: boolean;
  userRole?: UserRole;
  sessionMode?: SessionMode;
  projectName?: string;
  startTime?: number;
  duration?: number;
  expiryTime?: number;
  createdDate?: number;
  
  sellerInfo?: AgentInfo;
  buyerInfo?: AgentInfo;
  
  // Yer Gösterme Spesifik
  agentInfo?: AgentInfo;
  customerInfo?: CustomerInfo;
  propertyDetails?: PropertyDetails;
  showingDate?: number;
  gpsLocation?: string;
  
  // Yetki Belgesi Spesifik
  ownerInfo?: CustomerInfo;
  authorityScope?: AuthorityScope;
  
  // İhale Spesifik
  bids?: Bid[];
  
  sellerDocAnalysis?: AnalysisResult;
  buyerDocAnalysis?: AnalysisResult;
  
  matchData?: MatchData;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  actor: string;
  action: string;
}

export interface AdminConfig {
  iban: string;
  accountName: string;
  feeAmount: string;
}

export interface AccessRequest {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestDate: number;
  receiptUrl?: string;
  orderNumber?: string;
  planType?: PlanType;
  generatedCode?: string;
  userEmail?: string;
}