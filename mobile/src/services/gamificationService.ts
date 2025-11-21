import { apiClient } from './apiClient';

export class GamificationService {
  async getProfile() {
    const response = await apiClient.get('/gamification/profile');
    return response.data;
  }

  async redeemPoints(points: number) {
    const response = await apiClient.post('/gamification/redeem', { points });
    return response.data;
  }
}

export const gamificationService = new GamificationService();