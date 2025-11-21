import { apiClient } from './apiClient';

export class BillPaymentService {
  async getBillPayments(page: number, limit: number) {
    const response = await apiClient.get('/bill-payments', {
      params: { page, limit }
    });
    return response.data;
  }

  async getBillers(category: string) {
    const response = await apiClient.get('/billers', {
      params: { category }
    });
    return response.data;
  }
}

export const billPaymentService = new BillPaymentService();