import apiClient from './client';
import { GraphData } from '../types';
import { MOCK_GRAPH_DATA } from '../data/mockData';

export const getGraphData = async (caseId: string): Promise<GraphData> => {
  try {
    const res = await apiClient.get<GraphData>(`/cases/${caseId}/graph`);
    if (res.data && res.data.nodes && res.data.nodes.length > 0) {
      return res.data;
    }
    return MOCK_GRAPH_DATA;
  } catch (error) {
    return MOCK_GRAPH_DATA;
  }
};
