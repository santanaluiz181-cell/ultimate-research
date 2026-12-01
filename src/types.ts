export type SearchEngine =
  | "google"
  | "duckduckgo"
  | "brave"
  | "kagi"
  | "searxng"
  | "bing";

export type TemporalEra =
  | "human-classic"
  | "pre-gpt4"
  | "archival"
  | "modern-curated"
  | "none";

export type CommunityProfile =
  | "none"
  | "all_community"
  | "discussions"
  | "qa"
  | "code"
  | "blogs"
  | "forums"
  | "small_web";

export type CommunityChannelName =
  | "reddit"
  | "stackoverflow"
  | "github"
  | "hackernews"
  | "indie_forums"
  | "engineering_blogs"
  | "small_web";

export interface DorkOptions {
  era?: TemporalEra;
  before?: string;
  after?: string;
  overrideTemporal?: boolean;
  smartTemporal?: boolean;
  splitHorizon?: boolean;
  profile?: CommunityProfile;
  channels?: readonly CommunityChannelName[];
  includeSites?: readonly string[];
  excludeSites?: readonly string[];
  disableBlocklist?: boolean;
  engine?: SearchEngine;
  maxInlineExclusions?: number;
  searxngBaseUrl?: string;
}

export interface CompiledQuery {
  rawQuery: string;
  cleanQuery: string;
  compiledQuery: string;
  engine: SearchEngine;
  searchUrl: string;
  eraApplied: TemporalEra;
  temporalOperators: string[];
  includedSites: string[];
  excludedSitesInline: string[];
  operatorCount: number;
  operatorBudget: number;
  warnings: string[];
}

export interface VerticalRoute {
  channel: string;
  label: string;
  compiledQuery: string;
  engineUrl: string;
  nativeSearchUrl?: string;
}

export type SlopVerdict = "AUTHENTIC" | "SUSPICIOUS" | "SLOP";

export interface SlopSignal {
  code: string;
  weight: number;
  detail: string;
}

export interface ClassifyInput {
  text: string;
  title?: string;
  url?: string;
}

export interface SlopClassification {
  score: number;
  verdict: SlopVerdict;
  blockedDomain: boolean;
  trustedCommunityDomain: boolean;
  matchedDomain?: string;
  technicalDensity: number;
  paragraphBurstinessCv?: number;
  sentenceBurstinessCv?: number;
  signals: SlopSignal[];
}

export interface RawSearchResult {
  title: string;
  url: string;
  snippet?: string;
  content?: string;
  publishedAt?: string;
  source?: string;
}

export interface FilteredSearchResult extends RawSearchResult {
  classification: SlopClassification;
  rankScore: number;
}

export interface FilterBatchReport {
  kept: FilteredSearchResult[];
  discarded: FilteredSearchResult[];
  stats: {
    total: number;
    keptCount: number;
    discardedCount: number;
    blockedDomainCount: number;
    slopCount: number;
  };
}

export type DivergenceKind =
  | "deprecation_or_breaking_shift"
  | "version_drift"
  | "emergent_terminology"
  | "anachronism_warning"
  | "slop_saturation_warning"
  | "routing_asymmetry";

export type DivergenceSeverity = "INFO" | "MEDIUM" | "HIGH";

export type DifferentialStatus =
  | "CONVERGENT"
  | "DIVERGENT"
  | "ANACHRONISTIC"
  | "SLOP_CONTAMINATED"
  | "QUERY_PLAN";

export interface HorizonDivergenceSignal {
  kind: DivergenceKind;
  severity: DivergenceSeverity;
  summary: string;
}

export interface HorizonDifferential {
  status: DifferentialStatus;
  canonicalOnlyTerms: string[];
  contemporaryOnlyTerms: string[];
  conflictSignals: HorizonDivergenceSignal[];
  synthesis: string;
}

