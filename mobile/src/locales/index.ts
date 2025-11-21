import LocalizedStrings from 'react-native-localization';

const strings = new LocalizedStrings({
  en: {
    // Navigation
    home: 'Home',
    wallets: 'Wallets',
    remittance: 'Remittance',
    investment: 'Investment',
    more: 'More',
    profile: 'Profile',
    settings: 'Settings',
    notifications: 'Notifications',

    // Home Screen
    home: {
      greeting: 'Welcome back',
      sub_greeting: 'Manage your digital finances',
    },

    // Authentication
    auth: {
      welcome_back: 'Welcome Back',
      login: 'Login',
      signup: 'Sign Up',
      email: 'Email',
      password: 'Password',
      confirm_password: 'Confirm Password',
      phone: 'Phone Number',
      first_name: 'First Name',
      last_name: 'Last Name',
      country_code: 'Country Code',
      role: 'Role',
      user_type: 'User Type',
      
      email_placeholder: 'Enter your email',
      password_placeholder: 'Enter your password',
      phone_placeholder: 'Enter your phone number',
      
      login_subtitle: 'Sign in to your IndiRemit account',
      
      remember_me: 'Remember me',
      forgot_password: 'Forgot Password?',
      dont_have_account: "Don't have an account?",
      sign_up: 'Sign Up',
      
      or_continue_with: 'Or continue with',
      
      // Validation messages
      email_required: 'Email is required',
      password_required: 'Password is required',
      password_min_length: 'Password must be at least 6 characters',
      phone_required: 'Phone number is required',
      biometric_login_failed: 'Biometric login failed',
      error: 'Error',
      
      // OTP
      verify_otp: 'Verify OTP',
      otp_sent: 'OTP sent to your email/phone',
      otp_placeholder: 'Enter OTP',
      
      // Success messages
      login_success: 'Login successful',
      registration_success: 'Registration successful',
      otp_verified: 'OTP verified successfully',
    },

    // Wallet
    wallet: {
      total_balance: 'Total Balance',
      add_money: 'Add Money',
      withdraw: 'Withdraw',
      transfer: 'Transfer',
      receive: 'Receive',
      transaction_history: 'Transaction History',
      wallet_details: 'Wallet Details',
      
      wallet_types: {
        indicoin: 'IndiCoin Wallet',
        inr: 'INR Wallet',
        savings: 'Savings Wallet',
        investment: 'Investment Wallet',
        insurance: 'Insurance Wallet',
      },
      
      balance: {
        available: 'Available Balance',
        blocked: 'Blocked Balance',
        total: 'Total Balance',
      },
    },

    // Remittance
    remittance: {
      send_money: 'Send Money',
      international: 'International',
      domestic: 'Domestic',
      send_to: 'Send to',
      amount_to_send: 'Amount to Send',
      amount_to_receive: 'Amount to Receive',
      exchange_rate: 'Exchange Rate',
      fees: 'Fees',
      total: 'Total',
      purpose: 'Purpose',
      source_of_funds: 'Source of Funds',
      
      recipient_details: 'Recipient Details',
      sender_details: 'Sender Details',
      
      payment_methods: {
        bank_transfer: 'Bank Transfer',
        cash_pickup: 'Cash Pickup',
        mobile_wallet: 'Mobile Wallet',
        home_delivery: 'Home Delivery',
      },
      
      currencies: {
        INR: 'Indian Rupee',
        USD: 'US Dollar',
        EUR: 'Euro',
        GBP: 'British Pound',
        AED: 'UAE Dirham',
        CAD: 'Canadian Dollar',
      },
    },

    // Investment
    investment: {
      invest: 'Invest',
      portfolio: 'Portfolio',
      sip: 'SIP',
      mutual_funds: 'Mutual Funds',
      digital_gold: 'Digital Gold',
      fixed_deposit: 'Fixed Deposit',
      ulip: 'ULIP',
      bonds: 'Bonds',
      
      current_value: 'Current Value',
      total_invested: 'Total Invested',
      returns: 'Returns',
      gain_loss: 'Gain/Loss',
      nav: 'NAV',
      units: 'Units',
    },

    // General
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      confirm: 'Confirm',
      loading: 'Loading...',
      retry: 'Retry',
      back: 'Back',
      next: 'Next',
      submit: 'Submit',
      close: 'Close',
      view_all: 'View All',
      refresh: 'Refresh',
      search: 'Search',
      filter: 'Filter',
      sort: 'Sort',
      success: 'Success',
      error: 'Error',
      warning: 'Warning',
      info: 'Information',
    },
  },

  hi: {
    // Navigation
    home: 'होम',
    wallets: 'वॉलेट',
    remittance: 'रिमिटेंस',
    investment: 'निवेश',
    more: 'और',
    profile: 'प्रोफाइल',
    settings: 'सेटिंग्स',
    notifications: 'नोटिफिकेशन',

    // Home Screen
    home: {
      greeting: 'वापस स्वागत है',
      sub_greeting: 'अपने डिजिटल वित्त का प्रबंधन करें',
    },

    // Authentication
    auth: {
      welcome_back: 'वापस स्वागत है',
      login: 'लॉगिन',
      signup: 'साइन अप',
      email: 'ईमेल',
      password: 'पासवर्ड',
      confirm_password: 'पासवर्ड की पुष्टि करें',
      phone: 'फोन नंबर',
      first_name: 'पहला नाम',
      last_name: 'अंतिम नाम',
      country_code: 'देश कोड',
      role: 'भूमिका',
      user_type: 'उपयोगकर्ता प्रकार',
      
      email_placeholder: 'अपना ईमेल दर्ज करें',
      password_placeholder: 'अपना पासवर्ड दर्ज करें',
      phone_placeholder: 'अपना फोन नंबर दर्ज करें',
      
      login_subtitle: 'अपने IndiRemit खाते में साइन इन करें',
      
      remember_me: 'मुझे याद रखें',
      forgot_password: 'पासवर्ड भूल गए?',
      dont_have_account: 'खाता नहीं है?',
      sign_up: 'साइन अप करें',
      
      or_continue_with: 'या इनके साथ जारी रखें',
      
      email_required: 'ईमेल आवश्यक है',
      password_required: 'पासवर्ड आवश्यक है',
      password_min_length: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए',
      phone_required: 'फोन नंबर आवश्यक है',
      biometric_login_failed: 'बायोमेट्रिक लॉगिन विफल',
      error: 'त्रुटि',
    },

    // Wallet
    wallet: {
      total_balance: 'कुल शेष राशि',
      add_money: 'पैसे जोड़ें',
      withdraw: 'निकालें',
      transfer: 'ट्रांसफर',
      receive: 'प्राप्त करें',
      transaction_history: 'ट्रांजैक्शन हिस्ट्री',
      wallet_details: 'वॉलेट विवरण',
      
      wallet_types: {
        indicoin: 'इंडिकॉइन वॉलेट',
        inr: 'INR वॉलेट',
        savings: 'बचत वॉलेट',
        investment: 'निवेश वॉलेट',
        insurance: 'बीमा वॉलेट',
      },
    },

    // General
    common: {
      save: 'सेव करें',
      cancel: 'रद्द करें',
      delete: 'डिलीट करें',
      edit: 'एडिट करें',
      confirm: 'पुष्टि करें',
      loading: 'लोड हो रहा है...',
      retry: 'फिर से कोशिश करें',
      back: 'वापस',
      next: 'अगला',
      submit: 'सबमिट करें',
      close: 'बंद करें',
      view_all: 'सभी देखें',
      refresh: 'रिफ्रेश',
      search: 'खोजें',
      filter: 'फिल्टर',
      sort: 'क्रमबद्ध करें',
      success: 'सफल',
      error: 'त्रुटि',
      warning: 'चेतावनी',
      info: 'जानकारी',
    },
  },

  bhojpuri: {
    // Navigation
    home: 'घर',
    wallets: 'वॉलेट',
    remittance: 'रिमिटेंस',
    investment: 'निवेश',
    more: 'आउर',
    profile: 'प्रोफाइल',
    settings: 'सेटिंग',
    notifications: 'नोटिफिकेशन',

    // Authentication
    auth: {
      welcome_back: 'वापस स्वागत बा',
      login: 'लॉगिन',
      signup: 'साइन अप',
      email: 'ईमेल',
      password: 'पासवर्ड',
      email_placeholder: 'अपना ईमेल भरीं',
      password_placeholder: 'अपना पासवर्ड भरीं',
      error: 'गलती',
    },

    // General
    common: {
      save: 'सेव करीं',
      cancel: 'रद्द करीं',
      loading: 'लोड हो रहल बा...',
    },
  },

  ta: {
    // Tamil
    home: 'முகப்பு',
    wallets: 'பணப்பைகள்',
    remittance: 'பணப்பரிமாற்றம்',
    investment: 'முதலீடு',
    more: 'மேலும்',
    profile: 'சுயவிவரம்',
    settings: 'அமைப்புகள்',
    notifications: 'அறிவிப்புகள்',

    // Authentication
    auth: {
      welcome_back: 'மீண்டும் வரவேற்கிறோம்',
      login: 'உள்நுழைய',
      signup: 'கணக்கு உருவாக்க',
      email: 'மின்னஞ்சல்',
      password: 'கடவுச்சொல்',
      email_placeholder: 'உங்கள் மின்னஞ்சலை உள்ளிடவும்',
      password_placeholder: 'உங்கள் கடவுச்சொல்லை உள்ளிடவும்',
      error: 'பிழை',
    },

    // General
    common: {
      save: 'சேமி',
      cancel: 'ரத்து செய்',
      loading: 'ஏற்றுகிறது...',
    },
  },

  te: {
    // Telugu
    home: 'హోమ్',
    wallets: 'వాలెట్లు',
    remittance: 'రిమిటెన్స్',
    investment: 'పెట్టుబడి',
    more: 'మరిన్ని',
    profile: 'ప్రొఫైల్',
    settings: 'సెట్టింగ్స్',
    notifications: 'నోటిఫికేషన్లు',

    // Authentication
    auth: {
      welcome_back: 'మీరు తిరిగి వచ్చినందుకు స్వాగతం',
      login: 'లాగిన్',
      signup: 'సైన్ అప్',
      email: 'ఇమెయిల్',
      password: 'పాస్‌వర్డ్',
      email_placeholder: 'మీ ఇమెయిల్‌ను నమోదు చేయండి',
      password_placeholder: 'మీ పాస్‌వర్డ్‌ను నమోదు చేయండి',
      error: 'లోపం',
    },

    // General
    common: {
      save: 'సేవ్ చేయండి',
      cancel: 'రద్దు చేయండి',
      loading: 'లోడవుతోంది...',
    },
  },

  kn: {
    // Kannada
    home: 'ಮನೆ',
    wallets: 'ವಾಲೆಟ್‌ಗಳು',
    remittance: 'ರಿಮಿಟೆನ್ಸ್',
    investment: 'ಹೂಡಿಕೆ',
    more: 'ಇನ್ನಷ್ಟು',
    profile: 'ಪ್ರೊಫೈಲ್',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    notifications: 'ಅಧಿಸೂಚನೆಗಳು',

    // Authentication
    auth: {
      welcome_back: 'ಮರಳಿ ಸ್ವಾಗತ',
      login: 'ಲಾಗಿನ್',
      signup: 'ಸೈನ್ ಅಪ್',
      email: 'ಇಮೇಲ್',
      password: 'ಪಾಸ್‌ವರ್ಡ್',
      error: 'ದೋಷ',
    },

    // General
    common: {
      save: 'ಉಳಿಸಿ',
      cancel: 'ರದ್ದುಗೊಳಿಸಿ',
      loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    },
  },

  bn: {
    // Bengali
    home: 'হোম',
    wallets: 'ওয়ালেট',
    remittance: 'রেমিটেন্স',
    investment: 'বিনিয়োগ',
    more: 'আরও',
    profile: 'প্রোফাইল',
    settings: 'সেটিংস',
    notifications: 'নোটিফিকেশন',

    // Authentication
    auth: {
      welcome_back: 'আবার স্বাগতম',
      login: 'লগইন',
      signup: 'সাইন আপ',
      email: 'ইমেইল',
      password: 'পাসওয়ার্ড',
      error: 'ত্রুটি',
    },

    // General
    common: {
      save: 'সেভ করুন',
      cancel: 'বাতিল করুন',
      loading: 'লোড হচ্ছে...',
    },
  },

  mr: {
    // Marathi
    home: 'होम',
    wallets: 'वॉलेट',
    remittance: 'रिमिटेंस',
    investment: 'गुंतवणूक',
    more: 'अधिक',
    profile: 'प्रोफाइल',
    settings: 'सेटिंग्ज',
    notifications: 'सूचना',

    // Authentication
    auth: {
      welcome_back: 'पुन्हा स्वागत आहे',
      login: 'लॉगिन',
      signup: 'साइन अप',
      email: 'ईमेल',
      password: 'पासवर्ड',
      error: 'त्रुटी',
    },

    // General
    common: {
      save: 'जतन करा',
      cancel: 'रद्द करा',
      loading: 'लोड होत आहे...',
    },
  },
});

export default strings;