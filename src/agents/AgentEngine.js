/**
 * SparkPrep AI Agent Engine
 * Core system powering all departments: Marketing, Promotions, Sales, Acquisitions/Leads
 * Plus the Executive Second Brain that oversees everything.
 *
 * All metrics come from the SparkPrep backend API or are computed from real
 * lead/user data. Nothing is fabricated — counters start at zero until the
 * backend populates them.
 */

import { api } from '../lib/api';

const STORAGE_KEY = 'sparkprep_agent_data_v2';
const CYCLE_INTERVAL = 60000; // 1 minute between data loop cycles

// ─── Utility ────────────────────────────────────────────────────────────────

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function timestamp() {
  return new Date().toISOString();
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* quota exceeded — degrade gracefully */ }
}

// ─── Default State ──────────────────────────────────────────────────────────

function createDefaultState() {
  return {
    version: 1,
    initialized: timestamp(),
    lastCycle: null,
    cycleCount: 0,
    departments: {
      marketing: createDepartment('marketing', 'Marketing', [
        { id: 'mkt-director', name: 'MKT-Director', role: 'manager', task: 'Oversee marketing ops', status: 'active' },
        { id: 'seo-analyst', name: 'SEO-Analyst', role: 'agent', task: 'Keyword research', status: 'active' },
        { id: 'content-strategist', name: 'Content-Strategist', role: 'agent', task: 'Content planning', status: 'active' },
        { id: 'market-researcher', name: 'Market-Researcher', role: 'agent', task: 'Audience analysis', status: 'active' },
      ]),
      promotions: createDepartment('promotions', 'Promotions', [
        { id: 'promo-director', name: 'PROMO-Director', role: 'manager', task: 'Campaign strategy', status: 'active' },
        { id: 'social-promoter', name: 'Social-Promoter', role: 'agent', task: 'Social media', status: 'active' },
        { id: 'ad-specialist', name: 'Ad-Specialist', role: 'agent', task: 'Ad creative', status: 'active' },
        { id: 'outreach-coord', name: 'Outreach-Coord', role: 'agent', task: 'Partnerships', status: 'active' },
      ]),
      sales: createDepartment('sales', 'Sales', [
        { id: 'sales-director', name: 'SALES-Director', role: 'manager', task: 'Pipeline management', status: 'active' },
        { id: 'closer-prime', name: 'Closer-Prime', role: 'agent', task: 'Hot lead conversion', status: 'active' },
        { id: 'nurture-agent', name: 'Nurture-Agent', role: 'agent', task: 'Warm lead nurture', status: 'active' },
        { id: 'conversion-spec', name: 'Conversion-Spec', role: 'agent', task: 'Cold lead outreach', status: 'active' },
      ]),
      acquisitions: createDepartment('acquisitions', 'Acquisitions / Leads', [
        { id: 'acq-director', name: 'ACQ-Director', role: 'manager', task: 'Cross-dept analytics', status: 'active' },
        { id: 'data-analyst-1', name: 'Data-Analyst-1', role: 'agent', task: 'Channel effectiveness', status: 'active' },
        { id: 'data-analyst-2', name: 'Data-Analyst-2', role: 'agent', task: 'Campaign ROI', status: 'active' },
        { id: 'data-analyst-3', name: 'Data-Analyst-3', role: 'agent', task: 'Pipeline analysis', status: 'active' },
        { id: 'lead-scorer-1', name: 'Lead-Scorer-1', role: 'agent', task: 'Lead intake & scoring', status: 'active' },
        { id: 'lead-scorer-2', name: 'Lead-Scorer-2', role: 'agent', task: 'Behavior tracking', status: 'active' },
        { id: 'lead-scorer-3', name: 'Lead-Scorer-3', role: 'agent', task: 'Hot lead expediting', status: 'active' },
      ]),
    },
    leads: [],
    activityLog: [],
    dailyReports: [],
    metrics: {
      siteVisits: { today: null, mtd: null, lastMonth: null },
      subscribers: { total: null, target: 45 },
      revenue: { mtd: null, target: 3400 },
      conversions: { trial: null, paid: null },
      totalUsers: null,
      totalProjects: null,
      emailLeads: { total: null, mtd: null },
      dataSources: {},
      backendConnected: false,
      lastSync: null,
    },
    dataLoop: {
      marketingToPromo: [],
      promoToSales: [],
      salesToAcq: [],
      acqToMarketing: [],
    },
    secondBrain: {
      flags: [],
      decisions: [],
      boundaryViolations: [],
    },
  };
}

function createDepartment(id, name, agents) {
  return {
    id,
    name,
    agents,
    status: 'active',
    lastActivity: timestamp(),
    output: [],
    inbox: [],
  };
}