export interface SplitHorizonQueryPlan {
  rawQuery: string;
  cleanQuery: string;
  splitHorizon: true;
  cutoffYear: number;
  canonicalPre2023: {
    heading: "[HORIZONTE CANÔNICO: PRÉ-2023]";
    query: CompiledQuery;
    archivedGithubUrl: string;
    verticalRoutes: VerticalRoute[];
  };
  contemporaryPost2023: {
    heading: "[HORIZONTE CONTEMPORÂNEO: PÓS-2023]";
    query: CompiledQuery;
  };
  differential: HorizonDifferential;
  formattedReport: string;
}

export interface SplitHorizonSearchReport {
  rawQuery: string;
  cleanQuery: string;
  splitHorizon: true;
  cutoffYear: number;
  canonicalPre2023: {
    heading: "[HORIZONTE CANÔNICO: PRÉ-2023]";
    query: CompiledQuery;
    archivedGithubUrl: string;
    results: FilterBatchReport;
  };
  contemporaryPost2023: {
    heading: "[HORIZONTE CONTEMPORÂNEO: PÓS-2023]";
    query: CompiledQuery;
    results: FilterBatchReport;
  };
  differential: HorizonDifferential;
  formattedReport: string;
}

export interface BlocklistCategory {
  priority: number;
  description: string;
  domains: string[];
}

export interface BlocklistData {
  version: string;
  description: string;
  engineOperatorLimits: Record<SearchEngine, number>;
  categories: Record<string, BlocklistCategory>;
  defaultInlineExclusions: string[];
}

export interface SourceChannelConfig {
  label: string;
  sites: string[];
  dorkHints?: string[];
  urlPatterns?: string[];
}

export interface SourcesData {
  version: string;
  description: string;
  channels: Record<CommunityChannelName, SourceChannelConfig>;
  profiles: Record<Exclude<CommunityProfile, "none">, string[]>;
}

export interface SlopLexiconData {
  version: string;
  description: string;
  thresholds: {
    suspicious: number;
    slop: number;
  };
  weights: {
    jargonPhrase: number;
    openingClichedHook: number;
    closingSummaryTemplate: number;
    boldColonListicle: number;
    uniformParagraphSymmetry: number;
    lowSentenceBurstiness: number;
    emDashOveruse: number;
    seoYearBait: number;
    fakeTranslationArtifact: number;
    highTechnicalDensityBonus: number;
  };
  phrases: {
    en: string[];
    pt: string[];
  };
  openingHooks: string[];
  closingHooks: string[];
  seoTitleBait: string[];
  fakeTranslationMarkers: string[];
}

export type EvidenceType =
  | "academic_doi"
  | "academic_isbn"
  | "academic_citation"
  | "judicial_cnj"
  | "judicial_statute"
  | "judicial_precedent";

export interface EvidenceItem {
  id: string;
  type: EvidenceType;
  rawMatch: string;
  identifier: string;
  claimText: string;
  line?: number | undefined;
  metadata?: {
    authors?: string[] | undefined;
    year?: string | undefined;
    court?: string | undefined;
    tribunal?: string | undefined;
    article?: string | undefined;
    paragraph?: string | undefined;
    inciso?: string | undefined;
    statute?: string | undefined;
    precedentNumber?: string | undefined;
    [key: string]: unknown;
  } | undefined;
}

export type DocumentaryVerificationState =
  | "CONFIRMADO"
  | "NÃO LOCALIZADO"
  | "FONTE INDISPONÍVEL"
  | "ACESSO RESTRITO"
  | "DIVERGÊNCIA DOCUMENTAL"
  | "FALSO DOCUMENTO";

export type VerificationVerdict =
  | "VERIFICADA"
  | "DIVERGÊNCIA DE TESE"
  | "ALUCINAÇÃO DETECTADA"
  | "FONTE INDISPONÍVEL"
  | "NÃO LOCALIZADO"
  | "ACESSO RESTRITO"
  | "FALSO DOCUMENTO";

export interface VerificationAuditResult {
  evidence: EvidenceItem;
  verdict: VerificationVerdict;
  documentaryState?: DocumentaryVerificationState | undefined;
  exists: boolean;
  officialSource: string;
  title?: string | undefined;
  officialSummary?: string | undefined;
  authorsMatched?: boolean | undefined;
  yearMatched?: boolean | undefined;
  semanticAlignmentScore?: number | undefined;
  divergenceReason?: string | undefined;
  details: string;
}

