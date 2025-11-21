import { apiClient } from './apiClient';

export class InvestmentService {
  async getInvestments() {
    const response = await apiClient.get('/investments');
    return response.data;
  }
}

export const investmentService = new InvestmentService();