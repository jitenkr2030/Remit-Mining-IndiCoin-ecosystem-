import { apiClient } from './apiClient';

export class RemittanceService {
  async getExchangeRates(fromCurrency: string) {
    const response = await apiClient.get('/remittance/exchange-rates', {
      params: { from_currency: fromCurrency }
    });
    return response.data;
  }

  async sendRemittance(formData: any) {
    const response = await apiClient.post('/remittance/send', formData);
    return response.data;
  }

  async getRemittanceHistory(page: number, limit: number) {
    const response = await apiClient.get('/remittance/history', {
      params: { page, limit }
    });
    return response.data;
  }
}

export const remittanceService = new RemittanceService();