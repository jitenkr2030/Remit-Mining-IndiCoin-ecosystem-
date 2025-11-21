/**
 * IndiRemit - Demo Data
 * Sample data for testing and demonstration purposes
 */

const demoData = {
  // User profiles for different user types
  users: {
    nri: {
      name: 'Raj Kumar',
      email: 'raj.kumar@example.com',
      phone: '+1 555-0123',
      type: 'nri',
      country: 'USA',
      city: 'New York',
      kycStatus: 'verified',
      joinDate: '2024-01-15',
      totalSent: '₹12,50,000',
      totalReceived: '₹0',
      referralCode: 'IND2024RAJ'
    },
    domestic: {
      name: 'Priya Sharma',
      email: 'priya.sharma@example.com',
      phone: '+91 98765 43210',
      type: 'domestic',
      city: 'Mumbai',
      kycStatus: 'verified',
      joinDate: '2024-02-10',
      totalSent: '₹2,45,000',
      totalReceived: '₹45,000'
    },
    receiver: {
      name: 'Amit Kumar',
      email: 'amit.kumar@example.com',
      phone: '+91 87654 32109',
      type: 'receiver',
      city: 'Delhi',
      kycStatus: 'verified',
      joinDate: '2024-01-20',
      totalSent: '₹0',
      totalReceived: '₹8,75,000'
    }
  },

  // Sample transactions
  transactions: [
    {
      id: 1,
      type: 'received',
      from: 'Raj Kumar',
      amount: '15,000',
      currency: 'INR',
      date: '2024-11-15T10:30:00Z',
      status: 'completed',
      method: 'UPI',
      reference: 'TXN123456789',
      description: 'Family support - Monthly allowance'
    },
    {
      id: 2,
      type: 'sent',
      to: 'Priya Sharma',
      amount: '8,500',
      currency: 'INR',
      date: '2024-11-14T14:20:00Z',
      status: 'completed',
      method: 'IMPS',
      reference: 'TXN123456788',
      description: 'Emergency medical expenses'
    },
    {
      id: 3,
      type: 'investment',
      description: 'HDFC Equity Fund - SIP',
      amount: '5,000',
      currency: 'INR',
      date: '2024-11-13T09:15:00Z',
      status: 'completed',
      fund: 'HDFC Top 100 Fund',
      units: '125.50',
      nav: '₹39.84'
    },
    {
      id: 4,
      type: 'insurance',
      description: 'Health Insurance Premium',
      amount: '1,200',
      currency: 'INR',
      date: '2024-11-12T11:00:00Z',
      status: 'completed',
      policy: 'Family Health Plan',
      policyNumber: 'HLT2024001234'
    },
    {
      id: 5,
      type: 'bills',
      description: 'Electricity Bill',
      amount: '2,340',
      currency: 'INR',
      date: '2024-11-11T16:45:00Z',
      status: 'completed',
      provider: 'MSEB',
      consumerNumber: '123456789012'
    },
    {
      id: 6,
      type: 'received',
      from: 'International Transfer',
      amount: '25,000',
      currency: 'INR',
      date: '2024-11-10T08:30:00Z',
      status: 'completed',
      method: 'IndiCoin',
      reference: 'IND202400567',
      description: 'Remittance from USA'
    },
    {
      id: 7,
      type: 'sent',
      to: 'Education Fund',
      amount: '10,000',
      currency: 'INR',
      date: '2024-11-09T12:00:00Z',
      status: 'completed',
      method: 'Savings Wallet',
      reference: 'EDU202400123',
      description: 'Child education savings'
    },
    {
      id: 8,
      type: 'investment',
      description: 'Digital Gold Purchase',
      amount: '15,000',
      currency: 'INR',
      date: '2024-11-08T15:30:00Z',
      status: 'completed',
      gold: '2.5 grams',
      rate: '₹6,000/gram'
    }
  ],

  // Sample beneficiaries
  beneficiaries: [
    {
      id: 1,
      name: 'Raj Kumar',
      relationship: 'Self',
      phone: '+1 555-0123',
      email: 'raj.kumar@example.com',
      bank: 'Chase Bank',
      account: '****1234',
      ifsc: 'CHASUS33',
      accountType: 'savings',
      address: '123 Main St, New York, NY 10001, USA',
      kycStatus: 'verified',
      createdAt: '2024-01-15',
      lastUsed: '2024-11-15'
    },
    {
      id: 2,
      name: 'Priya Sharma',
      relationship: 'Wife',
      phone: '+91 98765 43210',
      email: 'priya.sharma@example.com',
      bank: 'HDFC Bank',
      account: '****5678',
      ifsc: 'HDFC000123',
      accountType: 'savings',
      address: '456 Oak Ave, Mumbai, Maharashtra 400001',
      kycStatus: 'verified',
      createdAt: '2024-01-20',
      lastUsed: '2024-11-14'
    },
    {
      id: 3,
      name: 'Amit Kumar',
      relationship: 'Brother',
      phone: '+91 87654 32109',
      email: 'amit.kumar@example.com',
      bank: 'State Bank of India',
      account: '****9012',
      ifsc: 'SBIN000123',
      accountType: 'current',
      address: '789 Pine St, Delhi, Delhi 110001',
      kycStatus: 'verified',
      createdAt: '2024-02-01',
      lastUsed: '2024-11-10'
    },
    {
      id: 4,
      name: 'Sunita Devi',
      relationship: 'Mother',
      phone: '+91 76543 21098',
      bank: 'Punjab National Bank',
      account: '****3456',
      ifsc: 'PUNB012345',
      accountType: 'savings',
      address: '321 Elm St, Lucknow, Uttar Pradesh 226001',
      kycStatus: 'pending',
      createdAt: '2024-02-15',
      lastUsed: '2024-11-05'
    },
    {
      id: 5,
      name: 'Education Foundation',
      relationship: 'Organization',
      phone: '+91 65432 10987',
      email: 'donations@edu.org',
      bank: 'ICICI Bank',
      account: '****7890',
      ifsc: 'ICIC000123',
      accountType: 'current',
      address: 'Edu Tower, Bangalore, Karnataka 560001',
      kycStatus: 'verified',
      createdAt: '2024-03-01',
      lastUsed: '2024-11-09'
    }
  ],

  // Sample investment portfolio
  investments: [
    {
      id: 1,
      type: 'sip',
      name: 'HDFC Top 100 Fund',
      category: 'Large Cap',
      scheme: 'Growth',
      investment: '₹75,000',
      currentValue: '₹86,400',
      returns: '15.2%',
      returnsAmount: '₹11,400',
      units: '2156.50',
      nav: '₹40.07',
      startDate: '2024-01-15',
      status: 'Active',
      frequency: 'Monthly',
      nextInstallment: '2024-12-15'
    },
    {
      id: 2,
      type: 'lumpsum',
      name: 'SBI Bluechip Fund',
      category: 'Large Cap',
      scheme: 'Growth',
      investment: '₹50,000',
      currentValue: '₹54,350',
      returns: '8.7%',
      returnsAmount: '₹4,350',
      units: '1345.20',
      nav: '₹40.40',
      purchaseDate: '2024-03-10',
      status: 'Active'
    },
    {
      id: 3,
      type: 'digital_gold',
      name: 'Digital Gold',
      category: 'Commodity',
      investment: '₹42,890',
      currentValue: '₹47,520',
      returns: '10.8%',
      returnsAmount: '₹4,630',
      weight: '7.92 grams',
      rate: '₹6,000/gram',
      purchaseDate: '2024-04-20',
      status: 'Active',
      purity: '99.9%'
    },
    {
      id: 4,
      type: 'goal_savings',
      name: 'Child Education Fund',
      category: 'Goal-based',
      target: '₹10,00,000',
      currentValue: '₹1,45,000',
      progress: '14.5%',
      monthlyContribution: '₹10,000',
      goalDate: '2030-06-01',
      status: 'Active',
      investmentType: 'Debt Fund'
    },
    {
      id: 5,
      type: 'goal_savings',
      name: 'Home Loan Down Payment',
      category: 'Goal-based',
      target: '₹5,00,000',
      currentValue: '₹89,500',
      progress: '17.9%',
      monthlyContribution: '₹8,000',
      goalDate: '2026-12-01',
      status: 'Active',
      investmentType: 'Hybrid Fund'
    }
  ],

  // Sample insurance policies
  insurance: [
    {
      id: 1,
      type: 'health',
      name: 'Family Health Plan',
      provider: 'HDFC ERGO',
      policyNumber: 'HLT2024001234',
      sumInsured: '₹5,00,000',
      premium: '₹1,200/month',
      totalPremium: '₹14,400/year',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      status: 'Active',
      familyMembers: 4,
      coverage: [
        'Inpatient Hospitalization',
        'Pre & Post Hospitalization',
        'Day Care Procedures',
        'Ambulance Cover',
        'Annual Health Checkup'
      ],
      claims: {
        filed: 1,
        approved: 1,
        amount: '₹25,000'
      }
    },
    {
      id: 2,
      type: 'life',
      name: 'Life Protection Plus',
      provider: 'SBI Life',
      policyNumber: 'LIF2024005678',
      sumInsured: '₹10,00,000',
      premium: '₹800/month',
      totalPremium: '₹9,600/year',
      startDate: '2024-02-15',
      endDate: '2054-02-14',
      status: 'Active',
      policyTerm: '30 years',
      maturityDate: '2054-02-14',
      beneficiaries: [
        {
          name: 'Priya Sharma',
          relationship: 'Spouse',
          share: '50%'
        },
        {
          name: 'Raj Kumar Jr.',
          relationship: 'Child',
          share: '50%'
        }
      ]
    },
    {
      id: 3,
      type: 'accident',
      name: 'Personal Accident Cover',
      provider: 'ICICI Lombard',
      policyNumber: 'ACC2024009876',
      sumInsured: '₹5,00,000',
      premium: '₹400/month',
      totalPremium: '₹4,800/year',
      startDate: '2024-03-01',
      endDate: '2025-02-28',
      status: 'Active',
      coverage: [
        'Accidental Death',
        'Permanent Total Disability',
        'Permanent Partial Disability',
        'Temporary Total Disability',
        'Hospital Cash'
      ]
    }
  ],

  // Sample agent network
  agents: [
    {
      id: 1,
      name: 'Rajesh Kumar',
      type: 'Cash In/Cash Out',
      phone: '+91 98765 43210',
      email: 'rajesh.agent@example.com',
      location: {
        address: 'Shop No. 12, Mahatma Gandhi Road',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        coordinates: {
          lat: 19.0760,
          lng: 72.8777
        }
      },
      rating: 4.8,
      reviews: 156,
      services: ['Cash In', 'Cash Out', 'Bill Payment', 'Recharge'],
      hours: {
        monday: '09:00 - 21:00',
        tuesday: '09:00 - 21:00',
        wednesday: '09:00 - 21:00',
        thursday: '09:00 - 21:00',
        friday: '09:00 - 21:00',
        saturday: '09:00 - 21:00',
        sunday: '10:00 - 18:00'
      },
      verification: 'verified',
      transactions: 2847,
      activeSince: '2023-06-15',
      commission: '₹12,450',
      documents: {
        license: 'verified',
        address: 'verified',
        bank: 'verified'
      }
    },
    {
      id: 2,
      name: 'Priya Sharma',
      type: 'Cash In',
      phone: '+91 87654 32109',
      location: {
        address: '15, Connaught Place',
        city: 'Delhi',
        state: 'Delhi',
        pincode: '110001',
        coordinates: {
          lat: 28.6328,
          lng: 77.2197
        }
      },
      rating: 4.6,
      reviews: 89,
      services: ['Cash In', 'Money Transfer'],
      hours: {
        monday: '10:00 - 20:00',
        tuesday: '10:00 - 20:00',
        wednesday: '10:00 - 20:00',
        thursday: '10:00 - 20:00',
        friday: '10:00 - 20:00',
        saturday: '10:00 - 18:00',
        sunday: 'Closed'
      },
      verification: 'verified',
      transactions: 1567,
      activeSince: '2024-01-20',
      commission: '₹8,920'
    },
    {
      id: 3,
      name: 'Amit Patel',
      type: 'Cash In/Cash Out',
      phone: '+91 76543 21098',
      email: 'amit.agent@example.com',
      location: {
        address: 'G-2, Manek Chowk',
        city: 'Ahmedabad',
        state: 'Gujarat',
        pincode: '380001',
        coordinates: {
          lat: 23.0225,
          lng: 72.5714
        }
      },
      rating: 4.9,
      reviews: 203,
      services: ['Cash In', 'Cash Out', 'Currency Exchange', 'Travel Booking'],
      hours: {
        monday: '08:00 - 22:00',
        tuesday: '08:00 - 22:00',
        wednesday: '08:00 - 22:00',
        thursday: '08:00 - 22:00',
        friday: '08:00 - 22:00',
        saturday: '08:00 - 22:00',
        sunday: '09:00 - 20:00'
      },
      verification: 'verified',
      transactions: 3456,
      activeSince: '2022-11-10',
      commission: '₹18,670'
    }
  ],

  // Sample rewards and offers
  rewards: [
    {
      id: 1,
      title: '₹50 Amazon Voucher',
      description: 'Valid on any purchase',
      points: 500,
      type: 'voucher',
      provider: 'Amazon',
      category: 'Shopping',
      expiry: '2025-01-15',
      popular: true,
      available: true
    },
    {
      id: 2,
      title: '₹100 Food Delivery',
      description: 'Swiggy or Zomato',
      points: 1000,
      type: 'voucher',
      provider: 'Food Delivery Apps',
      category: 'Food',
      expiry: '2025-02-01',
      available: true
    },
    {
      id: 3,
      title: '₹25 Mobile Recharge',
      description: 'Any network operator',
      points: 250,
      type: 'service',
      provider: 'Telecom Operators',
      category: 'Telecom',
      expiry: '2025-12-31',
      available: true
    },
    {
      id: 4,
      title: 'Movie Tickets',
      description: '2 tickets at BookMyShow',
      points: 800,
      type: 'voucher',
      provider: 'BookMyShow',
      category: 'Entertainment',
      expiry: '2025-03-15',
      available: true
    },
    {
      id: 5,
      title: 'Fuel Voucher',
      description: '₹200 fuel discount',
      points: 1200,
      type: 'voucher',
      provider: 'Petrol Pumps',
      category: 'Transport',
      expiry: '2025-04-01',
      available: true
    },
    {
      id: 6,
      title: 'Insurance Discount',
      description: '10% off next premium',
      points: 200,
      type: 'discount',
      provider: 'Insurance Partners',
      category: 'Insurance',
      expiry: '2025-06-30',
      available: true
    }
  ],

  // Sample bill payment data
  billCategories: [
    {
      id: 'electricity',
      name: 'Electricity',
      icon: 'fas fa-bolt',
      color: '#f59e0b',
      providers: [
        {
          name: 'MSEB',
          states: ['Maharashtra'],
          logo: 'mseb-logo.png'
        },
        {
          name: 'BSES',
          states: ['Delhi'],
          logo: 'bses-logo.png'
        },
        {
          name: 'TNEB',
          states: ['Tamil Nadu'],
          logo: 'tneb-logo.png'
        },
        {
          name: 'WBSEDCL',
          states: ['West Bengal'],
          logo: 'wbseb-logo.png'
        }
      ]
    },
    {
      id: 'mobile',
      name: 'Mobile & DTH',
      icon: 'fas fa-mobile-alt',
      color: '#3b82f6',
      providers: [
        {
          name: 'Airtel',
          services: ['Mobile', 'DTH', 'Broadband']
        },
        {
          name: 'Jio',
          services: ['Mobile', 'DTH', 'Fiber']
        },
        {
          name: 'Vi',
          services: ['Mobile', 'DTH']
        },
        {
          name: 'Tata Sky',
          services: ['DTH']
        }
      ]
    }
  ],

  // Sample exchange rates
  exchangeRates: {
    USD_INR: 83.45,
    EUR_INR: 89.20,
    GBP_INR: 105.30,
    CAD_INR: 61.20,
    AUD_INR: 54.80,
    AED_INR: 22.70,
    SAR_INR: 22.25,
    lastUpdated: '2024-11-15T12:00:00Z'
  },

  // Sample notifications
  notifications: [
    {
      id: 1,
      type: 'transaction',
      title: 'Money Received',
      message: 'You have received ₹15,000 from Raj Kumar',
      timestamp: '2024-11-15T10:30:00Z',
      read: false,
      actionUrl: '/transactions/1'
    },
    {
      id: 2,
      type: 'investment',
      title: 'SIP Investment Completed',
      message: 'Your monthly SIP of ₹5,000 has been invested in HDFC Top 100 Fund',
      timestamp: '2024-11-13T09:15:00Z',
      read: false,
      actionUrl: '/investments/1'
    },
    {
      id: 3,
      type: 'reward',
      title: 'Points Earned',
      message: 'You earned 50 points for completing a transaction',
      timestamp: '2024-11-12T16:45:00Z',
      read: true,
      actionUrl: '/rewards'
    }
  ]
};

// Function to load demo data into app state
function loadDemoData() {
  // This would populate AppState with demo data
  console.log('Loading demo data...');
  
  // You can call this function to populate the app with sample data
  // AppState.transactions = demoData.transactions;
  // AppState.beneficiaries = demoData.beneficiaries;
  // etc.
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { demoData, loadDemoData };
}