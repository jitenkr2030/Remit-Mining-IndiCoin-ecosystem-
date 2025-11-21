/**
 * IndiRemit - Main Application JavaScript
 * Comprehensive Remittance & Payments Platform
 */

// Application State Management
const AppState = {
  user: null,
  currentPage: 'dashboard',
  wallets: {},
  transactions: [],
  beneficiaries: [],
  language: 'en',
  isAuthenticated: false,
  kycStatus: 'pending',
  notifications: []
};

// User Data Mock
const mockUserData = {
  name: 'Raj Kumar',
  email: 'raj.kumar@example.com',
  phone: '+91 98765 43210',
  type: 'nri',
  kycStatus: 'verified',
  language: 'en',
  profilePicture: null
};

// Mock Wallet Data
const mockWallets = {
  indicoin: {
    name: 'IndiCoin Wallet',
    balance: '45,230.50',
    currency: 'INDI',
    available: '45,230.50',
    todaysChange: '+₹1,250.30',
    type: 'primary'
  },
  inr: {
    name: 'INR Wallet',
    balance: '12,840',
    currency: 'INR',
    available: '12,840',
    type: 'fiat'
  },
  savings: {
    name: 'Savings Wallet',
    balance: '89,500',
    currency: 'INR',
    goalsActive: 3,
    type: 'savings'
  },
  insurance: {
    name: 'Insurance Wallet',
    balance: '25,000',
    currency: 'INR',
    coverage: '5,00,000',
    type: 'insurance'
  },
  investment: {
    name: 'Investment Wallet',
    balance: '1,67,890',
    currency: 'INR',
    returns: '+12.5%',
    type: 'investment'
  }
};

// Mock Transaction Data
const mockTransactions = [
  {
    id: 1,
    type: 'received',
    from: 'Raj Patel',
    amount: '15,000',
    currency: 'INR',
    date: '2 hours ago',
    status: 'completed',
    icon: 'fa-arrow-down',
    iconColor: 'success'
  },
  {
    id: 2,
    type: 'investment',
    description: 'HDFC Equity Fund',
    amount: '5,000',
    currency: 'INR',
    date: 'Yesterday',
    status: 'completed',
    icon: 'fa-chart-line',
    iconColor: 'primary'
  },
  {
    id: 3,
    type: 'insurance',
    description: 'Health Coverage',
    amount: '1,200',
    currency: 'INR',
    date: '3 days ago',
    status: 'completed',
    icon: 'fa-shield-alt',
    iconColor: 'success'
  },
  {
    id: 4,
    type: 'sent',
    to: 'Priya Sharma',
    amount: '8,500',
    currency: 'INR',
    date: '5 days ago',
    status: 'completed',
    icon: 'fa-paper-plane',
    iconColor: 'primary'
  }
];

// Mock Beneficiaries
const mockBeneficiaries = [
  {
    id: 1,
    name: 'Raj Patel',
    phone: '+91 98765 43210',
    bank: 'HDFC Bank',
    account: '****1234',
    type: 'family'
  },
  {
    id: 2,
    name: 'Priya Sharma',
    phone: '+91 87654 32109',
    bank: 'ICICI Bank',
    account: '****5678',
    type: 'family'
  },
  {
    id: 3,
    name: 'Amit Kumar',
    phone: '+91 76543 21098',
    bank: 'SBI',
    account: '****9012',
    type: 'friend'
  }
];

// Application Initialization
document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
});

function initializeApp() {
  // Show loading screen
  showLoadingScreen();
  
  // Initialize after a short delay to simulate loading
  setTimeout(() => {
    hideLoadingScreen();
    showLoginModal();
  }, 2000);
  
  // Initialize event listeners
  initializeEventListeners();
  
  // Load saved data
  loadAppData();
}

/**
 * Loading Screen Management
 */
function showLoadingScreen() {
  const loadingScreen = document.getElementById('loading-screen');
  if (loadingScreen) {
    loadingScreen.classList.remove('hidden');
  }
}

function hideLoadingScreen() {
  const loadingScreen = document.getElementById('loading-screen');
  if (loadingScreen) {
    setTimeout(() => {
      loadingScreen.style.opacity = '0';
      setTimeout(() => {
        loadingScreen.classList.add('hidden');
      }, 500);
    }, 1000);
  }
}

/**
 * Authentication Management
 */
function showLoginModal() {
  const loginModal = document.getElementById('login-modal');
  if (loginModal) {
    loginModal.classList.add('active');
    showLoginForm();
  }
}

function hideLoginModal() {
  const loginModal = document.getElementById('login-modal');
  if (loginModal) {
    loginModal.classList.remove('active');
    setTimeout(() => {
      loginModal.style.display = 'none';
    }, 300);
  }
}

function showLoginForm() {
  showElement('login-form');
  hideElement('otp-form');
  hideElement('signup-form');
}

function showOTPLogin() {
  hideElement('login-form');
  showElement('otp-form');
  hideElement('signup-form');
}

function showSignUp() {
  hideElement('login-form');
  hideElement('otp-form');
  showElement('signup-form');
}

function handleLogin() {
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  
  if (!email || !password) {
    showAlert('Please fill in all fields', 'error');
    return;
  }
  
  // Simulate login process
  showAlert('Signing you in...', 'info');
  
  setTimeout(() => {
    AppState.user = { ...mockUserData };
    AppState.wallets = { ...mockWallets };
    AppState.isAuthenticated = true;
    
    hideLoginModal();
    showMainApp();
    showAlert('Welcome back, Raj!', 'success');
  }, 1500);
}

function handleSignUp() {
  const email = document.getElementById('signup-email').value;
  const phone = document.getElementById('signup-phone').value;
  const userType = document.getElementById('user-type').value;
  
  if (!email || !phone || !userType) {
    showAlert('Please fill in all fields', 'error');
    return;
  }
  
  // Simulate signup process
  showAlert('Creating your account...', 'info');
  
  setTimeout(() => {
    AppState.user = {
      ...mockUserData,
      email: email,
      phone: phone,
      type: userType
    };
    AppState.isAuthenticated = true;
    
    hideLoginModal();
    showMainApp();
    showAlert('Account created successfully!', 'success');
  }, 2000);
}

