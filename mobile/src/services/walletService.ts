import { apiClient } from './apiClient';
import { Wallet, IndiCoinWallet, INRWallet, SavingsWallet, InvestmentWallet, InsuranceWallet, Transaction, PaginatedResponse } from '../types';

interface CreateWalletResponse {
  wallet: Wallet;
  message: string;
}

interface TransferFundsRequest {
  fromWalletId: string;
  toWalletId: string;
  amount: number;
  currency: string;
  description?: string;
}

interface ExchangeCurrencyRequest {
  fromWalletId: string;
  toWalletId: string;
  amount: number;
  exchangeRate: number;
  currencyPair: string;
}

class WalletService {
  // Wallet management
  async getWallets(): Promise<Wallet[]> {
    const response = await apiClient.get<Wallet[]>('/wallets');
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch wallets');
    }

    return response.data!;
  }

  async createWallet(walletType: 'indicoin' | 'inr' | 'savings' | 'investment' | 'insurance'): Promise<Wallet> {
    const response = await apiClient.post<CreateWalletResponse>('/wallets', {
      wallet_type: walletType,
    });

    if (!response.success) {
      throw new Error(response.message || 'Failed to create wallet');
    }

    return response.data!.wallet;
  }

  async getWallet(walletId: string): Promise<Wallet> {
    const response = await apiClient.get<Wallet>(`/wallets/${walletId}`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch wallet');
    }

    return response.data!;
  }

  async updateWallet(walletId: string, updates: Partial<Wallet>): Promise<Wallet> {
    const response = await apiClient.patch<Wallet>(`/wallets/${walletId}`, updates);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to update wallet');
    }

    return response.data!;
  }

  async refreshBalance(walletId: string): Promise<Wallet> {
    const response = await apiClient.post<Wallet>(`/wallets/${walletId}/refresh-balance`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to refresh balance');
    }

    return response.data!;
  }

  async deleteWallet(walletId: string): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>(`/wallets/${walletId}`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete wallet');
    }

    return response.data!;
  }

  // Transaction management
  async getTransactionHistory(walletId: string, page: number = 1, limit: number = 20): Promise<PaginatedResponse<Transaction>> {
    const response = await apiClient.get<PaginatedResponse<Transaction>>(`/wallets/${walletId}/transactions`, {
      params: { page, limit },
    });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch transaction history');
    }

    return response.data!;
  }

  async getAllTransactions(page: number = 1, limit: number = 20, type?: string): Promise<PaginatedResponse<Transaction>> {
    const params: any = { page, limit };
    if (type) params.type = type;

    const response = await apiClient.get<PaginatedResponse<Transaction>>('/transactions', { params });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch transactions');
    }

    return response.data!;
  }

  async getTransaction(transactionId: string): Promise<Transaction> {
    const response = await apiClient.get<Transaction>(`/transactions/${transactionId}`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch transaction');
    }

    return response.data!;
  }

  // Fund transfers
  async transferFunds(request: TransferFundsRequest): Promise<Transaction> {
    const response = await apiClient.post<Transaction>('/transactions/transfer', request);
    
    if (!response.success) {
      throw new Error(response.message || 'Transfer failed');
    }

    return response.data!;
  }

  async exchangeCurrency(request: ExchangeCurrencyRequest): Promise<Transaction> {
    const response = await apiClient.post<Transaction>('/transactions/exchange', request);
    
    if (!response.success) {
      throw new Error(response.message || 'Exchange failed');
    }

    return response.data!;
  }

  // QR Code functionality
  async generateQRCode(walletId: string, amount?: number): Promise<string> {
    const params: any = {};
    if (amount) params.amount = amount;

    const response = await apiClient.post<{ qr_code: string }>(`/wallets/${walletId}/generate-qr`, params);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to generate QR code');
    }

    return response.data!.qr_code;
  }

  async scanQRCode(qrData: string): Promise<{
    wallet_address: string;
    amount?: number;
    currency: string;
    description?: string;
  }> {
    const response = await apiClient.post<{
      wallet_address: string;
      amount?: number;
      currency: string;
      description?: string;
    }>('/transactions/scan-qr', { qr_data: qrData });
    
    if (!response.success) {
      throw new Error(response.message || 'Invalid QR code');
    }

    return response.data!;
  }

  // Wallet-specific operations
  // IndiCoin Wallet
  async syncIndiCoinWallet(walletId: string): Promise<IndiCoinWallet> {
    const response = await apiClient.post<IndiCoinWallet>(`/wallets/${walletId}/sync-indicoin`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to sync IndiCoin wallet');
    }

    return response.data!;
  }

  async sendIndiCoin(walletId: string, toAddress: string, amount: string, gasLimit?: number): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(`/wallets/${walletId}/send-indicoin`, {
      to_address: toAddress,
      amount,
      gas_limit: gasLimit,
    });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to send IndiCoin');
    }

    return response.data!;
  }

  async getIndiCoinTransactions(walletId: string, page: number = 1, limit: number = 20): Promise<PaginatedResponse<Transaction>> {
    const response = await apiClient.get<PaginatedResponse<Transaction>>(`/wallets/${walletId}/indicoin-transactions`, {
      params: { page, limit },
    });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch IndiCoin transactions');
    }

    return response.data!;
  }

  // INR Wallet
  async addMoneyToINRWallet(walletId: string, amount: number, paymentMethod: string): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(`/wallets/${walletId}/add-money`, {
      amount,
      payment_method: paymentMethod,
    });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to add money');
    }

    return response.data!;
  }

  async withdrawMoneyFromINRWallet(walletId: string, amount: number, bankAccountId: string): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(`/wallets/${walletId}/withdraw-money`, {
      amount,
      bank_account_id: bankAccountId,
    });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to withdraw money');
    }

    return response.data!;
  }

  // Savings Wallet
  async setSavingsGoal(walletId: string, goalAmount: number, targetDate: string): Promise<SavingsWallet> {
    const response = await apiClient.patch<SavingsWallet>(`/wallets/${walletId}/savings-goal`, {
      savings_goal: goalAmount,
      target_date: targetDate,
    });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to set savings goal');
    }

    return response.data!;
  }

  async getSavingsProgress(walletId: string): Promise<{
    current_amount: number;
    goal_amount: number;
    progress_percentage: number;
    days_remaining: number;
    recommended_monthly: number;
  }> {
    const response = await apiClient.get<{
      current_amount: number;
      goal_amount: number;
      progress_percentage: number;
      days_remaining: number;
      recommended_monthly: number;
    }>(`/wallets/${walletId}/savings-progress`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch savings progress');
    }

    return response.data!;
  }

  // Investment Wallet
  async investAmount(walletId: string, amount: number, investmentType: string, schemeId?: string): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(`/wallets/${walletId}/invest`, {
      amount,
      investment_type: investmentType,
      scheme_id: schemeId,
    });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to invest amount');
    }

    return response.data!;
  }

  async redeemInvestment(walletId: string, amount: number, investmentId: string): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(`/wallets/${walletId}/redeem`, {
      amount,
      investment_id: investmentId,
    });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to redeem investment');
    }

    return response.data!;
  }

  // Insurance Wallet
  async purchaseInsurance(walletId: string, policyData: any): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(`/wallets/${walletId}/purchase-insurance`, policyData);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to purchase insurance');
    }

    return response.data!;
  }

  async fileInsuranceClaim(walletId: string, claimData: any): Promise<{ claim_id: string; message: string }> {
    const response = await apiClient.post<{ claim_id: string; message: string }>(`/wallets/${walletId}/file-claim`, claimData);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to file insurance claim');
    }

    return response.data!;
  }

  // Analytics and insights
  async getWalletAnalytics(walletId: string, period: 'week' | 'month' | 'year' = 'month'): Promise<{
    total_income: number;
    total_expense: number;
    net_flow: number;
    transaction_count: number;
    average_transaction: number;
    category_breakdown: Record<string, number>;
    daily_trends: { date: string; income: number; expense: number }[];
  }> {
    const response = await apiClient.get<{
      total_income: number;
      total_expense: number;
      net_flow: number;
      transaction_count: number;
      average_transaction: number;
      category_breakdown: Record<string, number>;
      daily_trends: { date: string; income: number; expense: number }[];
    }>(`/wallets/${walletId}/analytics`, {
      params: { period },
    });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch wallet analytics');
    }

    return response.data!;
  }

  async getPortfolioOverview(): Promise<{
    total_value: number;
    total_invested: number;
    total_returns: number;
    returns_percentage: number;
    allocation: Record<string, { value: number; percentage: number }>;
  }> {
    const response = await apiClient.get<{
      total_value: number;
      total_invested: number;
      total_returns: number;
      returns_percentage: number;
      allocation: Record<string, { value: number; percentage: number }>;
    }>('/wallets/portfolio-overview');
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch portfolio overview');
    }

    return response.data!;
  }
}

export const walletService = new WalletService();
export default walletService;