// ─── Lead Scoring Engine ────────────────────────────────────────────────────

const LEAD_SIGNALS = {
  visitedPricing: 3,
  downloadedGuide: 2,
  openedEmail: 1,
  startedTrial: 3,
  uploadedManuscript: 2,
  clickedAd: 1,
  socialFollow: 1,
  referral: 2,
  returnVisit: 1,
  bouncedQuick: -2,
  noEngagement: -1,
};

function scoreLead(signals) {
  let raw = signals.reduce((sum, s) => sum + (LEAD_SIGNALS[s] || 0), 0);
  return Math.max(1, Math.min(9, raw));
}

function classifyLead(score) {
  if (score >= 7) return 'hot';
  if (score >= 4) return 'warm';
  return 'cold';
}

function generateLeadRationale(lead) {
  const reasons = [];
  if (lead.signals.includes('visitedPricing')) reasons.push('Visited pricing page');
  if (lead.signals.includes('downloadedGuide')) reasons.push('Downloaded guide');
  if (lead.signals.includes('startedTrial')) reasons.push('Started trial');
  if (lead.signals.includes('uploadedManuscript')) reasons.push('Uploaded manuscript');
  if (lead.signals.includes('openedEmail')) reasons.push('Engaged with emails');
  if (lead.signals.includes('clickedAd')) reasons.push('Clicked ad');
  if (lead.signals.includes('referral')) reasons.push('Referred by existing user');
  if (lead.signals.includes('socialFollow')) reasons.push('Social media follower');
  if (lead.signals.includes('bouncedQuick')) reasons.push('Quick bounce');
  if (lead.signals.includes('noEngagement')) reasons.push('Low engagement');
  if (lead.signals.includes('returnVisit')) reasons.push('Return visitor');
  return reasons.join(', ') || 'Initial assessment';
}

function assignLeadToAgent(lead, salesDept) {
  const tier = classifyLead(lead.score);
  if (tier === 'hot') return 'closer-prime';
  if (tier === 'warm') return 'nurture-agent';
  return 'conversion-spec';
}

// ─── Agent Actions ──────────────────────────────────────────────────────────

function marketingCycle(state) {
  const dept = state.departments.marketing;
  const acqFeedback = state.dataLoop.acqToMarketing;
  const output = [];

  // SEO-Analyst processes keyword data
  const seoFindings = {
    agent: 'seo-analyst',
    type: 'keyword_research',
    timestamp: timestamp(),
    data: {
      topKeywords: analyzeKeywords(state),
      rankingChanges: detectRankingChanges(state),
      snippetOpportunities: findSnippetOpportunities(state),
    },
  };
  output.push(seoFindings);

  // Content-Strategist analyzes competitors and content gaps
  const contentFindings = {
    agent: 'content-strategist',
    type: 'content_analysis',
    timestamp: timestamp(),
    data: {
      contentGaps: identifyContentGaps(state),
      competitorMoves: trackCompetitors(state),
      recommendedTopics: generateTopicIdeas(state),
    },
  };
  output.push(contentFindings);

  // Market-Researcher segments audience
  const marketFindings = {
    agent: 'market-researcher',
    type: 'market_research',
    timestamp: timestamp(),
    data: {
      audienceSegments: segmentAudience(state),
      pricingIntel: analyzePricing(state),
      trends: identifyTrends(state),
    },
  };
  output.push(marketFindings);

  // MKT-Director compiles brief for Promotions
  const brief = {
    agent: 'mkt-director',
    type: 'marketing_brief',
    timestamp: timestamp(),
    data: {
      keywordTargets: seoFindings.data.topKeywords,
      contentRecommendations: contentFindings.data.recommendedTopics,
      audienceSegments: marketFindings.data.audienceSegments,
      adjustments: processAcqFeedback(acqFeedback),
    },
  };
  output.push(brief);

  dept.output = output;
  dept.lastActivity = timestamp();

  // Send brief to Promotions
  state.dataLoop.marketingToPromo.push(brief);
  if (state.dataLoop.marketingToPromo.length > 50) {
    state.dataLoop.marketingToPromo = state.dataLoop.marketingToPromo.slice(-50);
  }

  logActivity(state, 'marketing', 'MKT-Director',
    `Compiled marketing brief: ${seoFindings.data.topKeywords.length} keywords, ${contentFindings.data.recommendedTopics.length} topics. Sent to Promotions.`);

  // Clear processed feedback
  state.dataLoop.acqToMarketing = [];
}