function sendOTP() {
  const phone = document.getElementById('phone').value;
  
  if (!phone || phone.length !== 10) {
    showAlert('Please enter a valid 10-digit phone number', 'error');
    return;
  }
  
  showAlert('Sending OTP to your phone...', 'info');
  
  setTimeout(() => {
    document.getElementById('otp-input').classList.remove('hidden');
    showAlert('OTP sent successfully! Check your phone.', 'success');
    
    // Auto-focus first OTP field
    const otpFields = document.querySelectorAll('.otp-field');
    if (otpFields.length > 0) {
      otpFields[0].focus();
    }
  }, 1500);
}

function verifyOTP() {
  const otpFields = document.querySelectorAll('.otp-field');
  let otp = '';
  
  otpFields.forEach(field => {
    otp += field.value;
  });
  
  if (otp.length !== 6) {
    showAlert('Please enter all 6 digits of the OTP', 'error');
    return;
  }
  
  showAlert('Verifying OTP...', 'info');
  
  setTimeout(() => {
    // Simulate successful OTP verification
    AppState.user = { ...mockUserData };
    AppState.wallets = { ...mockWallets };
    AppState.isAuthenticated = true;
    
    hideLoginModal();
    showMainApp();
    showAlert('OTP verified! Welcome to IndiRemit.', 'success');
  }, 1500);
}

function handleLogout() {
  if (confirm('Are you sure you want to sign out?')) {
    // Clear app state
    AppState.user = null;
    AppState.isAuthenticated = false;
    AppState.currentPage = 'dashboard';
    
    // Show login modal
    showLoginModal();
    
    // Clear any saved data
    localStorage.removeItem('indiRemitUser');
    
    showAlert('Signed out successfully', 'success');
  }
}

/**
 * Main Application UI
 */
function showMainApp() {
  const app = document.getElementById('app');
  const contentArea = document.getElementById('content-area');
  
  if (app) {
    app.classList.remove('hidden');
  }
  
  // Update user interface
  updateUserInterface();
  
  // Show dashboard by default
  showDashboard();
}

function updateUserInterface() {
  if (!AppState.user) return;
  
  // Update user name in header
  const userNameEl = document.getElementById('user-name');
  const userTypeBadgeEl = document.getElementById('user-type-badge');
  
  if (userNameEl) {
    userNameEl.textContent = `Welcome back, ${AppState.user.name.split(' ')[0]}!`;
  }
  
  if (userTypeBadgeEl) {
    userTypeBadgeEl.textContent = AppState.user.type.toUpperCase();
  }
  
  // Update language selector
  const languageSelect = document.getElementById('language-select');
  if (languageSelect) {
    languageSelect.value = AppState.language;
  }
}

/**
 * Navigation Management
 */
function showPage(pageId) {
  // Hide all pages
  const allPages = document.querySelectorAll('.page-content');
  allPages.forEach(page => {
    page.classList.remove('active');
  });
  
  // Show selected page
  const targetPage = document.getElementById(pageId + '-content');
  if (targetPage) {
    targetPage.classList.add('active');
  }
  
  // Update navigation
  updateNavigation(pageId);
  
  // Update app state
  AppState.currentPage = pageId;
  
  // Load page-specific content
  loadPageContent(pageId);
}

function updateNavigation(activePageId) {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.classList.remove('active');
  });
  
  // Find and activate the current nav item
  const activeNavItem = document.querySelector(`[onclick="show${capitalize(activePageId)}()"]`);
  if (activeNavItem) {
    activeNavItem.classList.add('active');
  }
}

function loadPageContent(pageId) {
  switch (pageId) {
    case 'dashboard':
      loadDashboardContent();
      break;
    case 'wallets':
      loadWalletsContent();
      break;
    case 'remittance':
      loadRemittanceContent();
      break;
    case 'investments':
      loadInvestmentsContent();
      break;
    case 'insurance':
      loadInsuranceContent();
      break;
    case 'agents':
      loadAgentsContent();
      break;
    case 'bills':
      loadBillsContent();
      break;
    case 'history':
      loadHistoryContent();
      break;
    case 'rewards':
      loadRewardsContent();
      break;
    case 'admin':
      loadAdminContent();
      break;
  }
}

/**
 * Dashboard Content
 */
function loadDashboardContent() {
  // Dashboard content is already loaded in HTML
  // Update balances with real data
  updateWalletBalances();
  updateRecentActivity();
}

function updateWalletBalances() {
  const walletCards = document.querySelectorAll('.wallet-card');
  
  walletCards.forEach(card => {
    const balanceAmount = card.querySelector('.balance-amount');
    if (balanceAmount) {
      const walletType = card.classList.contains('primary-wallet') ? 'indicoin' : 
                        card.querySelector('.wallet-icon i').classList.contains('fa-rupee-sign') ? 'inr' :
                        card.querySelector('.wallet-icon i').classList.contains('fa-piggy-bank') ? 'savings' :
                        card.querySelector('.wallet-icon i').classList.contains('fa-shield-alt') ? 'insurance' : 'investment';
      
      const wallet = AppState.wallets[walletType];
      if (wallet) {
        balanceAmount.textContent = `₹${wallet.balance}`;
      }
    }
  });
}

function updateRecentActivity() {
  const activityList = document.querySelector('.activity-list');
  if (activityList && AppState.transactions.length === 0) {
    // Load mock transactions if none exist
    AppState.transactions = [...mockTransactions];
    renderRecentActivity();
  }
}

function renderRecentActivity() {
  const activityList = document.querySelector('.activity-list');
  if (!activityList) return;
  
  activityList.innerHTML = '';
  
  AppState.transactions.slice(0, 3).forEach(transaction => {
    const activityItem = createActivityItem(transaction);
    activityList.appendChild(activityItem);
  });
}

function createActivityItem(transaction) {
  const item = document.createElement('div');
  item.className = 'activity-item slide-in-up';
  
  const iconClass = transaction.icon || 'fa-circle';
  const iconColorClass = transaction.iconColor || 'primary';
  
  item.innerHTML = `
    <div class="activity-icon ${iconColorClass}">
      <i class="fas ${iconClass}"></i>
    </div>
    <div class="activity-content">
      <h4>${getTransactionTitle(transaction)}</h4>
      <p>${getTransactionDescription(transaction)}</p>
      <span class="activity-time">${transaction.date}</span>
    </div>
    <div class="activity-amount ${transaction.type === 'received' ? 'positive' : ''}">
      ${transaction.type === 'received' ? '+' : ''}₹${transaction.amount}
    </div>
  `;
  
  return item;
}

