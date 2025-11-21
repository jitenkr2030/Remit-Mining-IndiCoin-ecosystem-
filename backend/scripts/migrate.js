require('dotenv').config();
const { query, getClient } = require('../config/database');
const { logger } = require('../utils/logger');

const migrationScript = `
-- =========================================
-- INDIREMIT DATABASE MIGRATION
-- =========================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================
-- CORE TABLES
-- =========================================

-- Users table with comprehensive user management
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    gender VARCHAR(10),
    role VARCHAR(20) NOT NULL DEFAULT 'sender', -- sender, receiver, merchant, agent, admin
    user_type VARCHAR(20) NOT NULL DEFAULT 'nri', -- nri, domestic
    country_code VARCHAR(3) NOT NULL,
    preferred_language VARCHAR(20) DEFAULT 'en',
    
    -- KYC Information
    kyc_status VARCHAR(20) DEFAULT 'pending', -- pending, verified, rejected
    kyc_level INTEGER DEFAULT 0, -- 0: basic, 1: verified, 2: enhanced
    aadhaar_number VARCHAR(12),
    pan_number VARCHAR(15),
    aadhaar_verified BOOLEAN DEFAULT FALSE,
    pan_verified BOOLEAN DEFAULT FALSE,
    
    -- Security
    biometric_enabled BOOLEAN DEFAULT FALSE,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    pin_hash VARCHAR(255),
    failed_login_attempts INTEGER DEFAULT 0,
    account_locked_until TIMESTAMP,
    last_login TIMESTAMP,
    
    -- Profile
    profile_picture_url TEXT,
    address JSONB, -- {street, city, state, country, pincode}
    emergency_contact JSONB, -- {name, phone, relationship}
    notification_preferences JSONB DEFAULT '{"sms": true, "email": true, "push": true, "whatsapp": false}',
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(255),
    verification_expires TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Beneficiaries table for saved recipients
CREATE TABLE beneficiaries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    bank_details JSONB, -- {bank_name, account_number, ifsc_code, bank_address}
    address JSONB, -- {street, city, state, country, pincode}
    relationship VARCHAR(50),
    is_verified BOOLEAN DEFAULT FALSE,
    verification_documents JSONB, -- array of document URLs
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- WALLET SYSTEM
-- =========================================

-- Wallets table for multi-wallet architecture
CREATE TABLE wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    wallet_type VARCHAR(20) NOT NULL, -- indicoin, inr, savings, insurance, investment
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    balance DECIMAL(20, 8) DEFAULT 0,
    reserved_balance DECIMAL(20, 8) DEFAULT 0,
    pending_balance DECIMAL(20, 8) DEFAULT 0,
    
    -- IndiCoin specific fields
    indicoin_address VARCHAR(50), -- for IndiCoin wallet
    public_key TEXT,
    private_key_hash VARCHAR(255), -- encrypted
    
    -- UPI Integration
    upi_id VARCHAR(50),
    vpa VARCHAR(50), -- Virtual Payment Address
    
    -- Wallet settings
    auto_split_enabled BOOLEAN DEFAULT FALSE,
    auto_split_config JSONB, -- {family_expenses: 40, savings: 30, insurance: 20, investments: 10}
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    is_frozen BOOLEAN DEFAULT FALSE,
    freeze_reason TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- TRANSACTION SYSTEM
-- =========================================

-- Transactions table for comprehensive transaction history
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_hash VARCHAR(100) UNIQUE,
    user_id UUID NOT NULL REFERENCES users(id),
    sender_wallet_id UUID NOT NULL REFERENCES wallets(id),
    recipient_wallet_id UUID REFERENCES wallets(id),
    beneficiary_id UUID REFERENCES beneficiaries(id),
    
    -- Transaction Details
    transaction_type VARCHAR(30) NOT NULL, -- send, receive, transfer, exchange, bill_payment, investment, insurance
    subtype VARCHAR(30), -- remit_international, remit_domestic, upi_transfer, crypto_transfer, etc.
    amount DECIMAL(20, 8) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    fees DECIMAL(20, 8) DEFAULT 0,
    total_amount DECIMAL(20, 8) NOT NULL,
    
    -- Exchange Rate
    exchange_rate DECIMAL(20, 8),
    exchange_rate_provider VARCHAR(50),
    rate_locked BOOLEAN DEFAULT FALSE,
    rate_lock_expires TIMESTAMP,
    
    -- Payment Rails
    payment_method VARCHAR(30), -- upi, imps, indicoin, neft, rtgs
    payment_rail_details JSONB, -- {upi_ref, imps_utr, indicoin_tx_hash, etc.}
    
    -- Status & Lifecycle
    status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending, processing, completed, failed, cancelled, refunded
    status_history JSONB, -- array of status changes with timestamps
    
    -- Remittance Details
    sender_country VARCHAR(3),
    recipient_country VARCHAR(3) DEFAULT 'IND',
    purpose_code VARCHAR(10), -- for regulatory compliance
    source_of_funds VARCHAR(50),
    
    -- Compliance
    compliance_status VARCHAR(20) DEFAULT 'pending',
    compliance_check_results JSONB,
    aml_screening_passed BOOLEAN DEFAULT FALSE,
    suspicious_activity_flag BOOLEAN DEFAULT FALSE,
    
    -- Quantum Fraud Detection
    fraud_score DECIMAL(3, 2), -- 0.00 to 1.00
    fraud_flags JSONB,
    risk_level VARCHAR(10) DEFAULT 'low', -- low, medium, high, critical
    
    -- Settlement
    settlement_status VARCHAR(20) DEFAULT 'pending',
    settlement_date TIMESTAMP,
    settlement_reference VARCHAR(100),
    
    -- References
    parent_transaction_id UUID REFERENCES transactions(id),
    related_bill_id UUID,
    related_investment_id UUID,
    related_insurance_id UUID,
    
    -- Additional Data
    notes TEXT,
    metadata JSONB, -- flexible field for additional data
    attachments JSONB, -- array of document URLs
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- Transaction Status History
CREATE TABLE transaction_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL,
    notes TEXT,
    changed_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- INVESTMENT SYSTEM
-- =========================================

-- Investment portfolios
CREATE TABLE investment_portfolios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    portfolio_name VARCHAR(100) NOT NULL,
    portfolio_type VARCHAR(30) NOT NULL, -- sip, digital_gold, goal_based, government_scheme
    risk_profile VARCHAR(20) NOT NULL DEFAULT 'moderate', -- conservative, moderate, aggressive
    total_invested DECIMAL(20, 8) DEFAULT 0,
    current_value DECIMAL(20, 8) DEFAULT 0,
    total_returns DECIMAL(20, 8) DEFAULT 0,
    returns_percentage DECIMAL(5, 2) DEFAULT 0,
    
    -- Goal-based investments
    goal_name VARCHAR(100),
    goal_amount DECIMAL(20, 8),
    target_date DATE,
    monthly_target DECIMAL(20, 8),
    
    -- Government schemes
    scheme_name VARCHAR(100),
    scheme_number VARCHAR(50),
    scheme_details JSONB,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SIP (Systematic Investment Plans)
CREATE TABLE sip_investments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    portfolio_id UUID NOT NULL REFERENCES investment_portfolios(id),
    
    -- SIP Details
    fund_name VARCHAR(200) NOT NULL,
    fund_house VARCHAR(100) NOT NULL,
    scheme_code VARCHAR(20),
    sip_amount DECIMAL(20, 8) NOT NULL,
    frequency VARCHAR(10) NOT NULL DEFAULT 'monthly', -- weekly, monthly, quarterly
    start_date DATE NOT NULL,
    end_date DATE,
    
    -- Current Status
    next_investment_date DATE,
    total_installments INTEGER,
    completed_installments INTEGER DEFAULT 0,
    skipped_installments INTEGER DEFAULT 0,
    
    -- Returns
    current_nav DECIMAL(10, 4),
    total_units DECIMAL(20, 8) DEFAULT 0,
    current_value DECIMAL(20, 8) DEFAULT 0,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    auto_debit_enabled BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Digital Gold investments
CREATE TABLE digital_gold_investments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    portfolio_id UUID NOT NULL REFERENCES investment_portfolios(id),
    
    -- Gold Details
    gold_type VARCHAR(20) NOT NULL DEFAULT '24k', -- 22k, 24k
    total_gold_grams DECIMAL(10, 4) DEFAULT 0,
    current_gold_price DECIMAL(10, 2),
    current_value DECIMAL(20, 8) DEFAULT 0,
    
    -- Storage
    storage_provider VARCHAR(50),
    storage_location VARCHAR(100),
    vault_address TEXT,
    
    -- Purity certificate
    purity_certificate_url TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Investment transactions
CREATE TABLE investment_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    investment_id UUID NOT NULL,
    investment_type VARCHAR(20) NOT NULL, -- sip, digital_gold, goal_based
    transaction_type VARCHAR(20) NOT NULL, -- investment, redemption, dividend, bonus
    amount DECIMAL(20, 8) NOT NULL,
    units DECIMAL(20, 8),
    nav DECIMAL(10, 4),
    total_value DECIMAL(20, 8),
    
    -- Fund specific data
    fund_name VARCHAR(200),
    scheme_name VARCHAR(200),
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending',
    processed_date DATE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- INSURANCE SYSTEM
-- =========================================

-- Insurance policies
CREATE TABLE insurance_policies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    policy_number VARCHAR(50) UNIQUE NOT NULL,
    policy_type VARCHAR(30) NOT NULL, -- health, life, accident, mobile, crop, cattle
    provider_name VARCHAR(100) NOT NULL,
    provider_policy_number VARCHAR(50),
    
    -- Coverage Details
    policy_name VARCHAR(200) NOT NULL,
    coverage_amount DECIMAL(20, 8) NOT NULL,
    premium_amount DECIMAL(20, 8) NOT NULL,
    premium_frequency VARCHAR(10) DEFAULT 'monthly', -- monthly, quarterly, yearly
    policy_start_date DATE NOT NULL,
    policy_end_date DATE NOT NULL,
    
    -- Insured Details
    primary_insured_name VARCHAR(100) NOT NULL,
    primary_insured_dob DATE,
    beneficiaries JSONB, -- array of beneficiary details
    
    -- Status
    status VARCHAR(20) DEFAULT 'active', -- active, lapsed, cancelled, claimed
    auto_debit_enabled BOOLEAN DEFAULT TRUE,
    next_premium_date DATE,
    
    -- Claims
    total_claims_made INTEGER DEFAULT 0,
    total_claims_amount DECIMAL(20, 8) DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insurance premium payments
CREATE TABLE insurance_premiums (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    policy_id UUID NOT NULL REFERENCES insurance_policies(id),
    premium_amount DECIMAL(20, 8) NOT NULL,
    due_date DATE NOT NULL,
    paid_date DATE,
    payment_status VARCHAR(20) DEFAULT 'pending', -- pending, paid, overdue, failed
    
    -- Payment details
    transaction_id UUID REFERENCES transactions(id),
    payment_method VARCHAR(30),
    payment_reference VARCHAR(100),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insurance claims
CREATE TABLE insurance_claims (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    policy_id UUID NOT NULL REFERENCES insurance_policies(id),
    claim_number VARCHAR(50) UNIQUE NOT NULL,
    claim_type VARCHAR(30) NOT NULL,
    claimed_amount DECIMAL(20, 8) NOT NULL,
    approved_amount DECIMAL(20, 8),
    
    -- Claim details
    incident_date DATE NOT NULL,
    claim_description TEXT NOT NULL,
    documents JSONB, -- array of document URLs
    
    -- Status tracking
    status VARCHAR(20) DEFAULT 'filed', -- filed, under_review, approved, rejected, settled
    review_notes TEXT,
    settlement_date DATE,
    settlement_reference VARCHAR(100),
    
    -- Medical (if applicable)
    hospital_name VARCHAR(200),
    medical_records JSONB,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- AGENT & MERCHANT SYSTEM
-- =========================================

-- Agents table for rural India network
CREATE TABLE agents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    
    -- Agent Details
    agent_code VARCHAR(20) UNIQUE NOT NULL,
    agent_name VARCHAR(200) NOT NULL,
    business_name VARCHAR(200),
    business_type VARCHAR(50), -- bank, post_office, retail_shop, pharmacy
    
    -- Location
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    address JSONB NOT NULL, -- {street, city, state, country, pincode, landmark}
    service_radius INTEGER DEFAULT 5000, -- meters
    
    -- Contact
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    whatsapp_number VARCHAR(20),
    
    -- Services
    services_offered JSONB NOT NULL, -- {cash_in: true, cash_out: true, bill_payments: true, etc.}
    supported_currencies JSONB, -- array of currency codes
    supported_payment_methods JSONB, -- {cash: true, card: false, upi: true}
    
    -- Business
    working_hours JSONB, -- {monday: "9:00-18:00", tuesday: "9:00-18:00", ...}
    commission_rates JSONB, -- {cash_in: 1.5, cash_out: 1.0, bill_payment: 0.5}
    
    -- Performance
    total_transactions INTEGER DEFAULT 0,
    total_volume DECIMAL(20, 8) DEFAULT 0,
    average_rating DECIMAL(3, 2) DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    verification_status VARCHAR(20) DEFAULT 'pending',
    verification_documents JSONB,
    
    -- Compliance
    license_number VARCHAR(50),
    license_expiry DATE,
    tax_id VARCHAR(20),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Agent transactions
CREATE TABLE agent_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL REFERENCES agents(id),
    customer_id UUID REFERENCES users(id),
    transaction_id UUID REFERENCES transactions(id),
    
    transaction_type VARCHAR(30) NOT NULL,
    amount DECIMAL(20, 8) NOT NULL,
    commission_earned DECIMAL(20, 8) DEFAULT 0,
    
    -- Service details
    service_provided VARCHAR(50),
    processing_time_minutes INTEGER,
    
    status VARCHAR(20) DEFAULT 'completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Agent reviews and ratings
CREATE TABLE agent_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL REFERENCES agents(id),
    user_id UUID NOT NULL REFERENCES users(id),
    transaction_id UUID REFERENCES transactions(id),
    
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    review_aspect VARCHAR(50), -- speed, service, location, etc.
    
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- BILL PAYMENT SYSTEM
-- =========================================

-- Bill categories
CREATE TABLE bill_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_name VARCHAR(50) NOT NULL,
    category_code VARCHAR(20) NOT NULL,
    icon_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bill providers
CREATE TABLE bill_providers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES bill_categories(id),
    provider_name VARCHAR(100) NOT NULL,
    provider_code VARCHAR(20) NOT NULL,
    logo_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- API configuration
    api_endpoint TEXT,
    api_key_required BOOLEAN DEFAULT TRUE,
    test_mode BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bill payment history
CREATE TABLE bill_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    provider_id UUID NOT NULL REFERENCES bill_providers(id),
    category_id UUID NOT NULL REFERENCES bill_categories(id),
    
    -- Customer details
    customer_number VARCHAR(50) NOT NULL,
    customer_name VARCHAR(200),
    customer_address TEXT,
    
    -- Bill details
    bill_amount DECIMAL(20, 8) NOT NULL,
    bill_date DATE,
    due_date DATE,
    bill_period VARCHAR(50),
    
    -- Payment details
    payment_amount DECIMAL(20, 8) NOT NULL,
    convenience_fee DECIMAL(20, 8) DEFAULT 0,
    total_amount DECIMAL(20, 8) NOT NULL,
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending', -- pending, paid, failed, refunded
    payment_reference VARCHAR(100),
    provider_reference VARCHAR(100),
    
    -- Auto-pay
    is_autopay BOOLEAN DEFAULT FALSE,
    autopay_frequency VARCHAR(10), -- monthly, quarterly, yearly
    next_autopay_date DATE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- GAMIFICATION SYSTEM
-- =========================================

-- User points and rewards
CREATE TABLE user_rewards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Points
    total_points INTEGER DEFAULT 0,
    lifetime_points INTEGER DEFAULT 0,
    points_redeemed INTEGER DEFAULT 0,
    
    -- Level system
    current_level INTEGER DEFAULT 1,
    level_progress INTEGER DEFAULT 0,
    level_name VARCHAR(50) DEFAULT 'Bronze',
    
    -- Badges and achievements
    badges JSONB DEFAULT '[]', -- array of earned badges
    achievements JSONB DEFAULT '[]', -- array of unlocked achievements
    
    -- Streaks
    transaction_streak INTEGER DEFAULT 0,
    savings_streak INTEGER DEFAULT 0,
    investment_streak INTEGER DEFAULT 0,
    
    -- Rankings
    regional_rank INTEGER,
    national_rank INTEGER,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Gamification events
CREATE TABLE gamification_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    event_type VARCHAR(30) NOT NULL, -- transaction, investment, bill_payment, quiz_completed, etc.
    event_data JSONB, -- additional event-specific data
    points_earned INTEGER DEFAULT 0,
    badge_earned VARCHAR(50),
    achievement_unlocked VARCHAR(100),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leaderboards
CREATE TABLE leaderboards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    leaderboard_type VARCHAR(30) NOT NULL, -- regional, national, village, investment, savings
    user_id UUID NOT NULL REFERENCES users(id),
    region VARCHAR(50),
    score INTEGER NOT NULL,
    rank_position INTEGER,
    
    period VARCHAR(20) NOT NULL, -- daily, weekly, monthly, yearly
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- NOTIFICATIONS & COMMUNICATION
-- =========================================

-- Notification templates
CREATE TABLE notification_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_name VARCHAR(100) NOT NULL,
    template_type VARCHAR(30) NOT NULL, -- sms, email, push, whatsapp
    language VARCHAR(10) DEFAULT 'en',
    subject VARCHAR(200),
    content TEXT NOT NULL,
    variables JSONB, -- array of variable names
    
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    
    -- Notification details
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(30) NOT NULL, -- transaction, investment, insurance, promotion, alert
    category VARCHAR(50),
    
    -- Delivery
    delivery_methods JSONB, -- {sms: false, email: true, push: true, whatsapp: false}
    delivery_status JSONB, -- delivery status for each method
    sent_at TIMESTAMP,
    
    -- Read status
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    
    -- Links
    action_url TEXT,
    action_text VARCHAR(50),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- COMPLIANCE & AUDIT
-- =========================================

-- Audit log for all sensitive operations
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50),
    resource_id UUID,
    
    -- Request details
    ip_address INET,
    user_agent TEXT,
    endpoint VARCHAR(200),
    method VARCHAR(10),
    
    -- Operation details
    old_values JSONB,
    new_values JSONB,
    
    -- Risk assessment
    risk_level VARCHAR(10) DEFAULT 'low',
    compliance_check BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Regulatory reporting
CREATE TABLE regulatory_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_type VARCHAR(50) NOT NULL, -- aml, ctf, rbi, monthly_volume
    report_period_start DATE NOT NULL,
    report_period_end DATE NOT NULL,
    report_data JSONB NOT NULL,
    
    -- Status
    status VARCHAR(20) DEFAULT 'generated',
    submitted_at TIMESTAMP,
    submission_reference VARCHAR(100),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- SETTINGS & CONFIGURATION
-- =========================================

-- System settings
CREATE TABLE system_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value JSONB NOT NULL,
    setting_type VARCHAR(20) NOT NULL, -- string, number, boolean, json
    description TEXT,
    
    is_public BOOLEAN DEFAULT FALSE, -- can be accessed by frontend
    is_sensitive BOOLEAN DEFAULT FALSE, -- requires admin access
    updated_by UUID REFERENCES users(id),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Exchange rates
CREATE TABLE exchange_rates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    base_currency VARCHAR(3) NOT NULL,
    target_currency VARCHAR(3) NOT NULL,
    rate DECIMAL(20, 8) NOT NULL,
    rate_provider VARCHAR(50) NOT NULL,
    
    -- Rate metadata
    rate_timestamp TIMESTAMP NOT NULL,
    is_mid_rate BOOLEAN DEFAULT TRUE,
    bid_rate DECIMAL(20, 8),
    ask_rate DECIMAL(20, 8),
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- INDEXES FOR PERFORMANCE
-- =========================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_kyc_status ON users(kyc_status);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Wallets indexes
CREATE INDEX idx_wallets_user_id ON wallets(user_id);
CREATE INDEX idx_wallets_type ON wallets(wallet_type);
CREATE INDEX idx_wallets_indicoin_address ON wallets(indicoin_address);
CREATE INDEX idx_wallets_upi_id ON wallets(upi_id);

-- Transactions indexes
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_hash ON transactions(transaction_hash);
CREATE INDEX idx_transactions_type ON transactions(transaction_type);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);
CREATE INDEX idx_transactions_amount ON transactions(amount);
CREATE INDEX idx_transactions_sender_wallet ON transactions(sender_wallet_id);
CREATE INDEX idx_transactions_recipient_wallet ON transactions(recipient_wallet_id);

-- Investments indexes
CREATE INDEX idx_investment_portfolios_user_id ON investment_portfolios(user_id);
CREATE INDEX idx_sip_investments_user_id ON sip_investments(user_id);
CREATE INDEX idx_digital_gold_user_id ON digital_gold_investments(user_id);
CREATE INDEX idx_investment_transactions_investment_id ON investment_transactions(investment_id);

-- Insurance indexes
CREATE INDEX idx_insurance_policies_user_id ON insurance_policies(user_id);
CREATE INDEX idx_insurance_policies_number ON insurance_policies(policy_number);
CREATE INDEX idx_insurance_policies_type ON insurance_policies(policy_type);
CREATE INDEX idx_insurance_claims_policy_id ON insurance_claims(policy_id);

-- Agents indexes
CREATE INDEX idx_agents_location ON agents(latitude, longitude);
CREATE INDEX idx_agents_active ON agents(is_active);
CREATE INDEX idx_agents_code ON agents(agent_code);
CREATE INDEX idx_agent_transactions_agent_id ON agent_transactions(agent_id);

-- Notifications indexes
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_read ON notifications(is_read);

-- Audit logs indexes
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- =========================================
-- TRIGGERS FOR AUTO-UPDATING TIMESTAMPS
-- =========================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS \$\$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
\$\$ language 'plpgsql';

-- Apply trigger to all tables with updated_at column
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_wallets_updated_at BEFORE UPDATE ON wallets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_investment_portfolios_updated_at BEFORE UPDATE ON investment_portfolios FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sip_investments_updated_at BEFORE UPDATE ON sip_investments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_digital_gold_updated_at BEFORE UPDATE ON digital_gold_investments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_insurance_policies_updated_at BEFORE UPDATE ON insurance_policies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_insurance_claims_updated_at BEFORE UPDATE ON insurance_claims FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_agents_updated_at BEFORE UPDATE ON agents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bill_payments_updated_at BEFORE UPDATE ON bill_payments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_rewards_updated_at BEFORE UPDATE ON user_rewards FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_system_settings_updated_at BEFORE UPDATE ON system_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =========================================
-- INITIAL DATA INSERTS
-- =========================================

-- Insert default bill categories
INSERT INTO bill_categories (category_name, category_code, icon_url, sort_order) VALUES
('Electricity', 'electricity', '/icons/electricity.svg', 1),
('Water', 'water', '/icons/water.svg', 2),
('Mobile Recharge', 'mobile', '/icons/mobile.svg', 3),
('DTH', 'dth', '/icons/dth.svg', 4),
('Gas', 'gas', '/icons/gas.svg', 5),
('Cable TV', 'cable', '/icons/cable.svg', 6),
('Insurance', 'insurance', '/icons/insurance.svg', 7),
('Education', 'education', '/icons/education.svg', 8),
('Loan EMI', 'loan', '/icons/loan.svg', 9);

-- Insert exchange rates (initial data)
INSERT INTO exchange_rates (base_currency, target_currency, rate, rate_provider, rate_timestamp) VALUES
('USD', 'INR', 83.25, 'exchangerate_api', CURRENT_TIMESTAMP),
('EUR', 'INR', 89.50, 'exchangerate_api', CURRENT_TIMESTAMP),
('GBP', 'INR', 103.75, 'exchangerate_api', CURRENT_TIMESTAMP),
('CAD', 'INR', 61.00, 'exchangerate_api', CURRENT_TIMESTAMP),
('AUD', 'INR', 55.25, 'exchangerate_api', CURRENT_TIMESTAMP);

-- Insert system settings
INSERT INTO system_settings (setting_key, setting_value, setting_type, description, is_public) VALUES
('app_version', '"1.0.0"', 'string', 'Current application version', true),
('maintenance_mode', 'false', 'boolean', 'Maintenance mode status', true),
('max_daily_transfer_limit', '250000', 'number', 'Maximum daily transfer limit in INR', false),
('kyc_required_for_transaction', 'true', 'boolean', 'KYC requirement for transactions', false),
('enable_fraud_detection', 'true', 'boolean', 'Enable quantum fraud detection', false),
('exchange_rate_refresh_interval', '300', 'number', 'Exchange rate refresh interval in seconds', false),
('sms_verification_required', 'true', 'boolean', 'SMS verification requirement', true),
('email_verification_required', 'true', 'boolean', 'Email verification requirement', true),
('multi_language_enabled', 'true', 'boolean', 'Multi-language support status', true),
('supported_languages', '["en", "hi", "bhojpuri", "ta", "te", "kn", "bn", "mr"]', 'json', 'Supported languages list', true);

-- =========================================
-- MIGRATION COMPLETE
-- =========================================

SELECT 'IndiRemit database migration completed successfully!' as status;
`;

async function runMigration() {
  const client = await getClient();
  
  try {
    logger.info('Starting IndiRemit database migration...');
    
    await client.query('BEGIN');
    await client.query(migrationScript);
    await client.query('COMMIT');
    
    logger.info('✅ IndiRemit database migration completed successfully!');
    console.log('\n🎉 Database migration completed!');
    console.log('📊 Database schema includes:');
    console.log('   • User management with KYC');
    console.log('   • Multi-wallet system');
    console.log('   • Transaction processing');
    console.log('   • Investment portfolios');
    console.log('   • Insurance policies');
    console.log('   • Agent network');
    console.log('   • Bill payment system');
    console.log('   • Gamification');
    console.log('   • Compliance & audit');
    
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('Migration failed:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run migration if called directly
if (require.main === module) {
  runMigration()
    .then(() => process.exit(0))
    .catch((error) => {
      logger.error('Migration failed:', error);
      process.exit(1);
    });
}

module.exports = { runMigration };