export interface Evidence {
  id: string;
  filename: string;
  file_type: string;
  source: 'AUTH_LOG' | 'ENDPOINT' | 'NETWORK' | 'CLOUD_AUDIT' | 'MEMORY_DUMP' | string;
  sha256_hash: string;
  is_tampered: boolean;
  risk_score: number; // 0 to 1
  nlp_entities: {
    ips?: string[];
    users?: string[];
    domains?: string[];
    files?: string[];
    timestamps?: string[];
    commands?: string[];
    hashes?: string[];
    cves?: string[];
    [key: string]: unknown;
  };
  uploaded_by: string;
  uploaded_at: string;
  case_id: string;
  content_preview?: string;
  file_size_bytes?: number;
}

export interface Case {
  id: string;
  title: string;
  description: string;
  investigator: string;
  created_at: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'CLOSED';
  evidence_count?: number;
  high_risk_count?: number;
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: string;
  case_id: string;
  created_at: string;
}

export interface IncidentEvent {
  id: string;
  incident_id: string;
  event_type: string;
  description: string;
  timestamp: string;
  evidence_ids: string[];
  actor: string;
  target: string;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  mitre_technique?: string;
  mitre_id?: string;
  details?: Record<string, string | number | boolean | null | undefined>;
}

export type GraphNodeType = 'EVIDENCE' | 'USER' | 'IP_ADDRESS' | 'DEVICE' | 'INCIDENT';

export interface GraphNode {
  id: string;
  label: string;
  type: GraphNodeType;
  risk_score: number;
  metadata?: Record<string, unknown>;
}

export interface GraphEdge {
  source: string;
  target: string;
  relationship: string;
  weight?: number;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface ChatMessage {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  evidence_refs?: string[];
  timestamp: string;
  suggested_actions?: string[];
}

export interface AnomalyResult {
  evidence_id: string;
  anomaly_score: number;
  is_anomaly: boolean;
  reason?: string;
}

export interface SuspiciousEntity {
  name: string;
  type: string;
  risk_score: number;
  occurrence_count: number;
}

export interface RiskSummary {
  total_evidence: number;
  high_risk_count: number;
  medium_risk_count: number;
  low_risk_count: number;
  top_suspicious_entities: SuspiciousEntity[];
}

export interface CaseSummaryResponse {
  case_id: string;
  title: string;
  summary: string;
  investigator: string;
  status: string;
  key_findings: string[];
  recommended_actions: string[];
  threat_actors: string[];
  confidence_score: number;
}
