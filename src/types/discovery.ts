export type CoreCategory =
  | 'Deep Cleaning'
  | 'AC Service/Repair'
  | 'Plumbing'
  | 'Salon/Grooming';

export type PublicDataSource =
  | 'App Stores'
  | 'Consumer Forums'
  | 'Community Platforms'
  | 'Social & Video Media'
  | 'Corporate Disclosures';

export type ResearchVectorName =
  | 'Post-Completion Mindset'
  | 'Trigger Mechanics'
  | 'Alternative Channels'
  | 'Verbatim Drivers'
  | 'Offline Leakage'
  | 'Divergent Pathways'
  | 'Cross-Category Chasm'
  | 'Latent Needs';

export type ChurnMechanism =
  | 'Vocal Complaint'
  | 'Silent Churn'
  | 'Hybrid (Vocal + Silent)';

export type RelevanceLevel = 'Critical' | 'High' | 'Moderate';

export type ConfidenceScore = 'High' | 'Medium' | 'Low';

export interface DiscoveryConfig {
  baselineMonth: string;
  categories: CoreCategory[];
  geography: string;
  householdType: string;
  acquisitionVector: string;
  horizon: string;
  sources: PublicDataSource[];
  researchVectors: ResearchVectorName[];
  customHypothesis: string;
  useLiveSearch: boolean;
}

export interface OpportunityComparisonAxes {
  addressableReach: number; // 1-5 scale
  repeatSeverity: number; // 1-5 scale
  crossCategorySpillover: number; // 1-5 scale
  measurementConfidence: number; // 1-5 scale
}

export interface OpportunityQuantification {
  liftMinPct: number; // Estimated min 90-day repeat rate impact in percentage points (e.g. 2.2)
  liftMaxPct: number; // Estimated max 90-day repeat rate impact in percentage points (e.g. 3.8)
  affectedCohortSharePct: number; // Estimated % of B0 customers exposed to this friction (e.g. 34)
  signalSharePct: number; // Share of bias-corrected discovery signals tied to this area (e.g. 22)
  evidenceStrength: ConfidenceScore;
  quantificationBasis: string; // Transparent derivation from public proxies & category physics
  comparisonAxes: OpportunityComparisonAxes;
}

export interface OpportunityMatrixRow {
  rank: string;
  frictionName: string;
  targetSegment: string;
  rootBehavioralDriver: string;
  churnMechanism: ChurnMechanism;
  r90Relevance: RelevanceLevel;
  horizonWindow: string;
  researchVector: ResearchVectorName;
  categoryType: string;
  quantification: OpportunityQuantification;
}

export interface CustomerVerbatim {
  quote: string;
  channel: string;
  city: string;
  category: string;
  context: string;
  signalType: 'Drop-off Driver' | 'Silent Drift' | 'Return Driver';
}

export interface OfflineAlternativeItem {
  alternativeChannel: string;
  triggerCondition: string;
  leakageMechanism: string;
  switchWindow: string;
}

export interface InsightBreakdownItem {
  rank: string;
  frictionName: string;
  targetSegment: string;
  churnMechanism: ChurnMechanism;
  horizonWindow: string;
  researchVector: ResearchVectorName;
  latentProblem: string;
  customerVoice: CustomerVerbatim[];
  crossCategoryAndRegionalVariations: {
    metroVsTier2: string;
    householdContext: string;
    categoryDynamics: string;
  };
  offlineAlternativeMapping: OfflineAlternativeItem[];
}

export interface SourceTraceabilityRow {
  channelName: PublicDataSource;
  platformsSampled: string;
  contributionPercent: number;
  signalsAnalyzed: number;
  dominantSkew: string;
  keySignalTypes: string;
}

export interface VectorSynthesisItem {
  vector: ResearchVectorName;
  coreFinding: string;
  dominantHorizon: string;
  linkedRanks: string[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface DiscoveryReport {
  id: string;
  title: string;
  createdAt: string;
  isLiveGenerated: boolean;
  config: DiscoveryConfig;
  cycleSummary: {
    anchorDefinition: string;
    repeatQualifier: string;
    ntvStrategicContext: string;
    executiveDiscoveryThesis: string;
    totalSignalsSynthesized: number;
    silentChurnShareEstimate: string;
  };
  section1Matrix: OpportunityMatrixRow[];
  section2Breakdowns: InsightBreakdownItem[];
  section3EvidenceLog: {
    sourceTraceabilityMatrix: SourceTraceabilityRow[];
    biasMitigationAudit: {
      vocalMinorityAdjustment: string;
      silentChurnTriangulation: string;
      behavioralProxyFindings: string;
      segmentationCoverage: string;
    };
    confidenceRating: {
      score: ConfidenceScore;
      rationale: string;
      dataGaps: string[];
    };
  };
  vectorCoverage: VectorSynthesisItem[];
  groundingSources: GroundingSource[];
}