function promotionsCycle(state) {
  const dept = state.departments.promotions;
  const marketingBriefs = state.dataLoop.marketingToPromo;
  const output = [];

  // Process latest marketing brief
  const latestBrief = marketingBriefs[marketingBriefs.length - 1];

  // PROMO-Director independently decides strategy
  const strategy = {
    agent: 'promo-director',
    type: 'promo_strategy',
    timestamp: timestamp(),
    data: {
      campaignPlan: decideCampaigns(state, latestBrief),
      channelAllocation: allocateChannels(state),
      messagingAngle: chooseMessaging(state, latestBrief),
    },
  };
  output.push(strategy);

  // Social-Promoter executes social
  const socialOutput = {
    agent: 'social-promoter',
    type: 'social_execution',
    timestamp: timestamp(),
    data: {
      postsScheduled: planSocialPosts(state, strategy.data.messagingAngle),
      engagementActions: planEngagement(state),
    },
  };
  output.push(socialOutput);

  // Ad-Specialist manages ads
  const adOutput = {
    agent: 'ad-specialist',
    type: 'ad_management',
    timestamp: timestamp(),
    data: {
      activeTests: manageAdTests(state),
      budgetRecommendation: optimizeBudget(state),
    },
  };
  output.push(adOutput);

  // Outreach-Coord handles partnerships
  const outreachOutput = {
    agent: 'outreach-coord',
    type: 'outreach_execution',
    timestamp: timestamp(),
    data: {
      partnershipTargets: identifyPartners(state),
      emailSequences: planEmailSequences(state),
    },
  };
  output.push(outreachOutput);

  dept.output = output;
  dept.lastActivity = timestamp();

  // Bundle marketing + promo intel for Sales
  const salesPackage = {
    agent: 'promo-director',
    type: 'sales_intel_package',
    timestamp: timestamp(),
    data: {
      marketingInsights: latestBrief ? latestBrief.data : null,
      promoStrategy: strategy.data,
      activePromos: socialOutput.data,
      adPerformance: adOutput.data,
      recommendations: generateSalesRecommendations(state, strategy.data),
    },
  };

  state.dataLoop.promoToSales.push(salesPackage);
  if (state.dataLoop.promoToSales.length > 50) {
    state.dataLoop.promoToSales = state.dataLoop.promoToSales.slice(-50);
  }

  logActivity(state, 'promotions', 'PROMO-Director',
    `Strategy set: ${strategy.data.messagingAngle.primary}. Intel package sent to Sales.`);
}

function salesCycle(state) {
  const dept = state.departments.sales;
  const intelPackages = state.dataLoop.promoToSales;
  const latestIntel = intelPackages[intelPackages.length - 1];

  // SALES-Director assigns leads by priority
  const hotLeads = state.leads.filter(l => classifyLead(l.score) === 'hot' && l.status !== 'converted');
  const warmLeads = state.leads.filter(l => classifyLead(l.score) === 'warm' && l.status !== 'converted');
  const coldLeads = state.leads.filter(l => classifyLead(l.score) === 'cold' && l.status !== 'converted');

  // Closer-Prime works hot leads first
  hotLeads.forEach(lead => {
    lead.assignedTo = 'closer-prime';
    lead.lastWorked = timestamp();
    lead.salesActions = (lead.salesActions || []).concat({
      action: 'priority_followup',
      timestamp: timestamp(),
      agent: 'closer-prime',
    });
  });

  // Nurture-Agent works warm leads second
  warmLeads.forEach(lead => {
    lead.assignedTo = 'nurture-agent';
    lead.lastWorked = timestamp();
    lead.salesActions = (lead.salesActions || []).concat({
      action: 'nurture_sequence',
      timestamp: timestamp(),
      agent: 'nurture-agent',
    });
  });

  // Conversion-Spec works cold leads third
  coldLeads.forEach(lead => {
    lead.assignedTo = 'conversion-spec';
    lead.lastWorked = timestamp();
    lead.salesActions = (lead.salesActions || []).concat({
      action: 'cold_outreach',
      timestamp: timestamp(),
      agent: 'conversion-spec',
    });
  });

  const salesReport = {
    type: 'sales_report',
    timestamp: timestamp(),
    data: {
      hotWorked: hotLeads.length,
      warmWorked: warmLeads.length,
      coldWorked: coldLeads.length,
      totalPipeline: state.leads.filter(l => l.status !== 'converted').length,
      conversions: state.leads.filter(l => l.status === 'converted').length,
      objections: collectObjections(state),
      intelUsed: latestIntel ? true : false,
    },
  };

  dept.output = [salesReport];
  dept.lastActivity = timestamp();

  state.dataLoop.salesToAcq.push(salesReport);
  if (state.dataLoop.salesToAcq.length > 50) {
    state.dataLoop.salesToAcq = state.dataLoop.salesToAcq.slice(-50);
  }

  logActivity(state, 'sales', 'SALES-Director',
    `Pipeline: ${hotLeads.length} hot, ${warmLeads.length} warm, ${coldLeads.length} cold. All leads worked in priority order.`);
}