export interface EpistemicComplianceCertificate {
  protocol: string;
  filePath?: string | undefined;
  generatedAt: string;
  approved: boolean;
  summary: {
    total: number;
    verifiedCount: number;
    divergenceCount: number;
    hallucinationCount: number;
    unconfirmedCount?: number;
    unavailableCount?: number;
  };
  audits: VerificationAuditResult[];
  formattedMarkdown: string;
}

export interface SourceCheckAdapter {
  checkDoi(doi: string): Promise<{
    exists: boolean;
    state?: DocumentaryVerificationState | undefined;
    title?: string | undefined;
    authors?: string[] | undefined;
    year?: string | undefined;
    abstract?: string | undefined;
    source: "CrossRef" | "OpenAlex";
    error?: string | undefined;
  }>;
  checkCnj(cnj: string): Promise<{
    exists: boolean;
    state?: DocumentaryVerificationState | undefined;
    validFormat: boolean;
    validChecksum: boolean;
    tribunal?: string | undefined;
    courtSegment?: string | undefined;
    source: string;
    title?: string | undefined;
    summary?: string | undefined;
    error?: string | undefined;
  }>;
  checkStatute(statuteQuery: string, type: EvidenceType): Promise<{
    exists: boolean;
    state?: DocumentaryVerificationState | undefined;
    source: string;
    title?: string | undefined;
    summary?: string | undefined;
    error?: string | undefined;
  }>;
}

export interface VerifierOptions {
  strict?: boolean | undefined;
  timeoutMs?: number | undefined;
  adapter?: SourceCheckAdapter | undefined;
}

export type ExcavationStratum =
  | "surface_dominant"
  | "science_forensic"
  | "communities"
  | "small_web_archaeology"
  | "multipolar_local"
  | "cross_synthesis";

export type OntologicalClaimType = "FATO" | "INTERPRETACAO" | "RELATO";

export type EvidenceGrade = "A" | "B" | "C" | "D";

export type MultipolarJurisdictionCode =
  | "DE"
  | "IT"
  | "FR"
  | "CN"
  | "JP"
  | "KR"
  | "SG"
  | "IN"
  | "MX"
  | "BR"
  | "TR"
  | "NO"
  | "DK"
  | "ARAB"
  | "GLOBAL_SOUTH";

export interface MultipolarJurisdictionConfig {
  code: MultipolarJurisdictionCode;
  countryOrRegion: string;
  language: string;
  isGlobalSouth: boolean;
  siteHints: string[];
  cuiBonoKeywords: string[];
}

export interface MultipolarData {
  version: string;
  description: string;
  smallWebSites: string[];
  jurisdictions: MultipolarJurisdictionConfig[];
}

export interface MultipolarExcavationOptions {
  useCase?: string | undefined;
  periodYears?: number | undefined;
  cleanRoom?: boolean | undefined;
  jurisdictions?: readonly MultipolarJurisdictionCode[] | undefined;
  nativeTermsByLang?: Readonly<Record<string, string>> | undefined;
  engine?: SearchEngine | undefined;
}

export interface MultipolarJurisdictionQuery {
  code: MultipolarJurisdictionCode;
  countryOrRegion: string;
  language: string;
  isGlobalSouth: boolean;
  nativeTermsUsed: string;
  compiledQuery: string;
  searchUrl: string;
  translationRequired: true;
  usDeltaPrompt: string;
}

export interface ExcavationStratumPlan {
  stratum: ExcavationStratum;
  order: number;
  title: string;
  objective: string;
  queries: CompiledQuery[];
  auditChecks: string[];
}

export interface MultipolarExcavationPlan {
  protocolVersion: "2.3.0";
  cleanRoomIsolation: boolean;
  isolationDirective: string;
  mission: {
    question: string;
    useCase: string;
    periodYears: number;
  };
  subQuestions: string[];
  dominantHypothesis: string;
  rivalHypotheses: [string, string];
  strata: ExcavationStratumPlan[];
  multipolarQueries: MultipolarJurisdictionQuery[];
  epistemicGates: string[];
  preShipChecklist: string[];
}

