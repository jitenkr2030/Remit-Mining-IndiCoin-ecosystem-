import { apiClient } from './apiClient';
import { Transaction, PaginatedResponse } from '../types';

class TransactionService {
  async getTransactions(page: number = 1, limit: number = 20, type?: string): Promise<PaginatedResponse<Transaction>> {
    const params: any = { page, limit };
    if (type) params.type = type;

    const response = await apiClient.get<PaginatedResponse<Transaction>>('/transactions', { params });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch transactions');
    }

    return response.data!;
  }

  async getTransactionDetails(transactionId: string): Promise<Transaction> {
    const response = await apiClient.get<Transaction>(`/transactions/${transactionId}`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch transaction details');
    }

    return response.data!;
  }
}

export const transactionService = new TransactionService();
export default transactionService;