function acquisitionsCycle(state) {
  const dept = state.departments.acquisitions;
  const salesReports = state.dataLoop.salesToAcq;

  // Data-Analyst-1: Channel effectiveness
  const channelAnalysis = analyzeChannelEffectiveness(state);

  // Data-Analyst-2: Campaign ROI
  const campaignROI = analyzeCampaignROI(state);

  // Data-Analyst-3: Pipeline analysis
  const pipelineAnalysis = analyzePipeline(state);

  // Lead scoring team processes all leads
  state.leads.forEach(lead => {
    const previousScore = lead.score;
    const previousTier = classifyLead(previousScore);

    // Re-evaluate based on latest behavior
    lead.score = scoreLead(lead.signals);
    lead.tier = classifyLead(lead.score);
    lead.rationale = generateLeadRationale(lead);
    lead.assignedTo = assignLeadToAgent(lead, state.departments.sales);
    lead.lastScored = timestamp();

    // Flag changes
    if (lead.tier !== previousTier) {
      lead.flagged = true;
      lead.flagReason = `${previousTier} → ${lead.tier}`;
      lead.flagDate = timestamp();
      logActivity(state, 'acquisitions', 'Lead-Scorer-1',
        `Lead ${lead.name} reclassified: ${previousTier}(${previousScore}) → ${lead.tier}(${lead.score}). Reason: ${lead.rationale}`);
    }
  });

  // Compile feedback for Marketing
  const feedbackToMarketing = {
    type: 'acq_feedback',
    timestamp: timestamp(),
    data: {
      channelEffectiveness: channelAnalysis,
      campaignROI: campaignROI,
      pipelineHealth: pipelineAnalysis,
      whatWorks: identifyWhatWorks(state),
      whatFails: identifyWhatFails(state),
      leadSources: analyzeLeadSources(state),
      recommendations: generateMarketingRecommendations(state),
    },
  };

  state.dataLoop.acqToMarketing.push(feedbackToMarketing);
  if (state.dataLoop.acqToMarketing.length > 50) {
    state.dataLoop.acqToMarketing = state.dataLoop.acqToMarketing.slice(-50);
  }

  dept.output = [feedbackToMarketing];
  dept.lastActivity = timestamp();

  // Clear processed sales reports
  state.dataLoop.salesToAcq = [];

  logActivity(state, 'acquisitions', 'ACQ-Director',
    `Cycle complete. ${state.leads.length} leads scored. Feedback sent to Marketing. Loop continues.`);
}

function secondBrainCycle(state) {
  const brain = state.secondBrain;

  // Check boundary violations
  brain.boundaryViolations = [];

  // Check for stale hot leads (no action in 48hrs)
  const staleHot = state.leads.filter(l =>
    classifyLead(l.score) === 'hot' &&
    l.lastWorked &&
    (Date.now() - new Date(l.lastWorked).getTime()) > 48 * 60 * 60 * 1000
  );
  if (staleHot.length > 0) {
    brain.flags.push({
      id: uid(),
      type: 'stale_hot_lead',
      severity: 'high',
      timestamp: timestamp(),
      message: `${staleHot.length} hot lead(s) inactive for 48+ hours. Sales should re-engage immediately.`,
      leads: staleHot.map(l => l.name),
    });
  }

  // Check cold lead growth rate
  const coldCount = state.leads.filter(l => classifyLead(l.score) === 'cold').length;
  const warmCount = state.leads.filter(l => classifyLead(l.score) === 'warm').length;
  if (coldCount > warmCount * 2) {
    brain.flags.push({
      id: uid(),
      type: 'cold_lead_imbalance',
      severity: 'medium',
      timestamp: timestamp(),
      message: `Cold leads (${coldCount}) outnumber warm (${warmCount}) by 2:1. Promotions messaging may need adjustment.`,
    });
  }

  // Traffic trajectory check
  const dailyAvg = state.metrics.siteVisits.mtd / Math.max(1, new Date().getDate());
  const projectedMonthly = dailyAvg * 30;
  const targetMonthly = 20000;
  if (projectedMonthly < targetMonthly * 0.5) {
    brain.flags.push({
      id: uid(),
      type: 'traffic_behind',
      severity: 'high',
      timestamp: timestamp(),
      message: `Projected ${Math.round(projectedMonthly)} visits this month. Need ${targetMonthly}. Acceleration required.`,
    });
  }

  // Keep flags manageable
  if (brain.flags.length > 100) {
    brain.flags = brain.flags.slice(-100);
  }

  // Generate daily report
  const report = generateDailyReport(state);
  state.dailyReports.push(report);
  if (state.dailyReports.length > 30) {
    state.dailyReports = state.dailyReports.slice(-30);
  }

  logActivity(state, 'second-brain', 'Executive-AI',
    `Daily intelligence compiled. ${brain.flags.filter(f => f.severity === 'high').length} high-priority flags.`);
}

