const Joi = require('joi');
const { logger } = require('../utils/logger');

// Validation middleware factory
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error } = schema.validate(req[property], {
      abortEarly: false,
      allowUnknown: false,
      stripUnknown: true
    });

    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      
      logger.warn('Validation error:', {
        property,
        errors: error.details,
        data: req[property]
      });

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }

    next();
  };
};

// Common validation schemas
const commonSchemas = {
  // UUID validation
  uuid: Joi.string().uuid(),

  // Pagination
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sort: Joi.string().default('created_at'),
    order: Joi.string().valid('asc', 'desc').default('desc')
  }),

  // Date range
  dateRange: Joi.object({
    start_date: Joi.date().iso(),
    end_date: Joi.date().iso().greater(Joi.ref('start_date'))
  }),

  // Amount
  amount: Joi.number().precision(8).min(0),

  // Phone number (Indian format)
  phone: Joi.string().pattern(/^[+]?[91]?[6789]\d{9}$/).messages({
    'string.pattern.base': 'Please provide a valid Indian mobile number'
  }),

  // Email
  email: Joi.string().email().lowercase(),

  // Currency
  currency: Joi.string().valid('INR', 'USD', 'EUR', 'GBP', 'CAD', 'AUD').default('INR'),

  // Status
  status: Joi.string().valid('pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded')
};

// User validation schemas
const userSchemas = {
  register: Joi.object({
    email: commonSchemas.email.required(),
    phone: commonSchemas.phone.required(),
    password: Joi.string().min(8).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/).required()
      .messages({
        'string.min': 'Password must be at least 8 characters long',
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
      }),
    first_name: Joi.string().trim().min(2).max(50).required(),
    last_name: Joi.string().trim().min(2).max(50).required(),
    role: Joi.string().valid('sender', 'receiver', 'merchant', 'agent').default('sender'),
    user_type: Joi.string().valid('nri', 'domestic').default('nri'),
    country_code: Joi.string().length(3).required(),
    preferred_language: Joi.string().valid('en', 'hi', 'bho', 'ta', 'te', 'kn', 'bn', 'mr').default('en'),
    date_of_birth: Joi.date().iso().max('now'),
    gender: Joi.string().valid('male', 'female', 'other')
  }),

  login: Joi.object({
    email: commonSchemas.email,
    phone: commonSchemas.phone,
    password: Joi.string().required()
  }).xor('email', 'phone'),

  updateProfile: Joi.object({
    first_name: Joi.string().trim().min(2).max(50),
    last_name: Joi.string().trim().min(2).max(50),
    date_of_birth: Joi.date().iso().max('now'),
    gender: Joi.string().valid('male', 'female', 'other'),
    preferred_language: Joi.string().valid('en', 'hi', 'bho', 'ta', 'te', 'kn', 'bn', 'mr'),
    address: Joi.object({
      street: Joi.string().trim(),
      city: Joi.string().trim(),
      state: Joi.string().trim(),
      country: Joi.string().trim(),
      pincode: Joi.string().pattern(/^\d{6}$/)
    }),
    emergency_contact: Joi.object({
      name: Joi.string().trim(),
      phone: commonSchemas.phone,
      relationship: Joi.string().trim()
    }),
    notification_preferences: Joi.object({
      sms: Joi.boolean(),
      email: Joi.boolean(),
      push: Joi.boolean(),
      whatsapp: Joi.boolean()
    })
  }),

  kycUpdate: Joi.object({
    aadhaar_number: Joi.string().pattern(/^\d{12}$/).messages({
      'string.pattern.base': 'Please provide a valid 12-digit Aadhaar number'
    }),
    pan_number: Joi.string().pattern(/^[A-Z]{5}\d{4}[A-Z]{1}$/).messages({
      'string.pattern.base': 'Please provide a valid PAN number'
    })
  })
};

// Wallet validation schemas
const walletSchemas = {
  transfer: Joi.object({
    recipient_identifier: Joi.string().required(), // phone, email, or wallet address
    amount: commonSchemas.amount,
    currency: commonSchemas.currency.default('INR'),
    payment_method: Joi.string().valid('upi', 'imps', 'indicoin', 'neft', 'rtgs').required(),
    description: Joi.string().max(500),
    save_beneficiary: Joi.boolean().default(false),
    beneficiary_name: Joi.string().trim().when('save_beneficiary', {
      is: true,
      then: Joi.required()
    })
  }),

  createWallet: Joi.object({
    wallet_type: Joi.string().valid('indicoin', 'inr', 'savings', 'insurance', 'investment').required(),
    currency: commonSchemas.currency.default('INR')
  })
};

// Transaction validation schemas
const transactionSchemas = {
  create: Joi.object({
    sender_wallet_id: commonSchemas.uuid.required(),
    recipient_identifier: Joi.string().required(),
    amount: commonSchemas.amount.required(),
    currency: commonSchemas.currency.default('INR'),
    transaction_type: Joi.string().valid('send', 'receive', 'transfer', 'exchange', 'bill_payment', 'investment', 'insurance').required(),
    subtype: Joi.string(),
    payment_method: Joi.string().valid('upi', 'imps', 'indicoin', 'neft', 'rtgs'),
    exchange_rate: commonSchemas.amount,
    purpose_code: Joi.string().max(10),
    source_of_funds: Joi.string().max(50),
    notes: Joi.string().max(500)
  }),

  query: commonSchemas.pagination.keys({
    transaction_type: Joi.string(),
    status: commonSchemas.status,
    start_date: Joi.date().iso(),
    end_date: Joi.date().iso()
  })
};

