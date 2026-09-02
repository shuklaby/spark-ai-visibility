export type PublicPage = 
  | 'home'
  | 'features'
  | 'pricing'
  | 'how-it-works'
  | 'faq'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'admin-login';

export type DashboardPage =
  | 'overview'
  | 'my-websites'
  | 'audit'
  | 'aeo'
  | 'geo'
  | 'seo'
  | 'content-studio'
  | 'query-generator'
  | 'schema'
  | 'competitors'
  | 'ai-visibility'
  | 'reports'
  | 'agency'
  | 'billing'
  | 'settings'
  | 'admin';

export type SubscriptionPlanType = 'free' | 'starter' | 'growth' | 'pro' | 'agency';

export type SubscriptionStatus = 'active' | 'cancelled' | 'expired' | 'payment_failed' | 'trialing';

export type CreditOperationType = 
  | 'Website audit'
  | 'FAQ generation'
  | 'Content generation'
  | 'Competitor analysis'
  | 'Content optimization'
  | 'Report generation'
  | 'AI Query generation'
  | 'Admin Credit Grant'
  | 'Admin Credit Deduction'
  | 'Admin Balance Adjustment'
  | 'System Refund';

export interface CreditTransaction {
  id: string;
  userId: string;
  customerId?: string;
  adminId?: string;
  userEmail?: string;
  websiteId?: string;
  websiteDomain?: string;
  operation: CreditOperationType | string;
  type?: 'admin_added' | 'admin_removed' | 'usage' | 'subscription_allocated';
  amount?: number;
  creditsUsed: number;
  remainingCredits: number;
  reason?: string;
  timestamp: string;
  createdAt?: string;
  details?: string;
}

export interface PaymentRecord {
  id: string;
  userId: string;
  orderId: string;
  paymentId: string;
  subscriptionId?: string;
  customerId?: string;
  amount: number; // in INR
  currency: string; // 'INR'
  plan: SubscriptionPlanType;
  billingCycle: 'monthly' | 'annual';
  status: 'paid' | 'failed' | 'refunded' | 'pending';
  invoiceNumber: string;
  receiptUrl?: string;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  plan: SubscriptionPlanType;
  subscriptionStatus?: SubscriptionStatus;
  subscriptionId?: string;
  customerId?: string;
  renewalDate?: string;
  creditsTotal: number;
  creditsUsed: number;
  creditsRemaining: number;
  monthlyCreditsAllocatedAt?: string;
  role?: 'admin' | 'user' | 'agency_owner' | 'member';
  isAdmin?: boolean;
  isSuspended?: boolean;
  suspendedReason?: string;
  suspendedAt?: string;
  createdAt: string;
  updatedAt?: string;
  lastLoginAt?: string;
  company?: string;
}