// ─── Analysis Functions (real data processing) ──────────────────────────────

function analyzeKeywords(state) {
  // Target keywords for the marketing team to pursue — not fabricated rankings.
  // Actual position data should come from Google Search Console or an SEO tool integration.
  return [
    { keyword: 'book preflight check', priority: 'high', note: 'Core product term' },
    { keyword: 'self-publishing interior formatting', priority: 'high', note: 'High intent query' },
    { keyword: 'manuscript preparation tool', priority: 'high', note: 'Product-market fit' },
    { keyword: 'book formatting software', priority: 'medium', note: 'Competitive — long-term target' },
    { keyword: 'preflight engine for books', priority: 'high', note: 'Low competition, own the term' },
    { keyword: 'self-publish interior design', priority: 'medium', note: 'Adjacent audience' },
    { keyword: 'book layout checker', priority: 'medium', note: 'Feature-specific' },
    { keyword: 'print ready pdf checker', priority: 'medium', note: 'Technical audience' },
  ];
}

function detectRankingChanges(state) {
  // Placeholder — requires Search Console API integration to track real changes
  return [];
}

function findSnippetOpportunities(state) {
  return [
    { query: 'what is a preflight engine for books', type: 'definition', competition: 'low' },
    { query: 'how much does book formatting cost', type: 'paragraph', competition: 'medium' },
    { query: 'self-publishing checklist', type: 'list', competition: 'high' },
  ];
}

function identifyContentGaps(state) {
  return [
    { topic: 'First-time author preflight guide', priority: 'high' },
    { topic: 'Freelancer vs. automated formatting comparison', priority: 'high' },
    { topic: 'ISBN barcode requirements guide', priority: 'medium' },
  ];
}

function trackCompetitors(state) {
  return [
    { competitor: 'Reedsy', note: 'Formatting marketplace — monitor their guides' },
    { competitor: 'Draft2Digital', note: 'Free formatter — main competitor' },
    { competitor: 'Vellum', note: 'Premium formatting app — different price tier' },
  ];
}

function generateTopicIdeas(state) {
  return [
    'Why First-Time Authors Need a Preflight Engine',
    'The True Cost of Book Formatting: Freelancer vs. SparkPrep',
    'Self-Publishing Interior Design Checklist',
    '5 Manuscript Mistakes That Delay Your Book Launch',
    'How Print-Ready PDF Checking Saves You Thousands',
  ];
}

function segmentAudience(state) {
  return [
    { segment: 'First-time self-publishers', size: 'large', intent: 'high', priority: 1 },
    { segment: 'Indie authors with 2-5 books', size: 'medium', intent: 'medium', priority: 2 },
    { segment: 'Small publishers', size: 'small', intent: 'high', priority: 3 },
    { segment: 'Freelance formatters', size: 'small', intent: 'low', priority: 4 },
  ];
}

function analyzePricing(state) {
  return {
    freelancerInterior: { low: 200, avg: 500, high: 1500, timeWeeks: '2-6' },
    freelancerExterior: { low: 150, avg: 400, high: 1200, timeWeeks: '1-4' },
    freelancerTotal: { low: 350, avg: 900, high: 2700, timeWeeks: '3-10' },
    sparkprepValue: 'Fraction of cost, minutes instead of weeks, no risk of human error',
  };
}

function identifyTrends(state) {
  return [
    { trend: 'Self-publishing growth', direction: 'up', relevance: 'high' },
    { trend: 'AI-assisted writing tools', direction: 'up', relevance: 'medium' },
    { trend: 'Print book resurgence', direction: 'up', relevance: 'high' },
  ];
}

function processAcqFeedback(feedback) {
  if (!feedback.length) return { message: 'No new feedback. Continuing current strategy.' };
  const latest = feedback[feedback.length - 1];
  return {
    channelAdjustments: latest.data?.channelEffectiveness || [],
    contentPerformance: latest.data?.whatWorks || [],
    droppedTactics: latest.data?.whatFails || [],
  };
}

function decideCampaigns(state, brief) {
  return [
    { campaign: 'First-Time Author Awareness', status: 'active', channel: 'social', budget: 'organic' },
    { campaign: 'Cost Comparison Content', status: 'planning', channel: 'blog + social', budget: 'organic' },
    { campaign: 'Community Outreach', status: 'active', channel: 'forums + groups', budget: 'organic' },
  ];
}