function getTransactionTitle(transaction) {
  switch (transaction.type) {
    case 'received':
      return 'Money Received';
    case 'sent':
      return 'Money Sent';
    case 'investment':
      return 'Investment';
    case 'insurance':
      return 'Insurance';
    default:
      return 'Transaction';
  }
}

function getTransactionDescription(transaction) {
  if (transaction.from) return `From ${transaction.from} • ₹${transaction.amount}`;
  if (transaction.to) return `To ${transaction.to} • ₹${transaction.amount}`;
  if (transaction.description) return `${transaction.description} • ₹${transaction.amount}`;
  return `₹${transaction.amount}`;
}

/**
 * Specific Page Content Loaders
 */
function loadWalletsContent() {
  const walletsContent = document.getElementById('wallets-content');
  if (!walletsContent) return;
  
  walletsContent.innerHTML = `
    <div class="page-header">
      <h1>My Wallets</h1>
      <p>Manage all your digital wallets in one place</p>
    </div>
    
    <div class="tab-nav">
      <button class="tab-btn active" onclick="showWalletTab('all')">All Wallets</button>
      <button class="tab-btn" onclick="showWalletTab('crypto')">Cryptocurrency</button>
      <button class="tab-btn" onclick="showWalletTab('fiat')">Fiat Currency</button>
      <button class="tab-btn" onclick="showWalletTab('savings')">Savings</button>
    </div>
    
    <div class="wallet-management">
      ${renderWalletManagementCards()}
    </div>
  `;
}

function renderWalletManagementCards() {
  const wallets = AppState.wallets;
  return Object.entries(wallets).map(([key, wallet]) => `
    <div class="investment-card">
      <div class="investment-header">
        <div>
          <h3 class="investment-name">${wallet.name}</h3>
          <p class="investment-type">${getWalletTypeDescription(key)}</p>
        </div>
        <div class="investment-returns">
          <div class="returns-amount">₹${wallet.balance}</div>
        </div>
      </div>
      
      <div class="investment-stats">
        <div class="investment-stat">
          <div class="investment-stat-value">${wallet.available || wallet.balance}</div>
          <div class="investment-stat-label">Available</div>
        </div>
        <div class="investment-stat">
          <div class="investment-stat-value">${wallet.type || 'Active'}</div>
          <div class="investment-stat-label">Status</div>
        </div>
        <div class="investment-stat">
          <div class="investment-stat-value">₹${wallet.todaysChange || '0.00'}</div>
          <div class="investment-stat-label">Today's Change</div>
        </div>
      </div>
      
      <div class="wallet-buttons" style="margin-top: 1rem;">
        <button class="btn btn-primary" onclick="showSendModal('${key}')">
          <i class="fas fa-paper-plane"></i>
          Send
        </button>
        <button class="btn btn-secondary" onclick="showReceiveModal('${key}')">
          <i class="fas fa-download"></i>
          Receive
        </button>
        <button class="btn btn-secondary" onclick="showWalletDetails('${key}')">
          <i class="fas fa-eye"></i>
          Details
        </button>
      </div>
    </div>
  `).join('');
}

function getWalletTypeDescription(key) {
  const descriptions = {
    indicoin: 'Primary cryptocurrency wallet for IndiCoin transactions',
    inr: 'Indian Rupee wallet for instant transfers and payments',
    savings: 'Goal-based savings wallet with automated round-ups',
    insurance: 'Insurance premium wallet with auto-deduction',
    investment: 'Investment wallet for SIP and mutual fund investments'
  };
  return descriptions[key] || 'Digital wallet';
}

function showWalletTab(tab) {
  // Update tab buttons
  const tabButtons = document.querySelectorAll('.tab-btn');
  tabButtons.forEach(btn => btn.classList.remove('active'));
  
  event.target.classList.add('active');
  
  // Filter wallets based on tab
  console.log(`Showing ${tab} wallets`);
}

function loadRemittanceContent() {
  const remittanceContent = document.getElementById('remittance-content');
  if (!remittanceContent) return;
  
  remittanceContent.innerHTML = `
    <div class="page-header">
      <h1>Send Money</h1>
      <p>Transfer money internationally with competitive rates</p>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card primary">
        <div class="stat-icon">
          <i class="fas fa-paper-plane"></i>
        </div>
        <div class="stat-value">₹2,45,890</div>
        <div class="stat-label">Total Sent This Month</div>
      </div>
      <div class="stat-card success">
        <div class="stat-icon">
          <i class="fas fa-users"></i>
        </div>
        <div class="stat-value">12</div>
        <div class="stat-label">Active Recipients</div>
      </div>
      <div class="stat-card warning">
        <div class="stat-icon">
          <i class="fas fa-clock"></i>
        </div>
        <div class="stat-value">2.5 min</div>
        <div class="stat-label">Avg. Transfer Time</div>
      </div>
      <div class="stat-card primary">
        <div class="stat-icon">
          <i class="fas fa-percentage"></i>
        </div>
        <div class="stat-value">0.25%</div>
        <div class="stat-label">Current Fee Rate</div>
      </div>
    </div>
    
    <div class="quick-actions">
      <h2>Quick Send</h2>
      <div class="actions-grid">
        ${renderQuickSendOptions()}
      </div>
    </div>
    
    <div class="recent-activity">
      <div class="section-header">
        <h2>Recent Transfers</h2>
        <a href="#" onclick="showHistory()">View All</a>
      </div>
      <div class="activity-list" id="transfer-history">
        <!-- Transfer history will be loaded here -->
      </div>
    </div>
  `;
  
  // Load transfer history
  loadTransferHistory();
}

function renderQuickSendOptions() {
  const beneficiaries = AppState.beneficiaries.length > 0 ? AppState.beneficiaries : mockBeneficiaries;
  
  return beneficiaries.slice(0, 6).map(beneficiary => `
    <button class="action-card" onclick="quickSendTo('${beneficiary.id}')">
      <div class="action-icon">
        <i class="fas fa-user"></i>
      </div>
      <h3>${beneficiary.name}</h3>
      <p>${beneficiary.bank} • ${beneficiary.account}</p>
    </button>
  `).join('');
}

