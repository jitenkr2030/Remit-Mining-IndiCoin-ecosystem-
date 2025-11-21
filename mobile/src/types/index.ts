// User & Authentication Types
export interface User {
  id: string;
  email: string;
  phone: string;
  first_name: string;
  last_name: string;
  role: 'sender' | 'receiver' | 'agent' | 'admin';
  user_type: 'nri' | 'resident' | 'agent';
  country_code: string;
  preferred_language: string;
  is_kyc_verified: boolean;
  kyc_status: 'pending' | 'verified' | 'rejected';
  created_at: string;
  updated_at: string;
  profile_image?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  address?: Address;
  pan_number?: string;
  aadhar_number?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  lastLoginTime: string | null;
}

// Wallet Types
export interface Wallet {
  id: string;
  user_id: string;
  wallet_type: 'indicoin' | 'inr' | 'savings' | 'investment' | 'insurance';
  balance: number;
  currency: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  transaction_history: Transaction[];
}

export interface IndiCoinWallet extends Wallet {
  wallet_type: 'indicoin';
  indi_coin_balance: string; // Wei value
  public_key: string;
  private_key_encrypted: string;
  last_sync_time: string;
}

export interface INRWallet extends Wallet {
  wallet_type: 'inr';
  available_balance: number;
  blocked_balance: number;
  daily_limit: number;
  monthly_limit: number;
  daily_transferred: number;
  monthly_transferred: number;
}

export interface SavingsWallet extends Wallet {
  wallet_type: 'savings';
  savings_goal?: number;
  savings_progress: number;
  interest_rate: number;
  last_interest_calculation: string;
}

export interface InvestmentWallet extends Wallet {
  wallet_type: 'investment';
  portfolio_value: number;
  total_invested: number;
  gains_losses: number;
  sip_ongoing: number;
  digital_gold_balance: number;
}

export interface InsuranceWallet extends Wallet {
  wallet_type: 'insurance';
  active_policies: InsurancePolicy[];
  total_coverage: number;
  premium_paid: number;
  claims_made: number;
  claims_pending: number;
}

// Transaction Types
export interface Transaction {
  id: string;
  wallet_id: string;
  transaction_type: 'send' | 'receive' | 'transfer' | 'exchange' | 'investment' | 'insurance' | 'bill_payment' | 'remittance';
  amount: number;
  currency: string;
  fee: number;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  description: string;
  created_at: string;
  updated_at: string;
  reference_id: string;
  metadata?: Record<string, any>;
  recipient_id?: string;
  sender_id?: string;
}

export interface RemittanceTransaction extends Transaction {
  transaction_type: 'remittance';
  remittance_type: 'international' | 'domestic';
  sender_country: string;
  receiver_country: string;
  sender_details: RemittanceSender;
  receiver_details: RemittanceReceiver;
  exchange_rate: number;
  amount_sent: number;
  amount_received: number;
  sending_currency: string;
  receiving_currency: string;
  purpose_code: string;
  source_of_funds: string;
}

export interface RemittanceSender {
  name: string;
  address: string;
  phone: string;
  id_type: string;
  id_number: string;
}

export interface RemittanceReceiver {
  name: string;
  address: string;
  phone: string;
  bank_name?: string;
  account_number?: string;
  ifsc_code?: string;
  mobile_wallet?: string;
  payout_method: 'bank_transfer' | 'cash_pickup' | 'mobile_wallet' | 'home_delivery';
}

// Investment Types
export interface Investment {
  id: string;
  user_id: string;
  investment_type: 'sip' | 'digital_gold' | 'mutual_fund' | 'fixed_deposit' | 'ulip' | 'bonds';
  name: string;
  amount: number;
  current_value: number;
  total_returns: number;
  returns_percentage: number;
  start_date: string;
  maturity_date?: string;
  status: 'active' | 'matured' | 'cancelled';
  monthly_contribution?: number;
  frequency?: 'monthly' | 'quarterly' | 'yearly';
  target_amount?: number;
  gold_purchase?: DigitalGoldPurchase[];
}