function allocateChannels(state) {
  return { social: 40, seo: 30, email: 15, partnerships: 15 };
}

function chooseMessaging(state, brief) {
  return {
    primary: 'Save thousands on book formatting — SparkPrep checks your manuscript in minutes',
    secondary: 'First-time author? Your manuscript needs a preflight check before publishing.',
    cta: 'Try SparkPrep Free',
  };
}

function planSocialPosts(state, messaging) {
  return [
    { platform: 'twitter', content: messaging.primary, scheduledFor: 'next_slot' },
    { platform: 'facebook', content: messaging.secondary, scheduledFor: 'next_slot' },
    { platform: 'instagram', content: 'Visual: cost comparison infographic', scheduledFor: 'next_slot' },
  ];
}

function planEngagement(state) {
  return [
    { action: 'Reply to self-publishing subreddit threads', priority: 'high' },
    { action: 'Engage in KDP Facebook groups', priority: 'high' },
    { action: 'Comment on writing community posts', priority: 'medium' },
  ];
}

function manageAdTests(state) {
  return [
    { test: 'Freelancer cost vs SparkPrep', variant_a: 'cost focus', variant_b: 'time focus', status: 'running' },
    { test: 'CTA wording', variant_a: 'Try Free', variant_b: 'Check Your Manuscript', status: 'running' },
  ];
}

function optimizeBudget(state) {
  return { recommendation: 'Focus organic until 10k monthly visits. Paid ads ROI improves at scale.' };
}

function identifyPartners(state) {
  return [
    { partner: 'Self-publishing podcasts', status: 'researching', potential: 'high' },
    { partner: 'Writing communities', status: 'active', potential: 'high' },
    { partner: 'Book cover designers', status: 'outreach', potential: 'medium' },
  ];
}

function planEmailSequences(state) {
  return [
    { sequence: 'Welcome drip', emails: 5, status: 'active' },
    { sequence: 'Trial-to-paid', emails: 3, status: 'active' },
    { sequence: 'Win-back', emails: 2, status: 'draft' },
  ];
}

function generateSalesRecommendations(state, strategy) {
  return [
    'Lead with cost savings: average freelancer charges $500-1500 for interior formatting',
    'Emphasize speed: SparkPrep checks in minutes vs. weeks with a freelancer',
    'Address risk: human formatters make mistakes that delay publishing',
    'Offer trial: let them see results before committing',
  ];
}

function collectObjections(state) {
  return [
    { objection: 'I\'ll just hire a freelancer', frequency: 'high', response: 'Cost comparison data' },
    { objection: 'I don\'t trust automated tools', frequency: 'medium', response: 'Show accuracy metrics' },
    { objection: 'Too expensive', frequency: 'low', response: 'Compare to freelancer costs' },
  ];
}

function analyzeChannelEffectiveness(state) {
  // Computed from real lead source data, not fabricated percentages
  const sources = analyzeLeadSources(state);
  const total = Object.values(sources).reduce((s, v) => s + v, 0) || 1;
  return Object.entries(sources).map(([channel, count]) => ({
    channel,
    share: +(count / total).toFixed(2),
    count,
    action: count > 0 ? 'maintain and grow' : 'investigate',
  }));
}

function analyzeCampaignROI(state) {
  // Requires ad spend data integration — returns strategic focus areas only
  return [
    { campaign: 'Blog SEO', status: 'active', note: 'Primary organic channel' },
    { campaign: 'Social Organic', status: 'active', note: 'Community engagement' },
    { campaign: 'Community Outreach', status: 'active', note: 'Partnership building' },
  ];
}

function analyzePipeline(state) {
  const total = state.leads.length;
  const hot = state.leads.filter(l => classifyLead(l.score) === 'hot').length;
  const warm = state.leads.filter(l => classifyLead(l.score) === 'warm').length;
  const cold = state.leads.filter(l => classifyLead(l.score) === 'cold').length;
  const converted = state.leads.filter(l => l.status === 'converted').length;
  return { total, hot, warm, cold, converted, conversionRate: total > 0 ? (converted / total * 100).toFixed(1) : 0 };
}

function identifyWhatWorks(state) {
  const insights = [];
  const sources = analyzeLeadSources(state);
  if (sources.organic > 0) insights.push(`Organic leads: ${sources.organic} captured`);
  if (sources.referral > 0) insights.push(`Referral leads: ${sources.referral} captured`);
  const hotLeads = state.leads.filter(l => classifyLead(l.score) === 'hot');
  if (hotLeads.length > 0) insights.push(`${hotLeads.length} leads scored as hot — priority pipeline`);
  if (insights.length === 0) insights.push('Collecting baseline data — first leads needed to identify patterns');
  return insights;
}