// Investment validation schemas
const investmentSchemas = {
  createSIP: Joi.object({
    fund_name: Joi.string().trim().required(),
    fund_house: Joi.string().trim().required(),
    scheme_code: Joi.string().trim(),
    sip_amount: commonSchemas.amount.min(100).required(),
    frequency: Joi.string().valid('weekly', 'monthly', 'quarterly').default('monthly'),
    start_date: Joi.date().iso().required(),
    end_date: Joi.date().iso(),
    portfolio_name: Joi.string().trim().required(),
    goal_name: Joi.string().trim(),
    goal_amount: commonSchemas.amount,
    target_date: Joi.date().iso()
  }),

  createGoldInvestment: Joi.object({
    portfolio_name: Joi.string().trim().required(),
    gold_type: Joi.string().valid('22k', '24k').default('24k'),
    investment_amount: commonSchemas.amount.min(100).required()
  }),

  createGoal: Joi.object({
    goal_name: Joi.string().trim().required(),
    goal_amount: commonSchemas.amount.required(),
    target_date: Joi.date().iso().required(),
    monthly_target: commonSchemas.amount.min(100).required(),
    portfolio_type: Joi.string().valid('goal_based').default('goal_based')
  })
};

// Insurance validation schemas
const insuranceSchemas = {
  createPolicy: Joi.object({
    policy_type: Joi.string().valid('health', 'life', 'accident', 'mobile', 'crop', 'cattle').required(),
    provider_name: Joi.string().trim().required(),
    policy_name: Joi.string().trim().required(),
    coverage_amount: commonSchemas.amount.required(),
    premium_amount: commonSchemas.amount.required(),
    premium_frequency: Joi.string().valid('monthly', 'quarterly', 'yearly').default('monthly'),
    policy_start_date: Joi.date().iso().required(),
    policy_end_date: Joi.date().iso().required(),
    primary_insured_name: Joi.string().trim().required(),
    primary_insured_dob: Joi.date().iso().required(),
    beneficiaries: Joi.array().items(Joi.object({
      name: Joi.string().trim().required(),
      relationship: Joi.string().trim().required(),
      coverage_percentage: Joi.number().min(0).max(100)
    }))
  }),

  createClaim: Joi.object({
    claim_type: Joi.string().required(),
    claimed_amount: commonSchemas.amount.required(),
    incident_date: Joi.date().iso().required(),
    claim_description: Joi.string().required(),
    documents: Joi.array().items(Joi.string().uri())
  })
};

// Agent validation schemas
const agentSchemas = {
  create: Joi.object({
    agent_name: Joi.string().trim().required(),
    business_name: Joi.string().trim(),
    business_type: Joi.string().valid('bank', 'post_office', 'retail_shop', 'pharmacy').required(),
    latitude: Joi.number().min(-90).max(90).required(),
    longitude: Joi.number().min(-180).max(180).required(),
    address: Joi.object({
      street: Joi.string().trim().required(),
      city: Joi.string().trim().required(),
      state: Joi.string().trim().required(),
      country: Joi.string().trim().required(),
      pincode: Joi.string().pattern(/^\d{6}$/).required(),
      landmark: Joi.string().trim()
    }).required(),
    services_offered: Joi.object({
      cash_in: Joi.boolean().default(true),
      cash_out: Joi.boolean().default(true),
      bill_payments: Joi.boolean().default(true),
      insurance_premium: Joi.boolean().default(false),
      investment: Joi.boolean().default(false),
      money_transfer: Joi.boolean().default(true)
    }).required(),
    supported_payment_methods: Joi.object({
      cash: Joi.boolean().default(true),
      card: Joi.boolean().default(false),
      upi: Joi.boolean().default(true)
    }).required(),
    working_hours: Joi.object().pattern(
      Joi.string().valid('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'),
      Joi.string().pattern(/^\d{2}:\d{2}-\d{2}:\d{2}$/)
    ).required()
  }),

  findNearby: Joi.object({
    latitude: Joi.number().min(-90).max(90).required(),
    longitude: Joi.number().min(-180).max(180).required(),
    radius: Joi.number().min(100).max(50000).default(5000), // meters
    service_type: Joi.string(),
    limit: Joi.number().integer().min(1).max(50).default(10)
  })
};

// Bill payment validation schemas
const billSchemas = {
  pay: Joi.object({
    provider_id: commonSchemas.uuid.required(),
    category_id: commonSchemas.uuid.required(),
    customer_number: Joi.string().trim().required(),
    customer_name: Joi.string().trim(),
    bill_amount: commonSchemas.amount.required(),
    convenience_fee: commonSchemas.amount.default(0),
    payment_method: Joi.string().valid('wallet', 'upi', 'card').default('wallet')
  }),

  autopay: Joi.object({
    provider_id: commonSchemas.uuid.required(),
    customer_number: Joi.string().trim().required(),
    autopay_frequency: Joi.string().valid('monthly', 'quarterly', 'yearly').required(),
    max_amount: commonSchemas.amount.required()
  })
};

// Utility functions
const validateObjectId = (id) => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
};

const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return input.trim().replace(/[<>]/g, '');
  }
  return input;
};

module.exports = {
  validate,
  commonSchemas,
  userSchemas,
  walletSchemas,
  transactionSchemas,
  investmentSchemas,
  insuranceSchemas,
  agentSchemas,
  billSchemas,
  validateObjectId,
  sanitizeInput
};