export interface EvidenceGradeInput {
  ontologicalType: OntologicalClaimType;
  independentOrigins: number;
  entailmentChecked: boolean;
  retracted?: boolean | undefined;
  hasUnmitigatedConflictOfInterest?: boolean | undefined;
  marketingOrRumor?: boolean | undefined;
  replicated?: boolean | undefined;
  primarySourceBacked?: boolean | undefined;
}

export interface EvidenceGradeResult {
  ontologicalType: OntologicalClaimType;
  grade: EvidenceGrade;
  rationale: string;
  downgradeReasons: string[];
}

export interface MultipolarAuditSourceItem {
  jurisdiction: string;
  language: string;
  originalExcerpt?: string | undefined;
  translatedExcerpt?: string | undefined;
}

export interface MultipolarCoverageAuditInput {
  cleanRoomIsolation: boolean;
  sources: readonly MultipolarAuditSourceItem[];
  whatChangesOutsideUs: string;
  minoritySteelman: string;
  cuiBonoAudited: boolean;
  rivalHypothesesTested: number;
}

export interface MultipolarCoverageAuditResult {
  valid: boolean;
  violations: string[];
  nonUsJurisdictionsCount: number;
  globalSouthIncluded: boolean;
  arabicIncluded: boolean;
}

export type PulseDepth = "quick" | "default" | "deep";

export type PulseEmitFormat = "compact" | "json" | "md" | "html" | "brief" | "context";

export type PulseSourceName =
  | "reddit"
  | "hn"
  | "polymarket"
  | "youtube"
  | "github"
  | "bluesky"
  | "arxiv"
  | "techmeme"
  | "devto"
  | "v2ex"
  | "juejin"
  | "web"
  | "x"
  | "tiktok"
  | "instagram"
  | "linkedin"
  | "xiaohongshu";

export interface Last30DaysPulseOptions {
  days?: number | undefined;
  depth?: PulseDepth | undefined;
  sources?: readonly PulseSourceName[] | undefined;
  emit?: PulseEmitFormat | undefined;
  cleanRoom?: boolean | undefined;
  allowBrowserCookies?: boolean | undefined;
  hiringSignals?: boolean | undefined;
  competitors?: boolean | undefined;
  store?: boolean | undefined;
  subreddits?: readonly string[] | undefined;
}

export interface Last30DaysPulsePlan {
  protocolVersion: "2.4.0";
  upstreamEngine: "last30days-v4.8.1";
  topic: string;
  days: number;
  depth: PulseDepth;
  isComparative: boolean;
  comparativeEntities?: [string, string] | undefined;
  cleanRoomIsolation: boolean;
  sources: PulseSourceName[];
  zeroKeySources: PulseSourceName[];
  optionalByokSources: PulseSourceName[];
  cliArgs: string[];
  epistemicRules: string[];
}

export interface RawPulseItem {
  platform: string;
  title: string;
  url: string;
  text: string;
  publishedAt?: string | undefined;
  upvotes?: number | undefined;
  comments?: number | undefined;
  views?: number | undefined;
  probability?: number | undefined;
  isOfficialOrPrimary?: boolean | undefined;
}

export interface TriagedPulseItem extends RawPulseItem {
  classification: SlopClassification;
  ontologicalType: OntologicalClaimType;
  evidenceGrade: EvidenceGrade;
  downgradeReasons: string[];
  rankScore: number;
}

export interface PulseTriageOptions {
  maxSlopScore?: number | undefined;
  dropSuspicious?: boolean | undefined;
}

export interface PulseTriageReport {
  kept: TriagedPulseItem[];
  discarded: TriagedPulseItem[];
  stats: {
    total: number;
    keptCount: number;
    discardedCount: number;
    slopFilteredCount: number;
    platformsCovered: string[];
    platformDiversityCount: number;
    hasPredictionMarketSignal: boolean;
  };
}