function loadTransferHistory() {
  const transferHistory = document.getElementById('transfer-history');
  if (!transferHistory) return;
  
  const transfers = AppState.transactions.filter(t => t.type === 'sent' || t.type === 'received');
  
  if (transfers.length === 0) {
    transferHistory.innerHTML = '<p class="text-center" style="padding: 2rem; color: var(--neutral-600);">No transfers yet. Start by sending money to a recipient.</p>';
    return;
  }
  
  transferHistory.innerHTML = transfers.map(transfer => createActivityItem(transfer)).join('');
}

function loadInvestmentsContent() {
  const investmentsContent = document.getElementById('investments-content');
  if (!investmentsContent) return;
  
  investmentsContent.innerHTML = `
    <div class="page-header">
      <h1>Investments</h1>
      <p>Grow your wealth with smart investment options</p>
    </div>
    
    <div class="wallet-card glass-card primary-wallet" style="margin-bottom: 2rem;">
      <div class="wallet-header">
        <div class="wallet-icon">
          <i class="fas fa-chart-line"></i>
        </div>
        <div class="wallet-info">
          <h3>Investment Portfolio</h3>
          <p class="wallet-subtitle">Total Portfolio Value</p>
        </div>
      </div>
      <div class="wallet-balance">
        <span class="balance-amount">₹1,67,890</span>
        <span class="balance-currency">INR</span>
      </div>
      <div class="wallet-stats">
        <div class="stat">
          <span class="stat-label">Total Returns</span>
          <span class="stat-value positive">+₹18,450</span>
        </div>
        <div class="stat">
          <span class="stat-label">Returns %</span>
          <span class="stat-value positive">+12.35%</span>
        </div>
        <div class="stat">
          <span class="stat-label">Active SIPs</span>
          <span class="stat-value">3</span>
        </div>
      </div>
    </div>
    
    <div class="actions-grid">
      <button class="action-card" onclick="showSIPModal()">
        <div class="action-icon">
          <i class="fas fa-calendar-alt"></i>
        </div>
        <h3>Start SIP</h3>
        <p>Automated monthly investments</p>
      </button>
      
      <button class="action-card" onclick="showGoldInvestment()">
        <div class="action-icon">
          <i class="fas fa-coins"></i>
        </div>
        <h3>Digital Gold</h3>
        <p>Invest in gold digitally</p>
      </button>
      
      <button class="action-card" onclick="showMutualFunds()">
        <div class="action-icon">
          <i class="fas fa-chart-pie"></i>
        </div>
        <h3>Mutual Funds</h3>
        <p>Professional fund management</p>
      </button>
      
      <button class="action-card" onclick="showGoalBasedSavings()">
        <div class="action-icon">
          <i class="fas fa-bullseye"></i>
        </div>
        <h3>Goal Savings</h3>
        <p>Save for specific goals</p>
      </button>
    </div>
    
    <div class="investment-list" style="margin-top: 2rem;">
      ${renderInvestmentCards()}
    </div>
  `;
}

function renderInvestmentCards() {
  const investments = [
    {
      name: 'HDFC Equity Fund',
      type: 'Large Cap',
      amount: '75,000',
      returns: '+15.2%',
      returnsAmount: '+₹11,400',
      status: 'Active SIP'
    },
    {
      name: 'SBI Bluechip Fund',
      type: 'Large Cap',
      amount: '50,000',
      returns: '+8.7%',
      returnsAmount: '+₹4,350',
      status: 'Lumpsum'
    },
    {
      name: 'Digital Gold',
      type: 'Commodity',
      amount: '42,890',
      returns: '+12.1%',
      returnsAmount: '+₹4,630',
      status: 'Active'
    }
  ];
  
  return investments.map(investment => `
    <div class="investment-card">
      <div class="investment-header">
        <div>
          <h3 class="investment-name">${investment.name}</h3>
          <p class="investment-type">${investment.type}</p>
        </div>
        <div class="investment-returns">
          <div class="returns-amount">${investment.returns}</div>
          <div class="returns-percentage">${investment.returnsAmount}</div>
        </div>
      </div>
      
      <div class="investment-stats">
        <div class="investment-stat">
          <div class="investment-stat-value">₹${investment.amount}</div>
          <div class="investment-stat-label">Invested</div>
        </div>
        <div class="investment-stat">
          <div class="investment-stat-value">${investment.status}</div>
          <div class="investment-stat-label">Status</div>
        </div>
        <div class="investment-stat">
          <div class="investment-stat-value">₹${investment.amount}</div>
          <div class="investment-stat-label">Current Value</div>
        </div>
      </div>
      
      <div class="wallet-buttons" style="margin-top: 1rem;">
        <button class="btn btn-secondary" onclick="viewInvestmentDetails('${investment.name}')">
          <i class="fas fa-eye"></i>
          Details
        </button>
        <button class="btn btn-primary" onclick="addMoreInvestment('${investment.name}')">
          <i class="fas fa-plus"></i>
          Add More
        </button>
      </div>
    </div>
  `).join('');
}