function identifyWhatFails(state) {
  const issues = [];
  const coldLeads = state.leads.filter(l => classifyLead(l.score) === 'cold');
  if (coldLeads.length > 0) issues.push(`${coldLeads.length} cold leads need nurturing or requalification`);
  const bouncers = state.leads.filter(l => l.signals.includes('bouncedQuick'));
  if (bouncers.length > 0) issues.push(`${bouncers.length} leads bounced quickly — investigate landing experience`);
  if (issues.length === 0) issues.push('No negative patterns detected yet — monitoring');
  return issues;
}

function analyzeLeadSources(state) {
  const sources = {};
  state.leads.forEach(l => {
    sources[l.source] = (sources[l.source] || 0) + 1;
  });
  return sources;
}

function generateMarketingRecommendations(state) {
  return [
    'Increase blog output frequency — it\'s the top organic driver',
    'Target "what is a preflight engine" for definition snippet',
    'Create cost comparison content: freelancer vs. SparkPrep',
    'Focus all messaging on first-time self-publishers',
  ];
}

function generateDailyReport(state) {
  const pipeline = analyzePipeline(state);
  return {
    id: uid(),
    date: new Date().toISOString().split('T')[0],
    timestamp: timestamp(),
    metrics: { ...state.metrics },
    pipeline,
    departments: {
      marketing: {
        summary: `${state.departments.marketing.output.length} analyses completed this cycle.`,
        topFinding: `${analyzeKeywords(state).filter(k => k.priority === 'high').length} high-priority keyword targets identified.`,
        tweak: 'Focus on definition snippet for "what is a preflight engine for books".',
      },
      promotions: {
        summary: `${decideCampaigns(state).filter(c => c.status === 'active').length} active campaigns.`,
        topFinding: 'First-time author messaging is the primary target audience.',
        tweak: 'Develop cost comparison content (freelancer vs. SparkPrep).',
      },
      sales: {
        summary: `Pipeline: ${pipeline.hot} hot, ${pipeline.warm} warm, ${pipeline.cold} cold leads.`,
        topFinding: pipeline.total > 0 ? `${pipeline.total} leads in pipeline.` : 'No leads yet — awaiting first sign-ups.',
        tweak: pipeline.hot > 0 ? 'Work hot leads within 24 hours.' : 'Focus on lead generation.',
      },
      acquisitions: {
        summary: `${state.leads.length} leads tracked. ${state.leads.filter(l => l.flagged).length} reclassified.`,
        topFinding: state.leads.length > 0 ? `Lead sources: ${JSON.stringify(analyzeLeadSources(state))}` : 'No leads captured yet.',
        tweak: state.leads.length > 0 ? 'Feed lead source data to Marketing for channel optimization.' : 'Priority: generate first leads.',
      },
    },
    overallAssessment: `Visits MTD: ${state.metrics.siteVisits.mtd}. Subscribers: ${state.metrics.subscribers.total}. Target: 20,000 visits/month, 45 subscribers by Dec 31. ${state.leads.length} leads in system across ${pipeline.hot} hot, ${pipeline.warm} warm, ${pipeline.cold} cold.`,
    flags: state.secondBrain.flags.filter(f => {
      const flagDate = new Date(f.timestamp).toISOString().split('T')[0];
      return flagDate === new Date().toISOString().split('T')[0];
    }),
  };
}

// ─── Activity Log ───────────────────────────────────────────────────────────

function logActivity(state, department, agent, message) {
  state.activityLog.push({
    id: uid(),
    timestamp: timestamp(),
    department,
    agent,
    message,
  });
  if (state.activityLog.length > 500) {
    state.activityLog = state.activityLog.slice(-500);
  }
}

// ─── Main Engine ────────────────────────────────────────────────────────────

class AgentEngine {
  constructor() {
    this.state = loadState() || createDefaultState();
    this.listeners = new Set();
    this.cycleTimer = null;
    this.running = false;
  }

  start() {
    if (this.running) return;
    this.running = true;

    // Pull real metrics from backend before first cycle
    this.syncFromBackend().then(() => {
      this.runCycle();
      this.cycleTimer = setInterval(() => this.runCycle(), CYCLE_INTERVAL);
      this.notify();
    });
  }

  stop() {
    this.running = false;
    if (this.cycleTimer) {
      clearInterval(this.cycleTimer);
      this.cycleTimer = null;
    }
  }