export interface DigitalGoldPurchase {
  id: string;
  amount: number;
  gold_quantity: number;
  price_per_gram: number;
  purchase_date: string;
  storage_provider: 'safe' | 'bank_locker';
  certificate_number?: string;
}

export interface SIP {
  id: string;
  investment_id: string;
  scheme_name: string;
  scheme_code: string;
  amc_name: string;
  monthly_amount: number;
  start_date: string;
  end_date?: string;
  next_due_date: string;
  total_installments: number;
  completed_installments: number;
  nav: number;
  units: number;
  current_value: number;
  total_invested: number;
  gains_losses: number;
}

// Insurance Types
export interface InsurancePolicy {
  id: string;
  user_id: string;
  policy_type: 'life' | 'health' | 'travel' | 'motor' | 'home';
  policy_name: string;
  insurance_company: string;
  policy_number: string;
  sum_insured: number;
  premium_amount: number;
  premium_frequency: 'monthly' | 'quarterly' | 'yearly';
  start_date: string;
  end_date: string;
  next_premium_date: string;
  status: 'active' | 'lapsed' | 'claimed' | 'surrendered';
  beneficiaries: Beneficiary[];
  coverage_details: string;
}

export interface Beneficiary {
  id: string;
  name: string;
  relationship: string;
  percentage: number;
  contact_info: string;
}

export interface InsuranceClaim {
  id: string;
  policy_id: string;
  claim_type: string;
  amount: number;
  claim_date: string;
  status: 'pending' | 'approved' | 'rejected' | 'settled';
  documents_required: string[];
  documents_submitted: string[];
  settlement_date?: string;
  settlement_amount?: number;
}

// Agent Network Types
export interface Agent {
  id: string;
  agent_code: string;
  name: string;
  phone: string;
  email: string;
  address: Address;
  location: {
    latitude: number;
    longitude: number;
  };
  services: string[];
  languages: string[];
  operating_hours: OperatingHours;
  rating: number;
  total_reviews: number;
  is_verified: boolean;
  verification_date?: string;
  commission_rate: number;
  total_transactions: number;
  status: 'active' | 'inactive' | 'suspended';
}

export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  landmark?: string;
}

export interface OperatingHours {
  monday: { open: string; close: string; is_open: boolean };
  tuesday: { open: string; close: string; is_open: boolean };
  wednesday: { open: string; close: string; is_open: boolean };
  thursday: { open: string; close: string; is_open: boolean };
  friday: { open: string; close: string; is_open: boolean };
  saturday: { open: string; close: string; is_open: boolean };
  sunday: { open: string; close: string; is_open: boolean };
}

// Bill Payment Types
export interface BillPayment {
  id: string;
  user_id: string;
  biller_id: string;
  biller_name: string;
  category: 'electricity' | 'water' | 'gas' | 'mobile' | 'internet' | 'credit_card' | 'loan' | 'insurance' | 'tax';
  account_number: string;
  amount: number;
  due_date: string;
  payment_date: string;
  status: 'pending' | 'paid' | 'failed' | 'cancelled';
  reference_id: string;
  receipt_url?: string;
  auto_pay_enabled: boolean;
  next_due_date?: string;
}

export interface BillBiller {
  id: string;
  name: string;
  category: string;
  logo_url: string;
  account_format: string;
  validation_regex: string;
  is_active: boolean;
  minimum_amount: number;
  maximum_amount: number;
  convenience_fee: number;
}

// Gamification Types
export interface GamificationProfile {
  id: string;
  user_id: string;
  level: number;
  total_points: number;
  available_points: number;
  total_transactions: number;
  total_remittances: number;
  total_investments: number;
  streak_days: number;
  last_activity_date: string;
  badges_earned: Badge[];
  achievements: Achievement[];
  referral_code: string;
  referred_by?: string;
  total_referrals: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'transaction' | 'remittance' | 'investment' | 'social' | 'streak';
  requirement_type: string;
  requirement_value: number;
  points_reward: number;
  earned_date: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  requirement: string;
  progress: number;
  target: number;
  is_completed: boolean;
  completed_date?: string;
  reward_points: number;
  category: string;
}