export interface AdminSystemError {
  id: string;
  service: string; // e.g. 'Gemini AI Engine', 'Crawl Scraper', 'Schema Graph API', 'Auth Service', 'Billing Webhook'
  message: string;
  stackTrace?: string;
  endpoint?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'investigating' | 'resolved';
  occurrences: number;
  userEmail?: string;
  websiteDomain?: string;
  resolutionNotes?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminLead {
  id: string;
  name: string;
  email: string;
  company?: string;
  domain?: string;
  phone?: string;
  source: 'Homepage Scan' | 'Free Audit Demo' | 'Contact Form' | 'Agency Application' | 'Enterprise Inquiry' | 'Manual Referral';
  status: 'new' | 'contacted' | 'qualified' | 'proposal_sent' | 'converted' | 'lost';
  score: number; // 0-100 lead quality
  estimatedBudget?: string;
  notes?: string;
  assignedTo?: string;
  convertedUserId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAiUsageStats {
  totalRequests: number;
  totalTokens: number;
  estimatedCostUsd: number;
  modelBreakdown: {
    model: string;
    requests: number;
    tokens: number;
    cost: number;
  }[];
  operationBreakdown: {
    operation: string;
    count: number;
    creditsBurned: number;
  }[];
  dailyTrends: {
    date: string;
    requests: number;
    tokens: number;
    credits: number;
  }[];
}

export interface Website {
  id: string;
  userId: string;
  ownerId?: string;
  name: string;
  url: string;
  domain: string;
  industry?: string;
  targetKeywords?: string[];
  targetRegions?: string[];
  status: 'active' | 'pending' | 'paused';
  createdAt: string;
  updatedAt: string;
  overallScore?: number;
  aeoScore?: number;
  geoScore?: number;
  seoScore?: number;
  lastAuditAt?: string;
}

export interface AuditRecommendation {
  title: string;
  category: 'AEO' | 'GEO' | 'SEO' | 'Schema';
  impact: 'High' | 'Medium' | 'Low';
  description: string;
}

export interface AuditIssue {
  id: string;
  title: string;
  category: 'Technical' | 'AEO' | 'GEO' | 'SEO' | 'Schema' | 'Content' | 'Entity' | 'Local';
  severity: 'critical' | 'warning' | 'passed' | 'opportunity';
  description: string;
  fix?: string;
  impact?: 'High' | 'Medium' | 'Low';
  pageUrl?: string;
}

export interface CrawledPageInfo {
  url: string;
  statusCode: number;
  status: 'ok' | 'failed' | 'timeout' | 'js_heavy';
  responseTimeMs: number;
  title: string;
  metaDescription?: string;
  wordCount: number;
  h1: string[];
  h2Count: number;
  h3Count: number;
  schemaTypes: string[];
  isJsHeavy?: boolean;
  error?: string;
}

export interface ExtractedAuditSignals {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl?: string;
  robotsMeta?: string;
  robotsTxtFound: boolean;
  aiBotsAllowed: {
    gptBot: boolean;
    claudeBot: boolean;
    perplexityBot: boolean;
    googleExtended: boolean;
  };
  h1List: string[];
  h2List: string[];
  h3List: string[];
  internalLinksCount: number;
  externalLinksCount: number;
  imagesCount: number;
  imagesMissingAltCount: number;
  schemaTypes: string[];
  rawJsonLd?: any[];
  faqItems: Array<{ question: string; answer: string }>;
  contact: {
    emails: string[];
    phones: string[];
    socialLinks: string[];
    address?: string;
  };
  organization: {
    name?: string;
    logo?: string;
    sameAs?: string[];
  };
  services: string[];
  isJsHeavy: boolean;
  crawlStats: {
    totalDiscovered: number;
    totalCrawled: number;
    totalFailed: number;
    durationMs: number;
  };
}

export interface AuditResult {
  id: string;
  websiteId: string;
  userId: string;
  ownerId?: string;
  url: string;
  domain: string;
  createdAt: string;
  status: 'completed' | 'running' | 'failed';
  
  // Specific Audit Scores (0-100)
  overallScore: number;
  aeoScore: number;
  geoScore: number;
  seoScore: number;
  technicalScore: number;
  contentQualityScore: number;
  aiReadabilityScore: number;
  entityBrandScore: number;
  schemaScore: number;
  localScore: number;
  citationReadinessScore: number;
  aiVisibilityIndex: number;
  
  summary: string;
  metrics: {
    directAnswerClarity: number;
    entityStructure: number;
    citationAuthority: number;
    schemaCompleteness: number;
    crawlabilityForLLMs: number;
  };
  
  // Categorized Findings
  criticalIssues: AuditIssue[];
  warnings: AuditIssue[];
  passedChecks: AuditIssue[];
  opportunities: AuditIssue[];
  
  strengths: string[];
  weaknesses: string[];
  recommendations: AuditRecommendation[];
  
  // Extracted Crawled Data & Signals
  crawledPages: CrawledPageInfo[];
  extractedSignals: ExtractedAuditSignals;
  
  source?: 'crawler_and_gemini' | 'crawler_direct' | 'gemini' | 'baseline';
  crawlErrorMessage?: string;
}

export interface CompetitorComparison {
  id: string;
  domain: string;
  name: string;
  aiVisibilityScore: number;
  aeoRank: number;
  chatGptPresence: number;
  perplexityPresence: number;
  aiOverviewsShare: number;
}

export type AeoCategory = 'Informational' | 'Commercial' | 'Local' | 'Comparison' | 'Transactional';
export type AeoPriority = 'High' | 'Medium' | 'Low';
export type AeoFormatType = 'direct_answer' | 'definition' | 'how_to' | 'comparison' | 'faq';

export interface AeoQuestion {
  id: string;
  question: string;
  category: AeoCategory;
  intent: string;
  priority: AeoPriority;
  recommendedPage: string;
  suggestedAnswer: string;
  formatType?: AeoFormatType;
  faqSchemaSnippet?: string;
  status?: 'draft' | 'published' | 'reviewed';
  isCustom?: boolean;
  targetKeywords?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface AeoDimensionScore {
  key: string;
  name: string;
  score: number; // 0 - 100
  status: 'optimal' | 'moderate' | 'critical';
  findings: string;
  recommendation: string;
}

export interface AeoAnalysisDimensions {
  questionContent: number;
  directAnswers: number;
  faqCoverage: number;
  conversationalQueries: number;
  definitionContent: number;
  howToContent: number;
  comparisonContent: number;
  searchIntentClarity: number;
  answerClarity: number;
  headingStructure: number;
}

export interface AeoRecord {
  id: string;
  websiteId: string;
  userId: string;
  domain: string;
  url: string;
  createdAt: string;
  updatedAt: string;
  aeoOpportunityScore: number;
  dimensions: AeoAnalysisDimensions;
  dimensionDetails: AeoDimensionScore[];
  questions: AeoQuestion[];
  summary: string;
  generatedFaqSchema?: string;
  status?: 'active' | 'archived';
}

export type GeoOpportunityType =
  | 'AI visibility opportunity'
  | 'Optimization opportunity'
  | 'Potential citation opportunity';

export type GeoPriority = 'High' | 'Medium' | 'Low';
export type GeoStatus = 'optimal' | 'moderate' | 'critical';

export interface GeoPillarAnalysis {
  key: string;
  name: string;
  category: 'Entity Strength' | 'Content Authority' | 'Citation Readiness' | 'Brand Clarity' | 'Topical Coverage';
  score: number; // 0-100
  status: GeoStatus;
  findings: string;
  opportunityType: GeoOpportunityType;
  actionableRecommendation: string;
  evidenceSnippets?: string[];
}

export interface GeoSectionScores {
  overallScore: number; // 0 - 100
  entityStrength: number; // Brand/entity clarity, company info, location info
  contentAuthority: number; // Expertise signals, author credibility, original content, case studies
  citationReadiness: number; // Citation structure, quotes, data points, external mention opportunities
  brandClarity: number; // Service descriptions, disambiguation, clear positioning
  topicalCoverage: number; // Topical authority, semantic breadth, depth of coverage
}

export interface GeoActionItem {
  id: string;
  title: string;
  section: 'Entity Strength' | 'Content Authority' | 'Citation Readiness' | 'Brand Clarity' | 'Topical Coverage';
  priority: GeoPriority;
  opportunityType: GeoOpportunityType;
  impact: 'High' | 'Medium' | 'Low';
  effort: 'Quick Win' | 'Moderate' | 'Extensive';
  description: string;
  implementationSteps: string[];
  suggestedCodeSnippet?: string;
  status?: 'pending' | 'in_progress' | 'completed';
  completedAt?: string;
}

export interface GeoRecord {
  id: string;
  websiteId: string;
  userId: string;
  domain: string;
  url: string;
  createdAt: string;
  updatedAt: string;
  geoScore: number;
  sectionScores: GeoSectionScores;
  pillars: GeoPillarAnalysis[];
  actionList: GeoActionItem[];
  executiveSummary: string;
  complianceNotice?: string;
  status?: 'active' | 'archived';
}

export type SupportedSchemaType =
  | 'Organization'
  | 'LocalBusiness'
  | 'Service'
  | 'Product'
  | 'Article'
  | 'FAQPage'
  | 'BreadcrumbList'
  | 'Review'
  | 'AggregateRating';

export interface SchemaValidationIssue {
  id: string;
  severity: 'error' | 'warning' | 'info';
  schemaType: string;
  property: string;
  message: string;
  recommendation: string;
  fixSnippet?: string;
}

export interface DetectedSchemaItem {
  id: string;
  type: string;
  sourceUrl: string;
  isValid: boolean;
  rawJsonLd: any;
  errors: SchemaValidationIssue[];
  warnings: SchemaValidationIssue[];
  extractedProperties: Record<string, any>;
}

export interface MissingSchemaOpportunity {
  schemaType: SupportedSchemaType;
  importance: 'Critical' | 'High' | 'Medium' | 'Low';
  reason: string;
  benefit: string;
  eligible: boolean;
  ineligibilityReason?: string;
  recommendedTemplate: any;
}

export interface LegitReviewData {
  hasLegitimateReviews: boolean;
  detectedReviewsCount: number;
  averageRating?: number;
  reviewCount?: number;
  bestRating?: number;
  worstRating?: number;
  reviewItems: Array<{
    author: string;
    reviewRating: number;
    reviewBody: string;
    datePublished?: string;
  }>;
  sourceDescription?: string;
}

export interface SchemaAuditResult {
  id: string;
  websiteId: string;
  userId: string;
  domain: string;
  url: string;
  createdAt: string;
  updatedAt: string;
  overallScore: number; // 0 - 100
  totalSchemasDetected: number;
  validSchemasCount: number;
  errorCount: number;
  warningCount: number;
  detectedSchemas: DetectedSchemaItem[];
  missingSchemas: MissingSchemaOpportunity[];
  schemaErrors: SchemaValidationIssue[];
  recommendations: Array<{
    id: string;
    title: string;
    schemaType: SupportedSchemaType;
    priority: 'High' | 'Medium' | 'Low';
    description: string;
    impact: string;
    actionType: 'add_missing' | 'fix_error' | 'enhance_existing';
  }>;
  legitimateReviews: LegitReviewData;
  generatedSchemas: Record<string, string>; // schemaType -> JSON-LD string
}

export interface SavedSchemaItem {
  id: string;
  websiteId: string;
  userId: string;
  domain: string;
  schemaType: SupportedSchemaType;
  title: string;
  jsonLdContent: string;
  targetPageUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type ContentStudioType =
  | 'blog'
  | 'faq'
  | 'service_page'
  | 'product_description'
  | 'howto_guide'
  | 'comparison_article'
  | 'definition_page'
  | 'case_study'
  | 'meta_title'
  | 'meta_description'
  | 'location_page';

export interface ContentStudioInputs {
  contentType: ContentStudioType;
  topic: string;
  business: string;
  industry: string;
  targetAudience: string;
  country: string;
  location: string;
  primaryKeyword: string;
  secondaryKeywords: string;
  tone: string;
  wordCount: string | number;
}

export interface GeneratedContentResult {
  title: string;
  metaDescription: string;
  h1: string;
  headingsOutline: Array<{
    level: 'h2' | 'h3';
    text: string;
  }>;
  content: string;
  faqs: Array<{
    question: string;
    answer: string;
  }>;
  schemaRecommendation: {
    type: string;
    description: string;
    jsonLdSnippet: string;
  };
  internalLinkingSuggestions: Array<{
    anchorText: string;
    targetPageTopic: string;
    contextReason: string;
  }>;
  cta: {
    headline: string;
    description: string;
    buttonText: string;
    buttonActionSnippet: string;
  };
}

export interface SavedContentDocument {
  id: string;
  websiteId: string;
  userId: string;
  domain: string;
  contentType: ContentStudioType;
  title: string;
  inputs: ContentStudioInputs;
  output: GeneratedContentResult;
  createdAt: string;
  updatedAt: string;
}

export interface CompetitorSiteData {
  url: string;
  domain: string;
  name: string;
  isAccessible: boolean;
  status: 'ok' | 'failed' | 'timeout' | 'blocked';
  errorMessage?: string;
  aeoScore: number | null;
  geoScore: number | null;
  seoScore: number | null;
  contentScore: number | null;
  faqCoverage: {
    count: number;
    items: Array<{ question: string; answerSnippet: string }>;
    hasFaqSchema: boolean;
  };
  schema: {
    types: string[];
    count: number;
    hasOrganization: boolean;
    hasArticle: boolean;
    hasFaq: boolean;
    hasLocalBusiness: boolean;
    hasProduct: boolean;
    isValid: boolean;
  };
  entityInfo: {
    brandName?: string;
    description?: string;
    socialLinksCount: number;
    hasContactInfo: boolean;
    emails: string[];
    phones: string[];
    addressFound: boolean;
  };
  technicalFactors: {
    statusCode: number;
    responseTimeMs: number;
    isHttps: boolean;
    hasCanonical: boolean;
    robotsIndexable: boolean;
    isJsHeavy: boolean;
  };
  internalLinking: {
    internalLinksCount: number;
    externalLinksCount: number;
    hasNavStructure: boolean;
  };
  contentDepth: {
    wordCount: number;
    paragraphCount: number;
    h1Count: number;
    h2Count: number;
    h3Count: number;
    imageCount: number;
    imagesWithAlt: number;
  };
  headings: {
    h1: string[];
    h2: string[];
    h3: string[];
  };
  meta: {
    title: string;
    titleLength: number;
    description: string;
    descriptionLength: number;
    canonicalUrl?: string;
  };
}

export interface AiCompetitiveGapAnalysis {
  executiveSummary: string;
  strengths: Array<{
    title: string;
    description: string;
    impact: 'High' | 'Medium' | 'Low';
    comparedTo?: string;
  }>;
  weaknesses: Array<{
    title: string;
    description: string;
    priority: 'High' | 'Medium' | 'Low';
    competitorAdvantage?: string;
  }>;
  contentGaps: Array<{
    topic: string;
    competitorLeader: string;
    recommendation: string;
    estimatedImpact: string;
  }>;
  aeoOpportunities: Array<{
    opportunity: string;
    directBenefit: string;
    actionSteps: string;
  }>;
  geoOpportunities: Array<{
    opportunity: string;
    localOrCitationAction: string;
    entityRecommendation: string;
  }>;
  technicalOpportunities: Array<{
    issue: string;
    fix: string;
    urgency: 'High' | 'Medium' | 'Low';
    advantageGained: string;
  }>;
}

export interface CompetitorAnalysisReport {
  id: string;
  websiteId: string;
  userId: string;
  yourUrl: string;
  yourDomain: string;
  yourSiteData: CompetitorSiteData;
  competitors: CompetitorSiteData[];
  gapAnalysis: AiCompetitiveGapAnalysis;
  createdAt: string;
  updatedAt: string;
}

// AI Query Generator Types
export type QueryCategory = 
  | 'informational'
  | 'commercial'
  | 'local'
  | 'comparison'
  | 'transactional';

export interface AiQueryItem {
  id: string;
  websiteId: string;
  userId: string;
  query: string;
  category: QueryCategory;
  intent: string;
  business: string;
  industry: string;
  location: string;
  services: string[];
  targetAudience: string;
  aiPromptStyle?: string;
  potentialAeoCitation?: string;
  estimatedDifficulty?: 'low' | 'medium' | 'high';
  isSaved?: boolean;
  isMonitored?: boolean;
  monitoringFrequency?: 'daily' | 'weekly' | 'monthly';
  monitoredEngines?: ('Google AI' | 'Perplexity' | 'ChatGPT' | 'Claude' | 'Copilot')[];
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AiQueryGenerationInput {
  business: string;
  industry: string;
  location: string;
  services: string[];
  targetAudience: string;
  categories?: QueryCategory[];
  queryCountPerCategory?: number;
  additionalContext?: string;
  websiteId?: string;
  userId?: string;
}

export interface AiQueryGenerationResult {
  queries: AiQueryItem[];
  summary: {
    total: number;
    breakdown: Record<QueryCategory, number>;
    aiOptimizationTips: string[];
  };
  metadata: {
    generatedAt: string;
    business: string;
    industry: string;
    location: string;
    services: string[];
    targetAudience: string;
  };
}

// AI Visibility Monitoring Types
export type AiMonitoringPlatform = 
  | 'ChatGPT'
  | 'Gemini'
  | 'Perplexity'
  | 'Google AI search features';

export interface AiMonitoringQuery {
  id: string;
  websiteId: string;
  userId: string;
  query: string;
  platforms: AiMonitoringPlatform[];
  targetBrandName: string;
  targetDomain: string;
  competitorNames: string[];
  frequency: 'daily' | 'weekly' | 'monthly';
  status: 'active' | 'paused';
  tags?: string[];
  lastRunAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AiMonitoringObservation {
  id: string;
  queryId?: string;
  websiteId: string;
  userId: string;
  query: string;
  platform: AiMonitoringPlatform;
  date: string; // ISO date string YYYY-MM-DD or full ISO
  observedResult: string;
  brandMentioned: boolean;
  citationDetected: boolean;
  position: number | null; // e.g., 1, 2, 3, or null
  competitorsMentioned: string[];
  notes: string;
  sourceType: 'manual_audit' | 'live_provider' | 'verified_import';
  citationUrls?: string[];
  sentiment?: 'positive' | 'neutral' | 'negative';
  createdAt: string;
  updatedAt?: string;
}

export type MonitoringProviderType = 
  | 'none'
  | 'openai_chatgpt'
  | 'gemini_grounding'
  | 'perplexity_api'
  | 'serpapi_google_ai'
  | 'custom_webhook';

export interface AiMonitoringProviderConfig {
  id: string;
  websiteId: string;
  userId: string;
  providerType: MonitoringProviderType;
  isEnabled: boolean;
  providerStatus: 'unconfigured' | 'connected' | 'error';
  apiKeySet?: boolean;
  apiKeyMasked?: string;
  autoAuditSchedule?: 'daily' | 'weekly' | 'manual_only';
  customEndpointUrl?: string;
  lastSyncedAt?: string;
  statusMessage?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MonitoringStats {
  totalQueries: number;
  totalObservations: number;
  brandMentionRate: number; // percentage (0-100)
  citationRate: number; // percentage (0-100)
  averagePosition: number | null;
  platformBreakdown: Record<AiMonitoringPlatform, {
    total: number;
    mentions: number;
    citations: number;
    mentionRate: number;
    citationRate: number;
  }>;
  topCompetitors: Array<{
    name: string;
    mentions: number;
    shareOfVoice: number;
  }>;
  recentObservations: AiMonitoringObservation[];
}

// AI Visibility Report System Types
export interface ReportCriticalIssue {
  id: string;
  title: string;
  category: 'AEO' | 'GEO' | 'SEO' | 'Schema' | 'Content' | 'Technical' | 'Robots' | 'Citations';
  severity: 'critical' | 'high';
  description: string;
  impact: string;
  recommendedFix: string;
  source?: string;
}

export interface ReportOpportunity {
  id: string;
  title: string;
  category: 'AEO' | 'GEO' | 'SEO' | 'Schema' | 'Content' | 'Local' | 'Citations';
  priority: 'High' | 'Medium' | 'Low';
  potentialGain: string;
  description: string;
  actionableSteps: string[];
}

export interface ReportCompetitorItem {
  domain: string;
  name: string;
  aiVisibilityScore?: number;
  chatGptPresence?: number;
  perplexityPresence?: number;
  mentionsInAudits?: number;
  shareOfVoice?: number;
}

export interface ReportCompetitorAnalysis {
  hasCompetitorData: boolean;
  competitorCount: number;
  summary: string;
  trackedCompetitors: ReportCompetitorItem[];
  strengthsVsCompetitors: string[];
  weaknessesVsCompetitors: string[];
  contentGaps: string[];
  shareOfVoiceComparison?: Array<{
    name: string;
    mentionRate: number;
    isYourBrand: boolean;
  }>;
}

export interface ReportCompletedAction {
  id: string;
  title: string;
  category: string;
  completedDate: string;
  description?: string;
  impactAchieved?: string;
  type: 'geo_action' | 'aeo_faq' | 'schema_deploy' | 'content_piece' | 'monitoring_query';
}

export interface ReportNextStep {
  id: string;
  title: string;
  category: 'AEO' | 'GEO' | 'SEO' | 'Schema' | 'Content' | 'Local' | 'Citation';
  priority: 'Urgent' | 'High' | 'Medium' | 'Low';
  estimatedEffort: 'Quick Win (1-2 hrs)' | 'Moderate (1-3 days)' | 'Strategic (1-2 weeks)';
  expectedImpact: 'High Visibility Boost' | 'Citation Enabler' | 'Authority Multiplier' | 'Foundation Fix';
  description: string;
  stepByStep: string[];
}

export interface ReportScoreBreakdown {
  overallScore: number;
  aeoScore: number;
  geoScore: number;
  seoScore: number;
  contentScore: number;
  entityScore: number;
  schemaScore: number;
  localScore: number;
  citationReadiness: number;
}

export interface AiVisibilityReport {
  id: string;
  websiteId: string;
  userId: string;
  domain: string;
  url: string;
  month: string; // e.g. "2026-08"
  monthLabel: string; // e.g. "August 2026"
  year: number;
  monthIndex: number; // 1 - 12
  createdAt: string;
  updatedAt: string;
  
  // Audits & Data Grounding
  auditCount: number;
  sourceAuditIds: string[];
  hasRealAuditData: boolean;
  
  // Scores (0-100)
  overallScore: number;
  aeoScore: number;
  geoScore: number;
  seoScore: number;
  contentScore: number;
  entityScore: number;
  schemaScore: number;
  localScore: number;
  citationReadiness: number;
  
  // Month-over-Month Delta
  previousMonthScore?: number;
  overallDelta?: number;
  scoreDeltas?: {
    overall: number;
    aeo: number;
    geo: number;
    seo: number;
    content: number;
    entity: number;
    schema: number;
    local: number;
    citationReadiness: number;
  };
  
  // Executive Summary
  executiveSummary: string;
  aiCrawlerAccess: {
    gptBot: boolean;
    claudeBot: boolean;
    perplexityBot: boolean;
    googleExtended: boolean;
    robotsTxtFound: boolean;
  };
  keyMetrics: {
    totalAuditsRun: number;
    monitoredQueriesCount: number;
    observedMentionsRate: number | null;
    observedCitationRate: number | null;
    averageRankPosition: number | null;
    discoveredPagesCount: number;
    schemasDetectedCount: number;
  };
  
  // Core Sections
  criticalIssues: ReportCriticalIssue[];
  opportunities: ReportOpportunity[];
  competitorAnalysis: ReportCompetitorAnalysis;
  completedActions: ReportCompletedAction[];
  recommendedNextSteps: ReportNextStep[];
  
  status?: 'generated' | 'draft' | 'archived';
}

// Agency Dashboard & Multi-Tenant Types
export type AgencyRole = 'Owner' | 'Admin' | 'Editor' | 'Viewer';

export interface Agency {
  id: string;
  ownerId: string;
  name: string;
  logoUrl?: string;
  website?: string;
  email?: string;
  brandTagline?: string;
  brandColor?: string;
  accentColor?: string;
  customFooterText?: string;
  hidePoweredBy?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AgencyClient {
  id: string;
  agencyId: string;
  userId: string;
  name: string;
  companyName: string;
  email: string;
  phone?: string;
  website?: string;
  industry?: string;
  status: 'active' | 'pending' | 'archived';
  monthlyCreditLimit: number;
  creditsUsedThisMonth: number;
  assignedMemberIds: string[];
  notes?: string;
  logoUrl?: string;
  websiteIds?: string[];
  activeProjectsCount?: number;
  lastAuditScore?: number;
  lastAuditDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AgencyProject {
  id: string;
  agencyId: string;
  clientId: string;
  clientName?: string;
  userId: string;
  name: string;
  description?: string;
  websiteId?: string;
  websiteUrl?: string;
  websiteDomain?: string;
  status: 'active' | 'in_progress' | 'review' | 'completed' | 'on_hold';
  priority?: 'High' | 'Medium' | 'Low';
  targetKeywords?: string[];
  assignedMemberIds?: string[];
  tasksTotal?: number;
  tasksCompleted?: number;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AgencyMember {
  id: string;
  agencyId: string;
  userId?: string;
  email: string;
  name: string;
  role: AgencyRole;
  status: 'active' | 'invited' | 'disabled';
  avatarUrl?: string;
  creditsUsed?: number;
  assignedClientIds?: string[];
  joinedAt: string;
  invitedBy?: string;
  lastActiveAt?: string;
}

export interface WhiteLabelSettings {
  id?: string;
  agencyId: string;
  userId: string;
  agencyName: string;
  logoUrl: string;
  website: string;
  email: string;
  brandTagline: string;
  brandColor: string;
  accentColor?: string;
  customFooterText: string;
  hidePoweredBy: boolean;
  isAgencyPlanOnly: boolean;
  customDomain?: string;
  updatedAt: string;
}


