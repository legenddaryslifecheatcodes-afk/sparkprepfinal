import React, { useState, useMemo } from 'react';
import { useAgentEngine } from '../agents/useAgentEngine';
import { classifyLead } from '../agents/AgentEngine';
import { useAuth } from '../context/AuthContext';
import Nav from '../components/Nav';

/* ─── Tiny helpers ──────────────────────────────────────────────────────── */

function timeAgo(iso) {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const DEPT_COLORS = {
  marketing: '#06b6d4',
  promotions: '#f59e0b',
  sales: '#10b981',
  acquisitions: '#ec4899',
  'second-brain': '#8b5cf6',
};

const TIER_STYLES = {
  hot: { bg: 'rgba(239,68,68,0.15)', color: '#ef4444' },
  warm: { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b' },
  cold: { bg: 'rgba(96,165,250,0.15)', color: '#60a5fa' },
};

/* ─── Sub-components ────────────────────────────────────────────────────── */

function metricDisplay(value) {
  if (value === null || value === undefined) return { text: 'DATA UNAVAILABLE', unavailable: true };
  if (typeof value === 'number') return { text: value.toLocaleString(), unavailable: false };
  return { text: String(value), unavailable: false };
}

function KpiCard({ label, value, sub, accent }) {
  const display = typeof value === 'object' && value !== null && 'text' in value ? value : metricDisplay(value);
  return (
    <div style={{
      background: '#1a2035', border: '1px solid #2a3550', borderRadius: 10,
      padding: '14px 16px', borderTop: `2px solid ${display.unavailable ? '#5a6478' : accent}`, minWidth: 0,
    }}>
      <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, color: '#5a6478', marginBottom: 6 }}>{label}</div>
      <div style={{
        fontSize: display.unavailable ? 11 : 24,
        fontWeight: display.unavailable ? 500 : 800,
        fontFamily: "'JetBrains Mono', monospace",
        color: display.unavailable ? '#ef4444' : accent,
      }}>{display.text}</div>
      {sub && !display.unavailable && <div style={{ fontSize: 11, marginTop: 4, color: '#10b981' }}>{sub}</div>}
    </div>
  );
}

function AgentRow({ agent }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px',
      background: '#0a0e1a', borderRadius: 6, fontSize: 11,
    }}>
      <span style={{ color: agent.role === 'manager' ? '#06b6d4' : '#5a6478', minWidth: 60, fontWeight: agent.role === 'manager' ? 600 : 400 }}>
        {agent.role === 'manager' ? 'Manager' : 'Agent'}
      </span>
      <span style={{ fontWeight: 500, flex: 1 }}>{agent.name}</span>
      <span style={{
        fontSize: 10, color: '#5a6478', fontFamily: "'JetBrains Mono', monospace",
        maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>{agent.task}</span>
      <span style={{
        width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
        background: agent.status === 'active' ? '#10b981' : '#5a6478',
      }} />
    </div>
  );
}

function DeptCard({ dept, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: '#1a2035', border: '1px solid #2a3550', borderRadius: 12,
      padding: 18, cursor: 'pointer', transition: 'border-color 0.15s',
    }}
    onMouseEnter={e => e.currentTarget.style.borderColor = '#3b82f6'}
    onMouseLeave={e => e.currentTarget.style.borderColor = '#2a3550'}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, fontWeight: 700, background: `${DEPT_COLORS[dept.id]}22`, color: DEPT_COLORS[dept.id],
        }}>{dept.name[0]}</div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{dept.name}</div>
          <div style={{ fontSize: 11, color: '#5a6478' }}>{dept.agents.length} agents</div>
        </div>
        <div style={{
          marginLeft: 'auto', fontSize: 10, padding: '3px 8px', borderRadius: 10, fontWeight: 500,
          background: 'rgba(16,185,129,0.15)', color: '#10b981',
        }}>Active</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {dept.agents.map(a => <AgentRow key={a.id} agent={a} />)}
      </div>
    </div>
  );
}