// Exchange Rate Types
export interface ExchangeRate {
  id: string;
  from_currency: string;
  to_currency: string;
  rate: number;
  last_updated: string;
  source: string;
}

export interface CurrencyConversion {
  from_amount: number;
  to_amount: number;
  exchange_rate: number;
  from_currency: string;
  to_currency: string;
  fee: number;
  total_amount: number;
}

// API Response Types
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  status_code: number;
}

export interface PaginatedResponse<T = any> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
  message?: string;
  error?: string;
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegistrationForm {
  email: string;
  phone: string;
  password: string;
  confirm_password: string;
  first_name: string;
  last_name: string;
  country_code: string;
  role: string;
  user_type: string;
  agreed_to_terms: boolean;
}

export interface OTPPerificationForm {
  email: string;
  phone: string;
  otp: string;
  verification_type: 'email' | 'phone';
}

export interface RemittanceForm {
  remittance_type: 'international' | 'domestic';
  amount: number;
  receiving_country: string;
  payout_method: string;
  purpose: string;
  source_of_funds: string;
  sender_details: Partial<RemittanceSender>;
  receiver_details: Partial<RemittanceReceiver>;
  exchange_rate_preference?: 'current' | 'lock_rate';
}

export interface InvestmentForm {
  investment_type: 'sip' | 'digital_gold' | 'mutual_fund';
  amount: number;
  frequency?: 'monthly' | 'quarterly' | 'yearly';
  scheme_name?: string;
  scheme_code?: string;
  amc_name?: string;
  target_amount?: number;
  duration_months?: number;
}

export interface InsuranceForm {
  policy_type: 'life' | 'health' | 'travel' | 'motor' | 'home';
  sum_insured: number;
  premium_frequency: 'monthly' | 'quarterly' | 'yearly';
  policy_term: number;
  policy_name: string;
  beneficiaries: Partial<Beneficiary>[];
}

// Navigation Types
export interface NavigationState {
  currentRoute: string;
  previousRoute?: string;
  navigationParams?: Record<string, any>;
}

export interface TabParamList {
  Home: undefined;
  Wallets: undefined;
  Remittance: undefined;
  Investments: undefined;
  More: undefined;
}

export interface StackParamList {
  Auth: undefined;
  Main: undefined;
  Login: undefined;
  Registration: undefined;
  OTPVerification: { email?: string; phone?: string; verification_type: 'email' | 'phone' };
  Home: undefined;
  Profile: undefined;
  WalletDetails: { walletType: string };
  TransactionDetails: { transactionId: string };
  RemittanceForm: { type: 'international' | 'domestic' };
  InvestmentDetails: { investmentId: string };
  InsuranceDetails: { policyId: string };
  AgentFinder: undefined;
  BillPayments: undefined;
  Settings: undefined;
  NotificationCenter: undefined;
  LanguageSelection: undefined;
  Support: undefined;
}

// Localization Types
export interface Language {
  code: string;
  name: string;
  native_name: string;
  flag: string;
  is_rtl: boolean;
}

export interface LocalizationStrings {
  [key: string]: string | LocalizationStrings;
}

// Error Types
export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
  user_message: string;
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

// Notification Types
export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  category: 'transaction' | 'remittance' | 'investment' | 'insurance' | 'system' | 'promotion';
  is_read: boolean;
  created_at: string;
  action_url?: string;
  metadata?: Record<string, any>;
}

// Theme Types
export interface Theme {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    border: string;
    divider: string;
    error: string;
    warning: string;
    success: string;
    info: string;
  };
  typography: {
    h1: any;
    h2: any;
    h3: any;
    h4: any;
    h5: any;
    body1: any;
    body2: any;
    caption: any;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  shadows: {
    sm: any;
    md: any;
    lg: any;
  };
}

export default {};