function loadInsuranceContent() {
  const insuranceContent = document.getElementById('insurance-content');
  if (!insuranceContent) return;
  
  insuranceContent.innerHTML = `
    <div class="page-header">
      <h1>Insurance & Protection</h1>
      <p>Protect yourself and your family with comprehensive coverage</p>
    </div>
    
    <div class="wallet-card glass-card success" style="margin-bottom: 2rem; border-left: 4px solid var(--success-500);">
      <div class="wallet-header">
        <div class="wallet-icon" style="background: var(--success-500); color: white;">
          <i class="fas fa-shield-alt"></i>
        </div>
        <div class="wallet-info">
          <h3>Total Coverage</h3>
          <p class="wallet-subtitle">Active Insurance Policies</p>
        </div>
      </div>
      <div class="wallet-balance">
        <span class="balance-amount">₹15,00,000</span>
        <span class="balance-currency">INR</span>
      </div>
      <div class="wallet-stats">
        <div class="stat">
          <span class="stat-label">Active Policies</span>
          <span class="stat-value">3</span>
        </div>
        <div class="stat">
          <span class="stat-label">Premium This Month</span>
          <span class="stat-value">₹2,400</span>
        </div>
        <div class="stat">
          <span class="stat-label">Claims Paid</span>
          <span class="stat-value">₹0</span>
        </div>
      </div>
    </div>
    
    <div class="actions-grid">
      <button class="action-card" onclick="showHealthInsurance()">
        <div class="action-icon">
          <i class="fas fa-heartbeat"></i>
        </div>
        <h3>Health Insurance</h3>
        <p>Medical coverage for family</p>
      </button>
      
      <button class="action-card" onclick="showLifeInsurance()">
        <div class="action-icon">
          <i class="fas fa-user-shield"></i>
        </div>
        <h3>Life Insurance</h3>
        <p>Financial security for loved ones</p>
      </button>
      
      <button class="action-card" onclick="showAccidentInsurance()">
        <div class="action-icon">
          <i class="fas fa-ambulance"></i>
        </div>
        <h3>Accident Cover</h3>
        <p>Accidental death & disability</p>
      </button>
      
      <button class="action-card" onclick="showTravelInsurance()">
        <div class="action-icon">
          <i class="fas fa-plane"></i>
        </div>
        <h3>Travel Insurance</h3>
        <p>Coverage during travels</p>
      </button>
    </div>
    
    <div class="insurance-list" style="margin-top: 2rem;">
      ${renderInsuranceCards()}
    </div>
  `;
}

function renderInsuranceCards() {
  const policies = [
    {
      name: 'Family Health Plan',
      type: 'Health Insurance',
      coverage: '₹5,00,000',
      premium: '₹1,200',
      status: 'Active',
      validity: 'Valid till Dec 2026'
    },
    {
      name: 'Life Protection Plus',
      type: 'Life Insurance',
      coverage: '₹10,00,000',
      premium: '₹800',
      status: 'Active',
      validity: 'Valid till Mar 2027'
    },
    {
      name: 'Personal Accident',
      type: 'Accident Cover',
      coverage: '₹5,00,000',
      premium: '₹400',
      status: 'Active',
      validity: 'Valid till Jun 2026'
    }
  ];
  
  return policies.map(policy => `
    <div class="insurance-card">
      <div class="insurance-header">
        <div>
          <h3 class="insurance-name">${policy.name}</h3>
          <p class="insurance-type">${policy.type}</p>
        </div>
        <div class="insurance-coverage">
          <div class="coverage-amount">${policy.coverage}</div>
          <div class="coverage-label">Coverage</div>
        </div>
      </div>
      
      <div class="insurance-details">
        <div class="insurance-detail">
          <div class="insurance-detail-value">${policy.premium}/mo</div>
          <div class="insurance-detail-label">Premium</div>
        </div>
        <div class="insurance-detail">
          <div class="insurance-detail-value">${policy.status}</div>
          <div class="insurance-detail-label">Status</div>
        </div>
        <div class="insurance-detail">
          <div class="insurance-detail-value">${policy.validity}</div>
          <div class="insurance-detail-label">Valid Till</div>
        </div>
      </div>
      
      <div class="wallet-buttons" style="margin-top: 1rem;">
        <button class="btn btn-secondary" onclick="viewPolicyDetails('${policy.name}')">
          <i class="fas fa-eye"></i>
          Details
        </button>
        <button class="btn btn-primary" onclick="fileClaim('${policy.name}')">
          <i class="fas fa-file-medical"></i>
          File Claim
        </button>
      </div>
    </div>
  `).join('');
}

function loadAgentsContent() {
  const agentsContent = document.getElementById('agents-content');
  if (!agentsContent) return;
  
  agentsContent.innerHTML = `
    <div class="page-header">
      <h1>Find Agents</h1>
      <p>Locate cash-in/cash-out agents near you</p>
    </div>
    
    <div class="search-filter">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Search by location or name" id="agent-search">
      </div>
      <select class="filter-select" id="service-filter">
        <option value="">All Services</option>
        <option value="cash-in">Cash In</option>
        <option value="cash-out">Cash Out</option>
        <option value="both">Both Services</option>
      </select>
      <select class="filter-select" id="rating-filter">
        <option value="">All Ratings</option>
        <option value="4">4+ Stars</option>
        <option value="3">3+ Stars</option>
      </select>
    </div>
    
    <div class="agent-map">
      <p>Interactive map showing nearby agents</p>
    </div>
    
    <div class="agent-list">
      ${renderAgentCards()}
    </div>
  `;
}

function renderAgentCards() {
  const agents = [
    {
      name: 'Rajesh Kumar',
      location: 'Mumbai, Maharashtra',
      services: ['Cash In', 'Cash Out'],
      rating: 4.8,
      reviews: 156,
      distance: '0.5 km',
      availability: 'Open till 9 PM'
    },
    {
      name: 'Priya Sharma',
      location: 'Delhi, NCR',
      services: ['Cash In'],
      rating: 4.6,
      reviews: 89,
      distance: '1.2 km',
      availability: 'Open till 8 PM'
    },
    {
      name: 'Amit Patel',
      location: 'Ahmedabad, Gujarat',
      services: ['Cash In', 'Cash Out'],
      rating: 4.9,
      reviews: 203,
      distance: '2.1 km',
      availability: 'Open till 10 PM'
    }
  ];
  
  return agents.map(agent => `
    <div class="agent-card">
      <div class="agent-info">
        <div class="agent-avatar">
          ${agent.name.split(' ').map(n => n[0]).join('')}
        </div>
        <div class="agent-details">
          <h4>${agent.name}</h4>
          <p>📍 ${agent.location}</p>
          <p>🚶 ${agent.distance} away</p>
          <p>⏰ ${agent.availability}</p>
          <div class="agent-rating">
            <span class="rating-stars">${'★'.repeat(Math.floor(agent.rating))}</span>
            <span class="rating-count">${agent.rating} (${agent.reviews} reviews)</span>
          </div>
        </div>
      </div>
      
      <div class="agent-actions">
        <button class="btn btn-secondary" onclick="viewAgentDetails('${agent.name}')">
          <i class="fas fa-info-circle"></i>
          Details
        </button>
        <button class="btn btn-primary" onclick="getDirections('${agent.name}')">
          <i class="fas fa-directions"></i>
          Directions
        </button>
        <button class="btn btn-primary" onclick="contactAgent('${agent.name}')">
          <i class="fas fa-phone"></i>
          Call
        </button>
      </div>
    </div>
  `).join('');
}