function LeadRow({ lead }) {
  const tier = classifyLead(lead.score);
  const ts = TIER_STYLES[tier];
  return (
    <tr>
      <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(42,53,80,0.4)', fontWeight: 500, fontSize: 12 }}>{lead.name}</td>
      <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(42,53,80,0.4)' }}>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, padding: '2px 8px',
          borderRadius: 4, fontSize: 11, background: ts.bg, color: ts.color,
        }}>{lead.score}</span>
      </td>
      <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(42,53,80,0.4)' }}>
        <span style={{
          fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5,
          padding: '2px 6px', borderRadius: 3, background: ts.bg, color: ts.color,
        }}>{tier}</span>
      </td>
      <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(42,53,80,0.4)', fontSize: 11, color: '#8892a8' }}>{lead.rationale}</td>
      <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(42,53,80,0.4)', fontSize: 11, color: '#10b981' }}>{lead.assignedTo}</td>
      <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(42,53,80,0.4)', fontSize: 10, color: '#f59e0b' }}>
        {lead.flagged && <span>{lead.flagReason}</span>}
      </td>
    </tr>
  );
}

/* ─── Main Page ─────────────────────────────────────────────────────────── */

export default function CommandCenter() {
  const { user } = useAuth();
  const { state, getActivityLog, getLatestReport, getFlags, addLead, exportData } = useAgentEngine();
  const [view, setView] = useState('dashboard');
  const [deptView, setDeptView] = useState(null);

  const leads = state.leads || [];
  const activity = useMemo(() => getActivityLog(20), [state, getActivityLog]);
  const report = useMemo(() => getLatestReport(), [state, getLatestReport]);
  const flags = useMemo(() => getFlags(), [state, getFlags]);
  const totalAgents = Object.values(state.departments).reduce((s, d) => s + d.agents.length, 0);

  const styles = {
    page: {
      minHeight: '100vh', background: '#0a0e1a', color: '#e8ecf4',
      fontFamily: "'Inter', system-ui, sans-serif",
    },
    topBar: {
      background: '#111827', borderBottom: '1px solid #2a3550',
      padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 16,
      position: 'sticky', top: 0, zIndex: 50,
    },
    logo: {
      fontWeight: 800, fontSize: 14, letterSpacing: 0.5,
      background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
    },
    content: { maxWidth: 1200, margin: '0 auto', padding: 20 },
    grid: { display: 'grid', gap: 16, marginBottom: 20 },
    card: { background: '#1a2035', border: '1px solid #2a3550', borderRadius: 12, padding: 18, marginBottom: 20 },
    sectionTitle: { fontSize: 14, fontWeight: 600, marginBottom: 14 },
    btn: {
      background: '#1a2035', border: '1px solid #2a3550', color: '#8892a8',
      padding: '7px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 12,
      fontFamily: "'Inter', system-ui, sans-serif",
    },
    navItem: (active) => ({
      padding: '7px 12px', borderRadius: 6, cursor: 'pointer', fontSize: 12,
      background: active ? 'rgba(59,130,246,0.15)' : 'transparent',
      color: active ? '#3b82f6' : '#8892a8', fontWeight: active ? 500 : 400,
      border: 'none', fontFamily: "'Inter', system-ui, sans-serif",
    }),
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'second-brain', label: 'Second Brain' },
    { id: 'departments', label: 'Departments' },
    { id: 'leads', label: 'Lead Scoring' },
    { id: 'data-loop', label: 'Data Loop' },
    { id: 'daily-report', label: 'Daily Report' },
  ];

  function handleAddTestLead() {
    const names = ['Author-NewLead', 'Author-TestUser', 'Author-Prospect', 'Author-Inquiry'];
    const sources = ['organic', 'social', 'referral', 'email', 'ad'];
    const signalSets = [
      ['visitedPricing', 'openedEmail'],
      ['clickedAd', 'socialFollow'],
      ['startedTrial', 'returnVisit'],
      ['bouncedQuick'],
      ['referral', 'visitedPricing', 'downloadedGuide'],
    ];
    const name = '[TEST] ' + names[Math.floor(Math.random() * names.length)] + '-' + Date.now().toString(36).slice(-4);
    addLead({
      name,
      source: sources[Math.floor(Math.random() * sources.length)],
      signals: signalSets[Math.floor(Math.random() * signalSets.length)],
      isTest: true,
    });
  }

  return (
    <div style={styles.page}>
      <Nav dark />
      {/* Top bar */}
      <div style={styles.topBar}>
        <div style={styles.logo}>SPARKPREP AI COMMAND CENTER</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#8892a8' }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: state.metrics.backendConnected ? '#10b981' : '#ef4444', display: 'inline-block' }} />
          {state.metrics.backendConnected ? 'Backend Connected' : 'Backend Disconnected'}
        </div>
        <div style={{ marginLeft: 'auto', fontSize: 11, color: '#5a6478', fontFamily: "'JetBrains Mono', monospace" }}>
          Cycle #{state.cycleCount} | Agents: {totalAgents}/{totalAgents}
        </div>
      </div>

      {/* Nav */}
      <div style={{ background: '#111827', borderBottom: '1px solid #2a3550', padding: '4px 20px', display: 'flex', gap: 4, overflowX: 'auto' }}>
        {navItems.map(n => (
          <button key={n.id} style={styles.navItem(view === n.id)} onClick={() => { setView(n.id); setDeptView(null); }}>
            {n.label}
          </button>
        ))}
      </div>

      <div style={styles.content}>

        {/* ── DASHBOARD ── */}
        {view === 'dashboard' && (
          <>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>SparkPrep Command Center</h1>
            <p style={{ fontSize: 13, color: '#8892a8', marginBottom: 20 }}>Real-time overview — all departments operational, data loop running</p>

            <div style={{ ...styles.grid, gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
              <KpiCard label="Active Agents" value={totalAgents} sub="All online" accent="#3b82f6" />
              <KpiCard label="Site Visits (MTD)" value={state.metrics.siteVisits.mtd} sub={state.metrics.siteVisits.lastMonth != null ? `Last month: ${state.metrics.siteVisits.lastMonth.toLocaleString()}` : undefined} accent="#10b981" />
              <KpiCard label="Active Leads" value={leads.filter(l => l.status !== 'converted').length} accent="#8b5cf6" />
              <KpiCard label="Hot Leads" value={leads.filter(l => classifyLead(l.score) === 'hot').length} sub="Expedited to Sales" accent="#ef4444" />
              <KpiCard label="Subscribers" value={state.metrics.subscribers.total} sub={`Target: ${state.metrics.subscribers.target}`} accent="#f59e0b" />
              <KpiCard label="Data Loop Cycles" value={state.cycleCount} sub="Running continuously" accent="#06b6d4" />
            </div>

            <div style={{ ...styles.grid, gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
              {Object.values(state.departments).map(dept => (
                <DeptCard key={dept.id} dept={dept} onClick={() => { setView('departments'); setDeptView(dept.id); }} />
              ))}
            </div>

            {/* Activity feed */}
            <div style={styles.card}>
              <div style={styles.sectionTitle}>Live Activity Feed</div>
              {activity.map(a => (
                <div key={a.id} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid rgba(42,53,80,0.3)', fontSize: 12 }}>
                  <span style={{ color: '#5a6478', fontFamily: "'JetBrains Mono', monospace", fontSize: 10, minWidth: 50, flexShrink: 0 }}>
                    {timeAgo(a.timestamp)}
                  </span>
                  <span style={{ fontWeight: 600, minWidth: 80, flexShrink: 0, color: DEPT_COLORS[a.department] || '#8892a8' }}>
                    {a.agent}
                  </span>
                  <span style={{ color: '#8892a8', flex: 1 }}>{a.message}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── SECOND BRAIN ── */}
        {view === 'second-brain' && (
          <>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Executive AI Second Brain</h2>

            <div style={{ ...styles.grid, gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
              <KpiCard label="Departments Monitored" value="4" accent="#8b5cf6" />
              <KpiCard label="Total Agents" value={totalAgents} accent="#3b82f6" />
              <KpiCard label="Data Loop Cycles" value={state.cycleCount} accent="#10b981" />
              <KpiCard label="Active Flags" value={flags.length} accent="#f59e0b" />
            </div>

            <div style={styles.card}>
              <div style={styles.sectionTitle}>Active Flags & Alerts</div>
              {flags.length === 0 && <div style={{ fontSize: 12, color: '#5a6478' }}>No active flags. All systems nominal.</div>}
              {flags.map(f => (
                <div key={f.id} style={{ padding: '10px 0', borderBottom: '1px solid rgba(42,53,80,0.4)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{
                      fontSize: 9, fontWeight: 600, textTransform: 'uppercase', padding: '2px 6px', borderRadius: 3,
                      background: f.severity === 'high' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)',
                      color: f.severity === 'high' ? '#ef4444' : '#f59e0b',
                    }}>{f.severity}</span>
                    <span style={{ fontSize: 10, color: '#5a6478' }}>{timeAgo(f.timestamp)}</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#8892a8' }}>{f.message}</div>
                </div>
              ))}
            </div>

            <div style={styles.card}>
              <div style={styles.sectionTitle}>Oversight Rules</div>
              <div style={{ fontSize: 12, color: '#8892a8', lineHeight: 1.6 }}>
                <p><strong>Boundary Enforcement:</strong> Marketing agents handle only marketing. Promotions only promotions. Sales only sales. Acquisitions only acquisitions. No cross-department action without data handoff.</p>
                <p style={{ marginTop: 8 }}><strong>Data Flow:</strong> Marketing → Promotions → Sales → Acquisitions → Marketing. Each department adds its analysis before passing forward.</p>
                <p style={{ marginTop: 8 }}><strong>Lead Priority:</strong> Hot leads (7-9) always worked first. Warm (4-6) second. Cold (1-3) third. No lead is abandoned.</p>
              </div>
            </div>
          </>
        )}

        {/* ── DEPARTMENTS ── */}
        {view === 'departments' && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              {deptView && <button style={styles.btn} onClick={() => setDeptView(null)}>← All Departments</button>}
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>{deptView ? state.departments[deptView]?.name : 'All Departments'}</h2>
            </div>

            {!deptView && (
              <div style={{ ...styles.grid, gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
                {Object.values(state.departments).map(dept => (
                  <DeptCard key={dept.id} dept={dept} onClick={() => setDeptView(dept.id)} />
                ))}
              </div>
            )}

            {deptView && state.departments[deptView] && (() => {
              const dept = state.departments[deptView];
              return (
                <>
                  <div style={{ fontSize: 12, color: '#8892a8', marginBottom: 16, lineHeight: 1.5 }}>
                    Last activity: {timeAgo(dept.lastActivity)} | Status: {dept.status} | Output items: {dept.output.length}
                  </div>
                  <div style={{ ...styles.grid, gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
                    {dept.agents.map(agent => (
                      <div key={agent.id} style={styles.card}>
                        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{agent.name}</div>
                        <div style={{
                          fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10,
                          display: 'inline-block', padding: '2px 6px', borderRadius: 4,
                          background: `${DEPT_COLORS[deptView]}22`, color: DEPT_COLORS[deptView],
                        }}>{agent.role}</div>
                        <div style={{ fontSize: 12, color: '#8892a8' }}>
                          <strong>Current task:</strong> {agent.task}
                        </div>
                        <div style={{ fontSize: 11, color: '#5a6478', marginTop: 8 }}>
                          Status: <span style={{ color: agent.status === 'active' ? '#10b981' : '#5a6478' }}>{agent.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {dept.output.length > 0 && (
                    <div style={styles.card}>
                      <div style={styles.sectionTitle}>Latest Output</div>
                      {dept.output.slice(-3).map((o, i) => (
                        <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid rgba(42,53,80,0.3)', fontSize: 12, color: '#8892a8' }}>
                          <strong style={{ color: '#e8ecf4' }}>{o.agent}</strong> — {o.type} ({timeAgo(o.timestamp)})
                        </div>
                      ))}
                    </div>
                  )}
                </>
              );
            })()}
          </>
        )}

        {/* ── LEADS ── */}
        {view === 'leads' && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>Lead Scoring Board</h2>
              <button style={{ ...styles.btn, marginLeft: 'auto', border: '1px solid rgba(245,158,11,0.4)', color: '#f59e0b' }} onClick={handleAddTestLead}>⚠ Add Test Lead (sandbox only)</button>
            </div>

            <div style={{ ...styles.grid, gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 16 }}>
              <KpiCard label="Hot Leads (7-9)" value={leads.filter(l => classifyLead(l.score) === 'hot').length} accent="#ef4444" />
              <KpiCard label="Warm Leads (4-6)" value={leads.filter(l => classifyLead(l.score) === 'warm').length} accent="#f59e0b" />
              <KpiCard label="Cold Leads (1-3)" value={leads.filter(l => classifyLead(l.score) === 'cold').length} accent="#60a5fa" />
            </div>

            <div style={{ ...styles.card, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr>
                    {['Lead', 'Score', 'Tier', 'Rationale', 'Assigned To', 'Flags'].map(h => (
                      <th key={h} style={{
                        textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #2a3550',
                        color: '#5a6478', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500,
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...leads].sort((a, b) => b.score - a.score).map(l => <LeadRow key={l.id} lead={l} />)}
                </tbody>
              </table>
            </div>

            <div style={{ ...styles.card, fontSize: 12, color: '#8892a8', lineHeight: 1.5 }}>
              <strong>Scoring: 1-9 scale (0 and 10 not used)</strong><br />
              <span style={{ color: '#ef4444', fontWeight: 600 }}>Hot (7-8-9):</span> High likelihood. Expedited to Closer-Prime.<br />
              <span style={{ color: '#f59e0b', fontWeight: 600 }}>Warm (4-5-6):</span> Moderate interest. Nurtured by Nurture-Agent.<br />
              <span style={{ color: '#60a5fa', fontWeight: 600 }}>Cold (1-2-3):</span> Low current likelihood. Worked by Conversion-Spec.<br />
              Every lead has a written rationale. Score changes are flagged.
            </div>
          </>
        )}

        {/* ── DATA LOOP ── */}
        {view === 'data-loop' && (
          <>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Continuous Data Loop</h2>

            <div style={styles.card}>
              <div style={styles.sectionTitle}>The Never-Ending Improvement Cycle</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, flexWrap: 'wrap', padding: '16px 0' }}>
                {[
                  { name: 'Marketing', sub: 'Research & Strategy', color: '#06b6d4' },
                  { name: 'Promotions', sub: 'Execute & Attract', color: '#f59e0b' },
                  { name: 'Sales', sub: 'Convert & Close', color: '#10b981' },
                  { name: 'Acquisitions', sub: 'Analyze & Score', color: '#ec4899' },
                  { name: 'Marketing', sub: 'Adjust & Improve', color: '#06b6d4' },
                ].map((node, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <span style={{ color: '#5a6478', fontSize: 20, padding: '0 6px' }}>→</span>}
                    <div style={{
                      padding: '10px 16px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                      textAlign: 'center', background: `${node.color}22`, color: node.color,
                    }}>
                      {node.name}<br /><span style={{ fontSize: 9, opacity: 0.7 }}>{node.sub}</span>
                    </div>
                  </React.Fragment>
                ))}
              </div>
              <div style={{ textAlign: 'center', fontSize: 11, color: '#5a6478', marginTop: 8 }}>
                Cycle #{state.cycleCount} complete. Each loop compounds improvements across all departments.
              </div>
            </div>

            <div style={{ ...styles.grid, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
              <div style={styles.card}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: '#06b6d4' }}>Marketing → Promotions</div>
                <div style={{ fontSize: 12, color: '#8892a8' }}>
                  {state.dataLoop.marketingToPromo.length} briefs sent.
                  Latest: keyword targets, audience segments, content recommendations.
                </div>
              </div>
              <div style={styles.card}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: '#f59e0b' }}>Promotions → Sales</div>
                <div style={{ fontSize: 12, color: '#8892a8' }}>
                  {state.dataLoop.promoToSales.length} intel packages sent.
                  Latest: campaign strategy, messaging angles, promo performance.
                </div>
              </div>
              <div style={styles.card}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: '#10b981' }}>Sales → Acquisitions</div>
                <div style={{ fontSize: 12, color: '#8892a8' }}>
                  {state.dataLoop.salesToAcq.length} reports sent.
                  Latest: pipeline status, conversion data, objection patterns.
                </div>
              </div>
              <div style={styles.card}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: '#ec4899' }}>Acquisitions → Marketing</div>
                <div style={{ fontSize: 12, color: '#8892a8' }}>
                  {state.dataLoop.acqToMarketing.length} feedback packets sent.
                  Latest: what works, what fails, channel effectiveness, lead sources.
                </div>
              </div>
            </div>
          </>
        )}

        {/* ── DAILY REPORT ── */}
        {view === 'daily-report' && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>SparkPrep Daily Report</h2>
              <button style={{ ...styles.btn, marginLeft: 'auto' }} onClick={() => {
                const data = exportData();
                const blob = new Blob([data], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = `sparkprep-data-${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
              }}>Export Data (JSON)</button>
            </div>

            {report ? (
              <>
                <div style={{ fontSize: 11, color: '#5a6478', fontFamily: "'JetBrains Mono', monospace", marginBottom: 14 }}>
                  Report generated: {new Date(report.timestamp).toLocaleString()}
                </div>

                <div style={{ ...styles.grid, gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
                  <KpiCard label="Site Visits (MTD)" value={report.metrics.siteVisits.mtd} accent="#10b981" />
                  <KpiCard label="Total Leads" value={report.pipeline.total} accent="#8b5cf6" />
                  <KpiCard label="Hot / Warm / Cold" value={`${report.pipeline.hot}/${report.pipeline.warm}/${report.pipeline.cold}`} accent="#ef4444" />
                  <KpiCard label="Conversions" value={report.pipeline.converted} accent="#f59e0b" />
                </div>

                <div style={styles.card}>
                  <div style={styles.sectionTitle}>Department Reports</div>
                  {Object.entries(report.departments).map(([key, dept]) => (
                    <div key={key} style={{ padding: '10px 0', borderBottom: '1px solid rgba(42,53,80,0.4)' }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: DEPT_COLORS[key] || '#8892a8', marginBottom: 4 }}>
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </div>
                      <div style={{ fontSize: 12, color: '#8892a8', lineHeight: 1.5 }}>{dept.summary}</div>
                      <div style={{ fontSize: 12, color: '#e8ecf4', marginTop: 4 }}>{dept.topFinding}</div>
                      <div style={{
                        fontSize: 11, color: '#06b6d4', marginTop: 4, paddingLeft: 10,
                        borderLeft: '2px solid #06b6d4',
                      }}>Tweak: {dept.tweak}</div>
                    </div>
                  ))}
                </div>

                <div style={styles.card}>
                  <div style={styles.sectionTitle}>Overall Assessment</div>
                  <div style={{ fontSize: 12, color: '#e8ecf4', lineHeight: 1.5, fontWeight: 500 }}>
                    {report.overallAssessment}
                  </div>
                </div>
              </>
            ) : (
              <div style={{ ...styles.card, fontSize: 12, color: '#5a6478' }}>
                Report generating... The first report appears after the initial data loop cycle completes.
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}
