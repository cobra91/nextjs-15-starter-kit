// /interfaces/billing.ts

import { PlanType } from '@/config/plans';

export interface UserStats {
  tier: string;
  requests_used: number;
  requests_limit: number;
  tokens_used: number;
  tokens_limit: number;
  sponsor_since?: string;
  github_username?: string;
  hasActiveSubscription?: string;
  usage_percent: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Interfaces for the unified billing system
export interface BillingProvider {
  name: 'github' | 'stripe';
  displayName: string;
  icon?: string;
  description?: string;
}

export interface SubscriptionData {
  id: string;
  provider: BillingProvider['name'];
  planType: PlanType;
  status: 'active' | 'cancelled' | 'incomplete' | 'incomplete_expired' | 'past_due' | 'trialing' | 'unpaid';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  customerId?: string;
  planId?: string;
  cancelAtPeriodEnd?: boolean;
  metadata?: Record<string, any>;
}

export interface BillingService {
  createCheckoutSession(planId: string, userId: string): Promise<{ url: string }>;
  createPortalSession(customerId: string): Promise<{ url: string }>;
  processWebhook(payload: any, signature: string): Promise<void>;
  getSubscription(subscriptionId: string): Promise<SubscriptionData | null>;
  cancelSubscription(subscriptionId: string): Promise<void>;
  updateSubscription(subscriptionId: string, planId: string): Promise<void>;
}

export interface CheckoutSessionData {
  url: string;
  provider: BillingProvider['name'];
  planId: string;
  metadata?: Record<string, any>;
}

export interface WebhookEventData {
  provider: BillingProvider['name'];
  eventType: string;
  data: any;
  signature: string;
  timestamp: Date;
}

// Interface for unified billing statistics
export interface BillingStats {
  provider: BillingProvider['name'];
  planType: string;
  hasActiveChatSubscription: string;
  hasActiveApiSubscription: string;
  subscriptionId?: string;
  currentPeriodStart?: Date;
  currentPeriodEnd?: Date;
  requestsUsed: number;
  requestsLimit: number;
  tokensUsed: number;
  tokensLimit: number;
  usagePercent: number;
  canUpgrade: boolean;
  canDowngrade: boolean;
}

// Core billing service capabilities
export interface BillingCapabilities {
  supportsSubscriptionManagement: boolean;
  supportsAutomaticBilling: boolean;
  requiresManualManagement: boolean;
  supportsWebhooks: boolean;
  supportsCustomerPortal: boolean;
  supportsTrials: boolean;
}

// Core billing service interface
export interface CoreBillingService {
  readonly provider: string;
  createCheckoutSession(planId: string, userId: string): Promise<{ url: string }>;
  createPortalSession(customerId: string): Promise<{ url: string }>;
  processWebhook(payload: any, signature: string): Promise<void>;
}

// Billing service with capabilities
export interface BillingServiceWithCapabilities extends CoreBillingService {
  getCapabilities(): BillingCapabilities;
  getManualManagementUrl?(): string;
}

// Customer data interface
export interface CustomerData {
  id: string;
  email: string;
  name?: string;
  metadata?: Record<string, any>;
}

// Full billing service interface (extends core with additional methods)
export interface FullBillingService extends CoreBillingService {
  getCapabilities(): BillingCapabilities;
  getSubscription(subscriptionId: string): Promise<SubscriptionData | null>;
  cancelSubscription(subscriptionId: string): Promise<void>;
  updateSubscription(subscriptionId: string, planId: string): Promise<void>;
  findOrCreateCustomer(email: string, name?: string): Promise<CustomerData>;
  listSubscriptions?(customerId: string): Promise<SubscriptionData[]>;
  getCustomer?(customerId: string): Promise<CustomerData | null>;
}

// Subscription management service interface
export interface SubscriptionManagementService {
  createCheckoutSessionForProvider(provider: PaymentProvider, planId: string, userId: string): Promise<{ url: string }>;
  createPortalSessionForProvider(provider: PaymentProvider, subscriptionId: string): Promise<{ url: string }>;
  getSubscriptionForProvider(provider: PaymentProvider, subscriptionId: string): Promise<SubscriptionData | null>;
  updateSubscriptionForProvider(provider: PaymentProvider, subscriptionId: string, planId: string): Promise<void>;
  cancelSubscriptionForProvider(provider: PaymentProvider, subscriptionId: string): Promise<void>;
}

// Type alias for ease of use
export type PaymentProvider = BillingProvider['name'];
