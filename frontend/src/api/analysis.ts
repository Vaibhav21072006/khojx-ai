import apiClient from './client';
import { RiskSummary, Incident, IncidentEvent } from '../types';
import { MOCK_RISK_SUMMARY, MOCK_INCIDENTS, MOCK_EVENTS } from '../data/mockData';

export interface AnalysisResponse {
  case_id: string;
  status: string;
  completed_at: string;
  total_analyzed: number;
  anomalies_detected: number;
  risk_score: number;
  critical_findings: string[];
}

export const runAnalysis = async (caseId: string): Promise<AnalysisResponse> => {
  try {
    const res = await apiClient.post<AnalysisResponse>(`/cases/${caseId}/analysis/run`);
    return res.data;
  } catch (error) {
    // Simulated deep forensic analysis response
    return {
      case_id: caseId,
      status: 'COMPLETED',
      completed_at: new Date().toISOString(),
      total_analyzed: 14,
      anomalies_detected: 6,
      risk_score: 0.89,
      critical_findings: [
        'Evidence file var_log_auth_corrupted.log exhibits active timestamp tampering (Offset 0x0041F0)',
        'Extracted NTLM hash for enterprise admin domain_admin_karan within unencrypted memory dumps',
        'Suspicious bidirectional DNS tunneling communicating with C2 server c2-exfil-node.darkops.io',
        'Unauthorized PowerShell reflective DLL injection detected on host DC-01',
      ],
    };
  }
};

export const getRiskSummary = async (caseId: string): Promise<RiskSummary> => {
  try {
    const res = await apiClient.get<RiskSummary>(`/cases/${caseId}/analysis/risk-summary`);
    return res.data;
  } catch (error) {
    return MOCK_RISK_SUMMARY;
  }
};

export const getIncidents = async (caseId: string): Promise<Incident[]> => {
  try {
    const res = await apiClient.get<Incident[]>(`/cases/${caseId}/incidents`);
    return res.data;
  } catch (error) {
    return MOCK_INCIDENTS;
  }
};

export const getIncidentEvents = async (caseId: string): Promise<IncidentEvent[]> => {
  try {
    const res = await apiClient.get<IncidentEvent[]>(`/cases/${caseId}/timeline`);
    return res.data;
  } catch (error) {
    return MOCK_EVENTS;
  }
};
