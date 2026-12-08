import { useState, useEffect, useCallback } from 'react';
import { getEngine } from './AgentEngine';

export function useAgentEngine() {
  const engine = getEngine();
  const [state, setState] = useState(engine.getState());

  useEffect(() => {
    engine.start();
    const unsub = engine.subscribe(setState);
    return () => {
      unsub();
    };
  }, [engine]);

  const addLead = useCallback((data) => engine.addLead(data), [engine]);
  const updateLeadSignals = useCallback((id, signals) => engine.updateLeadSignals(id, signals), [engine]);
  const getLeads = useCallback((tier) => engine.getLeads(tier), [engine]);
  const getActivityLog = useCallback((limit) => engine.getActivityLog(limit), [engine]);
  const getLatestReport = useCallback(() => engine.getLatestReport(), [engine]);
  const getFlags = useCallback(() => engine.getFlags(), [engine]);
  const exportData = useCallback(() => engine.exportData(), [engine]);
  const reset = useCallback(() => engine.reset(), [engine]);

  return {
    state,
    addLead,
    updateLeadSignals,
    getLeads,
    getActivityLog,
    getLatestReport,
    getFlags,
    exportData,
    reset,
    engine,
  };
}
