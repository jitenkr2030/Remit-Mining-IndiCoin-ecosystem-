import { apiClient } from './apiClient';

export class AgentService {
  async getNearbyAgents(latitude: number, longitude: number, radius: number) {
    const response = await apiClient.get('/agents/nearby', {
      params: { latitude, longitude, radius }
    });
    return response.data;
  }
}

export const agentService = new AgentService();