function loadBillsContent() {
  const billsContent = document.getElementById('bills-content');
  if (!billsContent) return;
  
  billsContent.innerHTML = `
    <div class="page-header">
      <h1>Pay Bills</h1>
      <p>Pay all your bills in one place</p>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card success">
        <div class="stat-icon">
          <i class="fas fa-check-circle"></i>
        </div>
        <div class="stat-value">8</div>
        <div class="stat-label">Bills Paid This Month</div>
      </div>
      <div class="stat-card warning">
        <div class="stat-icon">
          <i class="fas fa-exclamation-triangle"></i>
        </div>
        <div class="stat-value">2</div>
        <div class="stat-label">Upcoming Due</div>
      </div>
      <div class="stat-card primary">
        <div class="stat-icon">
          <i class="fas fa-rupee-sign"></i>
        </div>
        <div class="stat-value">₹8,450</div>
        <div class="stat-label">Total Paid This Month</div>
      </div>
      <div class="stat-card success">
        <div class="stat-icon">
          <i class="fas fa-clock"></i>
        </div>
        <div class="stat-value">2 min</div>
        <div class="stat-label">Avg Payment Time</div>
      </div>
    </div>
    
    <div class="bill-categories">
      ${renderBillCategories()}
    </div>
  `;
}

function renderBillCategories() {
  const categories = [
    {
      name: 'Electricity',
      icon: 'fas fa-bolt',
      color: 'var(--warning-500)',
      providers: ['MSEB', 'BSES', 'TNEB', 'WBSEDCL']
    },
    {
      name: 'Mobile & DTH',
      icon: 'fas fa-mobile-alt',
      color: 'var(--primary-500)',
      providers: ['Airtel', 'Jio', 'Vi', 'Tata Sky']
    },
    {
      name: 'Water',
      icon: 'fas fa-tint',
      color: 'var(--success-500)',
      providers: ['MCGM', 'BWSSB', 'CMWSSB', 'HMWSSB']
    },
    {
      name: 'Gas',
      icon: 'fas fa-fire',
      color: 'var(--error-500)',
      providers: ['Mahanagar Gas', 'Indraprastha Gas', 'Gujarat Gas']
    },
    {
      name: 'Internet',
      icon: 'fas fa-wifi',
      color: 'var(--primary-500)',
      providers: ['Airtel Xstream', 'JioFiber', 'ACT Fibernet']
    },
    {
      name: 'Credit Cards',
      icon: 'fas fa-credit-card',
      color: 'var(--error-500)',
      providers: ['HDFC Bank', 'ICICI Bank', 'SBI Cards']
    }
  ];
  
  return categories.map(category => `
    <div class="bill-category">
      <div class="category-header">
        <div class="category-icon" style="background: ${category.color};">
          <i class="${category.icon}"></i>
        </div>
        <h3>${category.name}</h3>
      </div>
      <div class="bill-grid">
        ${category.providers.map(provider => `
          <div class="bill-option" onclick="payBill('${category.name}', '${provider}')">
            <i class="${category.icon}"></i>
            <h4>${provider}</h4>
            <p>Pay ${category.name} bill</p>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

function loadHistoryContent() {
  const historyContent = document.getElementById('history-content');
  if (!historyContent) return;
  
  historyContent.innerHTML = `
    <div class="page-header">
      <h1>Transaction History</h1>
      <p>View all your transactions and downloads</p>
    </div>
    
    <div class="search-filter">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Search transactions" id="transaction-search">
      </div>
      <select class="filter-select" id="type-filter">
        <option value="">All Types</option>
        <option value="sent">Money Sent</option>
        <option value="received">Money Received</option>
        <option value="investment">Investments</option>
        <option value="insurance">Insurance</option>
        <option value="bills">Bill Payments</option>
      </select>
      <select class="filter-select" id="date-filter">
        <option value="">All Time</option>
        <option value="today">Today</option>
        <option value="week">This Week</option>
        <option value="month">This Month</option>
        <option value="year">This Year</option>
      </select>
    </div>
    
    <div class="data-table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Description</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="transaction-table-body">
          ${renderTransactionTable()}
        </tbody>
      </table>
    </div>
  `;
}

function renderTransactionTable() {
  const transactions = [...mockTransactions];
  
  return transactions.map(transaction => `
    <tr>
      <td>${transaction.date}</td>
      <td>
        <span class="status-badge ${transaction.type === 'received' ? 'success' : 'pending'}">
          ${transaction.type}
        </span>
      </td>
      <td>${getTransactionDescription(transaction)}</td>
      <td>₹${transaction.amount}</td>
      <td>
        <span class="status-badge success">Completed</span>
      </td>
      <td>
        <button class="btn-icon" onclick="downloadReceipt(${transaction.id})" title="Download Receipt">
          <i class="fas fa-download"></i>
        </button>
        <button class="btn-icon" onclick="viewTransactionDetails(${transaction.id})" title="View Details">
          <i class="fas fa-eye"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

function loadRewardsContent() {
  const rewardsContent = document.getElementById('rewards-content');
  if (!rewardsContent) return;
  
  rewardsContent.innerHTML = `
    <div class="page-header">
      <h1>Rewards & Offers</h1>
      <p>Earn points and unlock exclusive benefits</p>
    </div>
    
    <div class="reward-points">
      <h2>2,450</h2>
      <p>Available Reward Points</p>
      <div class="progress-bar">
        <div class="progress-fill" style="width: 65%;"></div>
      </div>
      <p style="margin-top: 1rem;">₹245 towards next reward tier</p>
    </div>
    
    <div class="rewards-grid">
      ${renderRewardCards()}
    </div>
    
    <div class="recent-activity">
      <div class="section-header">
        <h2>Earn Points</h2>
      </div>
      
      <div class="actions-grid">
        <button class="action-card" onclick="earnPoints('referral')">
          <div class="action-icon">
            <i class="fas fa-user-plus"></i>
          </div>
          <h3>Refer Friends</h3>
          <p>+500 points per referral</p>
        </button>
        
        <button class="action-card" onclick="earnPoints('transaction')">
          <div class="action-icon">
            <i class="fas fa-paper-plane"></i>
          </div>
          <h3>Send Money</h3>
          <p>+10 points per transaction</p>
        </button>
        
        <button class="action-card" onclick="earnPoints('investment')">
          <div class="action-icon">
            <i class="fas fa-chart-line"></i>
          </div>
          <h3>Invest</h3>
          <p>+50 points per SIP</p>
        </button>
        
        <button class="action-card" onclick="earnPoints('quiz')">
          <div class="action-icon">
            <i class="fas fa-brain"></i>
          </div>
          <h3>Take Quiz</h3>
          <p>+25 points per quiz</p>
        </button>
      </div>
    </div>
  `;
}

function renderRewardCards() {
  const rewards = [
    {
      title: '₹50 Amazon Voucher',
      description: 'Valid on any purchase',
      points: '500 points',
      icon: 'fas fa-gift',
      popular: true
    },
    {
      title: '₹100 Food Delivery',
      description: 'Swiggy or Zomato',
      points: '1000 points',
      icon: 'fas fa-utensils'
    },
    {
      title: '₹25 Mobile Recharge',
      description: 'Any network operator',
      points: '250 points',
      icon: 'fas fa-mobile-alt'
    },
    {
      title: 'Movie Tickets',
      description: '2 tickets at BookMyShow',
      points: '800 points',
      icon: 'fas fa-film'
    },
    {
      title: 'Fuel Voucher',
      description: '₹200 fuel discount',
      points: '1200 points',
      icon: 'fas fa-gas-pump'
    },
    {
      title: 'Insurance Discount',
      description: '10% off next premium',
      points: '200 points',
      icon: 'fas fa-shield-alt'
    }
  ];
  
  return rewards.map(reward => `
    <div class="reward-card ${reward.popular ? 'popular' : ''}">
      ${reward.popular ? '<div class="popular-badge">Most Popular</div>' : ''}
      <div class="reward-icon">
        <i class="${reward.icon}"></i>
      </div>
      <h3 class="reward-title">${reward.title}</h3>
      <p class="reward-description">${reward.description}</p>
      <div class="reward-points-cost">${reward.points}</div>
      <button class="btn btn-primary" onclick="redeemReward('${reward.title}')">
        Redeem Now
      </button>
    </div>
  `).join('');
}

function loadAdminContent() {
  const adminContent = document.getElementById('admin-content');
  if (!adminContent) return;
  
  adminContent.innerHTML = `
    <div class="page-header">
      <h1>Admin Dashboard</h1>
      <p>System administration and monitoring</p>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card primary">
        <div class="stat-icon">
          <i class="fas fa-users"></i>
        </div>
        <div class="stat-value">15,847</div>
        <div class="stat-label">Total Users</div>
      </div>
      <div class="stat-card success">
        <div class="stat-icon">
          <i class="fas fa-exchange-alt"></i>
        </div>
        <div class="stat-value">₹2.4M</div>
        <div class="stat-label">Daily Volume</div>
      </div>
      <div class="stat-card warning">
        <div class="stat-icon">
          <i class="fas fa-chart-line"></i>
        </div>
        <div class="stat-value">98.7%</div>
        <div class="stat-label">System Uptime</div>
      </div>
      <div class="stat-card error">
        <div class="stat-icon">
          <i class="fas fa-exclamation-triangle"></i>
        </div>
        <div class="stat-value">12</div>
        <div class="stat-label">Pending Reviews</div>
      </div>
    </div>
    
    <div class="chart-container">
      <div class="chart-header">
        <h3 class="chart-title">Transaction Volume (Last 30 Days)</h3>
        <select class="filter-select">
          <option>Daily</option>
          <option>Weekly</option>
          <option>Monthly</option>
        </select>
      </div>
      <div class="chart-placeholder">
        Interactive transaction volume chart
      </div>
    </div>
    
    <div class="admin-actions">
      <h2>Admin Actions</h2>
      <div class="actions-grid">
        <button class="action-card" onclick="showUserManagement()">
          <div class="action-icon">
            <i class="fas fa-users-cog"></i>
          </div>
          <h3>User Management</h3>
          <p>Manage user accounts and KYC</p>
        </button>
        
        <button class="action-card" onclick="showTransactionMonitoring()">
          <div class="action-icon">
            <i class="fas fa-search-dollar"></i>
          </div>
          <h3>Transaction Monitoring</h3>
          <p>Monitor suspicious activities</p>
        </button>
        
        <button class="action-card" onclick="showComplianceReports()">
          <div class="action-icon">
            <i class="fas fa-file-alt"></i>
          </div>
          <h3>Compliance Reports</h3>
          <p>Generate regulatory reports</p>
        </button>
        
        <button class="action-card" onclick="showSystemSettings()">
          <div class="action-icon">
            <i class="fas fa-cogs"></i>
          </div>
          <h3>System Settings</h3>
          <p>Configure system parameters</p>
        </button>
      </div>
    </div>
  `;
}

/**
 * Modal Management
 */
function showModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
  }
}

function showSendModal(walletType = 'indicoin') {
  showModal('send-money-modal');
  // Pre-select the wallet if specified
  const fromWalletSelect = document.getElementById('from-wallet');
  if (fromWalletSelect && walletType) {
    fromWalletSelect.value = walletType;
  }
}

function showReceiveModal(walletType = 'indicoin') {
  showAlert('Receive modal would open here', 'info');
  // Implementation for receive modal
}

function showProfile() {
  showAlert('Profile settings would open here', 'info');
}

function showKYC() {
  showAlert('KYC verification would open here', 'info');
}

function showSecurity() {
  showAlert('Security settings would open here', 'info');
}

function showNotifications() {
  showAlert('Notifications settings would open here', 'info');
}

/**
 * Transfer Flow
 */
function selectRecipientType(type) {
  const optionBtns = document.querySelectorAll('.option-btn');
  optionBtns.forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
  
  // Show/hide appropriate fields based on selection
  const savedRecipients = document.getElementById('saved-recipients');
  if (type === 'saved') {
    savedRecipients.closest('.form-group').style.display = 'block';
  } else {
    savedRecipients.closest('.form-group').style.display = 'block';
    savedRecipients.innerHTML = '<option value="">New recipient form would appear</option>';
  }
}

function nextTransferStep() {
  const amount = document.getElementById('send-amount').value;
  const recipient = document.getElementById('saved-recipients').value;
  
  if (!amount || amount <= 0) {
    showAlert('Please enter a valid amount', 'error');
    return;
  }
  
  if (!recipient) {
    showAlert('Please select a recipient', 'error');
    return;
  }
  
  showAlert('Transfer initiated successfully!', 'success');
  closeModal('send-money-modal');
}

function updateTransferDetails() {
  const amount = document.getElementById('send-amount').value;
  const fee = 25; // Mock fee
  const total = amount ? parseFloat(amount) + fee : 0;
  
  const totalAmountEl = document.getElementById('total-amount');
  if (totalAmountEl) {
    totalAmountEl.textContent = `₹${total.toFixed(2)}`;
  }
}

function setMaxAmount() {
  const sendAmountInput = document.getElementById('send-amount');
  const maxAmount = '45230.50'; // Mock available balance
  
  if (sendAmountInput) {
    sendAmountInput.value = maxAmount;
    updateTransferDetails();
  }
}

/**
 * Utility Functions
 */
function showElement(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.classList.remove('hidden');
  }
}

function hideElement(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.classList.add('hidden');
  }
}

function toggleElement(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.classList.toggle('hidden');
  }
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function togglePassword() {
  const passwordInput = document.getElementById('password');
  const toggleIcon = document.querySelector('.password-toggle');
  
  if (passwordInput.type === 'password') {
    passwordInput.type = 'text';
    toggleIcon.classList.remove('fa-eye');
    toggleIcon.classList.add('fa-eye-slash');
  } else {
    passwordInput.type = 'password';
    toggleIcon.classList.remove('fa-eye-slash');
    toggleIcon.classList.add('fa-eye');
  }
}

function toggleProfileMenu() {
  const dropdown = document.getElementById('profile-dropdown');
  if (dropdown) {
    dropdown.classList.toggle('hidden');
  }
}

/**
 * Alert System
 */
function showAlert(message, type = 'info') {
  // Remove existing alerts
  const existingAlerts = document.querySelectorAll('.alert');
  existingAlerts.forEach(alert => alert.remove());
  
  // Create new alert
  const alert = document.createElement('div');
  alert.className = `alert ${type} slide-in-right`;
  alert.innerHTML = `
    <i class="fas ${getAlertIcon(type)}"></i>
    <span>${message}</span>
  `;
  
  // Insert at top of content area
  const contentArea = document.getElementById('content-area');
  if (contentArea) {
    contentArea.insertBefore(alert, contentArea.firstChild);
  }
  
  // Auto remove after 5 seconds
  setTimeout(() => {
    if (alert.parentNode) {
      alert.remove();
    }
  }, 5000);
}

function getAlertIcon(type) {
  const icons = {
    success: 'fa-check-circle',
    warning: 'fa-exclamation-triangle',
    error: 'fa-times-circle',
    info: 'fa-info-circle'
  };
  return icons[type] || icons.info;
}

/**
 * Language Support
 */
function changeLanguage() {
  const select = document.getElementById('language-select');
  if (select) {
    AppState.language = select.value;
    // In a real app, this would trigger translations
    showAlert(`Language changed to ${select.options[select.selectedIndex].text}`, 'success');
  }
}

/**
 * Event Listeners
 */
function initializeEventListeners() {
  // Close dropdown when clicking outside
  document.addEventListener('click', function(event) {
    const profileMenu = document.querySelector('.profile-menu');
    const dropdown = document.getElementById('profile-dropdown');
    
    if (profileMenu && dropdown && 
        !profileMenu.contains(event.target) && 
        !dropdown.contains(event.target)) {
      dropdown.classList.add('hidden');
    }
  });
  
  // OTP input handling
  const otpFields = document.querySelectorAll('.otp-field');
  otpFields.forEach((field, index) => {
    field.addEventListener('input', function(e) {
      if (e.target.value.length === 1 && index < otpFields.length - 1) {
        otpFields[index + 1].focus();
      }
    });
    
    field.addEventListener('keydown', function(e) {
      if (e.key === 'Backspace' && index > 0 && !e.target.value) {
        otpFields[index - 1].focus();
      }
    });
  });
  
  // Search functionality
  document.addEventListener('input', function(e) {
    if (e.target.id === 'agent-search') {
      // Implement agent search
      console.log('Searching agents:', e.target.value);
    }
    
    if (e.target.id === 'transaction-search') {
      // Implement transaction search
      console.log('Searching transactions:', e.target.value);
    }
  });
  
  // Filter functionality
  document.addEventListener('change', function(e) {
    if (e.target.id === 'service-filter' || 
        e.target.id === 'rating-filter' ||
        e.target.id === 'type-filter' ||
        e.target.id === 'date-filter') {
      // Implement filtering
      console.log('Filter changed:', e.target.id, e.target.value);
    }
  });
}

/**
 * Data Persistence
 */
function loadAppData() {
  // Load saved user data from localStorage
  const savedUser = localStorage.getItem('indiRemitUser');
  if (savedUser) {
    try {
      const userData = JSON.parse(savedUser);
      AppState.user = userData.user;
      AppState.wallets = userData.wallets;
      AppState.isAuthenticated = userData.isAuthenticated;
      
      if (AppState.isAuthenticated) {
        hideLoadingScreen();
        showMainApp();
      }
    } catch (e) {
      console.error('Error loading saved data:', e);
    }
  }
}

function saveAppData() {
  if (AppState.isAuthenticated && AppState.user) {
    const dataToSave = {
      user: AppState.user,
      wallets: AppState.wallets,
      isAuthenticated: AppState.isAuthenticated
    };
    
    localStorage.setItem('indiRemitUser', JSON.stringify(dataToSave));
  }
}

// Auto-save data periodically
setInterval(saveAppData, 30000); // Save every 30 seconds