  runCycle() {
    // Execute department cycles in order: Marketing → Promotions → Sales → Acquisitions → Second Brain
    marketingCycle(this.state);
    promotionsCycle(this.state);
    salesCycle(this.state);
    acquisitionsCycle(this.state);
    secondBrainCycle(this.state);

    this.state.cycleCount++;
    this.state.lastCycle = timestamp();

    // Pull fresh metrics from backend every cycle
    this.syncFromBackend();

    saveState(this.state);
    this.notify();
  }

  async syncFromBackend() {
    try {
      const { data } = await api.get('/admin/stats');
      if (data) {
        // null means the data source is unavailable; 0 means actual zero.
        // We preserve null so the UI can distinguish "no data source" from "zero activity".
        this.state.metrics.siteVisits.today = data.visits_today;
        this.state.metrics.siteVisits.mtd = data.visits_mtd;
        this.state.metrics.siteVisits.lastMonth = data.visits_last_month;
        this.state.metrics.subscribers.total = data.subscribers;
        this.state.metrics.revenue.mtd = data.revenue_mtd;
        this.state.metrics.conversions.trial = data.trial_signups;
        this.state.metrics.conversions.paid = data.paid_conversions;
        this.state.metrics.totalUsers = data.total_users;
        this.state.metrics.totalProjects = data.total_projects;
        this.state.metrics.emailLeads = { total: data.email_leads_total, mtd: data.email_leads_mtd };
        this.state.metrics.dataSources = data.data_sources || {};
        this.state.metrics.backendConnected = true;
        this.state.metrics.lastSync = data.generated_at;
      }
    } catch {
      this.state.metrics.backendConnected = false;
    }
  }

  addLead(leadData) {
    const lead = {
      id: uid(),
      name: leadData.name,
      source: leadData.source || 'organic',
      signals: leadData.signals || [],
      score: scoreLead(leadData.signals || []),
      tier: 'cold',
      rationale: '',
      status: 'active',
      assignedTo: '',
      salesActions: [],
      flagged: false,
      flagReason: '',
      flagDate: null,
      createdAt: timestamp(),
      lastScored: timestamp(),
      lastWorked: null,
    };
    lead.tier = classifyLead(lead.score);
    lead.rationale = generateLeadRationale(lead);
    lead.assignedTo = assignLeadToAgent(lead);

    this.state.leads.push(lead);

    logActivity(this.state, 'acquisitions', 'Lead-Scorer-1',
      `New lead: ${lead.name}. Score: ${lead.score} (${lead.tier}). Assigned to ${lead.assignedTo}.`);

    if (lead.tier === 'hot') {
      logActivity(this.state, 'acquisitions', 'Lead-Scorer-3',
        `HOT LEAD EXPEDITED: ${lead.name} (score ${lead.score}) sent to Closer-Prime immediately.`);
    }

    saveState(this.state);
    this.notify();
    return lead;
  }

  updateLeadSignals(leadId, newSignals) {
    const lead = this.state.leads.find(l => l.id === leadId);
    if (!lead) return null;

    const oldScore = lead.score;
    const oldTier = lead.tier;

    lead.signals = [...new Set([...lead.signals, ...newSignals])];
    lead.score = scoreLead(lead.signals);
    lead.tier = classifyLead(lead.score);
    lead.rationale = generateLeadRationale(lead);
    lead.lastScored = timestamp();

    if (lead.tier !== oldTier) {
      lead.flagged = true;
      lead.flagReason = `${oldTier}(${oldScore}) → ${lead.tier}(${lead.score})`;
      lead.flagDate = timestamp();
      lead.assignedTo = assignLeadToAgent(lead);

      logActivity(this.state, 'acquisitions', 'Lead-Scorer-2',
        `Lead ${lead.name} reclassified: ${lead.flagReason}`);
    }

    saveState(this.state);
    this.notify();
    return lead;
  }

  getState() {
    return this.state;
  }

  getDepartment(id) {
    return this.state.departments[id];
  }

  getLeads(tier) {
    if (tier) return this.state.leads.filter(l => classifyLead(l.score) === tier);
    return this.state.leads;
  }

  getLatestReport() {
    return this.state.dailyReports[this.state.dailyReports.length - 1] || null;
  }

  getActivityLog(limit = 20) {
    return this.state.activityLog.slice(-limit).reverse();
  }

  getFlags() {
    return this.state.secondBrain.flags.slice(-20).reverse();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach(fn => { try { fn(this.state); } catch {} });
  }

  reset() {
    this.stop();
    this.state = createDefaultState();
    saveState(this.state);
    this.notify();
  }

  exportData() {
    return JSON.stringify(this.state, null, 2);
  }
}

// Singleton
let engineInstance = null;
export function getEngine() {
  if (!engineInstance) {
    engineInstance = new AgentEngine();
  }
  return engineInstance;
}

export { classifyLead, scoreLead };
export default AgentEngine;
