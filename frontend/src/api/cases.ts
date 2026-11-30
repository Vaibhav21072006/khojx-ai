import apiClient from './client';
import { Case } from '../types';
import { MOCK_CASES } from '../data/mockData';

// Local storage cache for dynamic updates during hackathon presentation
let casesStore: Case[] = [...MOCK_CASES];

export const getCases = async (): Promise<Case[]> => {
  try {
    const res = await apiClient.get<Case[]>('/cases');
    if (res.data && Array.isArray(res.data) && res.data.length > 0) {
      casesStore = res.data;
      return res.data;
    }
    return casesStore;
  } catch (error) {
    return casesStore;
  }
};

export const getCase = async (id: string): Promise<Case | undefined> => {
  try {
    const res = await apiClient.get<Case>(`/cases/${id}`);
    return res.data;
  } catch (error) {
    const found = casesStore.find((c) => c.id === id);
    return found || casesStore[0];
  }
};

export interface CreateCaseDTO {
  title: string;
  description: string;
  investigator: string;
  status?: 'OPEN' | 'IN_PROGRESS' | 'CLOSED';
}

export const createCase = async (data: CreateCaseDTO): Promise<Case> => {
  try {
    const res = await apiClient.post<Case>('/cases', data);
    casesStore.unshift(res.data);
    return res.data;
  } catch (error) {
    const newCase: Case = {
      id: `CASE-2024-${String(Math.floor(100 + Math.random() * 900))}`,
      title: data.title,
      description: data.description,
      investigator: data.investigator || 'Current Investigator',
      created_at: new Date().toISOString(),
      status: data.status || 'OPEN',
      evidence_count: 0,
      high_risk_count: 0,
    };
    casesStore.unshift(newCase);
    return newCase;
  }
};

export const updateCase = async (id: string, data: Partial<Case>): Promise<Case> => {
  try {
    const res = await apiClient.patch<Case>(`/cases/${id}`, data);
    return res.data;
  } catch (error) {
    const idx = casesStore.findIndex((c) => c.id === id);
    if (idx !== -1) {
      casesStore[idx] = { ...casesStore[idx], ...data };
      return casesStore[idx];
    }
    throw new Error('Case not found');
  }
};
