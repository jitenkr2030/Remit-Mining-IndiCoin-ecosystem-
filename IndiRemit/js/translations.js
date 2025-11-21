/**
 * IndiRemit - Translations JavaScript
 * Multi-language Support for Indian Regional Languages
 */

// Translation data structure
const translations = {
  // English (Default)
  en: {
    // Common
    'app.title': 'IndiRemit - Official Remittance & Payments App',
    'app.subtitle': 'Powered by IndiCoin',
    'loading.text': 'Loading your financial future...',
    
    // Authentication
    'auth.welcome': 'Welcome to IndiRemit',
    'auth.signin': 'Sign in to access your account',
    'auth.email': 'Email Address',
    'auth.email.placeholder': 'Enter your email',
    'auth.password': 'Password',
    'auth.password.placeholder': 'Enter your password',
    'auth.remember': 'Remember me',
    'auth.forgot': 'Forgot Password?',
    'auth.signin.btn': 'Sign In',
    'auth.signup.btn': 'Create Account',
    'auth.signin.otp': 'Sign in with OTP',
    'auth.signup': 'Create Account',
    'auth.already': 'Already have an account?',
    'auth.dont': 'Don\'t have an account?',
    'auth.phone': 'Mobile Number',
    'auth.phone.placeholder': '9876543210',
    'auth.user.type': 'I am a',
    'auth.user.nri': 'NRI (Non-Resident Indian)',
    'auth.user.domestic': 'Domestic Sender',
    'auth.user.receiver': 'Family Receiver in India',
    'auth.user.merchant': 'Merchant/Agent',
    'auth.send.otp': 'Send OTP',
    'auth.verify.otp': 'Verify & Sign In',
    'auth.otp.placeholder': 'Enter 6-digit OTP',
    'auth.back.email': 'Back to Email Login',
    
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.wallets': 'My Wallets',
    'nav.send': 'Send Money',
    'nav.investments': 'Investments',
    'nav.insurance': 'Insurance',
    'nav.agents': 'Find Agents',
    'nav.bills': 'Pay Bills',
    'nav.history': 'History',
    'nav.rewards': 'Rewards',
    'nav.admin': 'Admin Panel',
    
    // Dashboard
    'dashboard.title': 'Dashboard',
    'dashboard.subtitle': 'Welcome to your financial command center',
    'dashboard.quick.actions': 'Quick Actions',
    'dashboard.recent.activity': 'Recent Activity',
    'dashboard.view.all': 'View All',
    
    // Wallets
    'wallets.title': 'My Wallets',
    'wallets.subtitle': 'Manage all your digital wallets in one place',
    'wallets.all': 'All Wallets',
    'wallets.crypto': 'Cryptocurrency',
    'wallets.fiat': 'Fiat Currency',
    'wallets.savings': 'Savings',
    'wallets.send': 'Send',
    'wallets.receive': 'Receive',
    'wallets.details': 'Details',
    
    // Transfer
    'transfer.title': 'Send Money',
    'transfer.subtitle': 'Transfer money internationally with competitive rates',
    'transfer.amount': 'From Wallet',
    'transfer.amount.label': 'Amount to Send',
    'transfer.amount.available': 'Available',
    'transfer.amount.send.all': 'Send All',
    'transfer.recipient': 'Recipient',
    'transfer.recipient.saved': 'Saved Recipient',
    'transfer.recipient.new': 'New Recipient',
    'transfer.fee': 'Transfer Fee',
    'transfer.total': 'Total Amount',
    'transfer.continue': 'Continue',
    'transfer.complete': 'Transfer Complete',
    'transfer.success': 'Transfer Successful!',
    'transfer.verifying': 'Verifying OTP...',
    'transfer.processing': 'Processing transfer...',
    'transfer.completed': 'Transfer completed successfully!',
    
    // Investments
    'investments.title': 'Investments',
    'investments.subtitle': 'Grow your wealth with smart investment options',
    'investments.portfolio': 'Investment Portfolio',
    'investments.total.value': 'Total Portfolio Value',
    'investments.total.returns': 'Total Returns',
    'investments.returns.percentage': 'Returns %',
    'investments.active.sips': 'Active SIPs',
    'investments.start.sip': 'Start SIP',
    'investments.digital.gold': 'Digital Gold',
    'investments.mutual.funds': 'Mutual Funds',
    'investments.goal.savings': 'Goal Savings',
    'investments.automated': 'Automated monthly investments',
    'investments.professional': 'Professional fund management',
    'investments.save.goals': 'Save for specific goals',
    
    // Insurance
    'insurance.title': 'Insurance & Protection',
    'insurance.subtitle': 'Protect yourself and your family with comprehensive coverage',
    'insurance.coverage': 'Total Coverage',
    'insurance.active.policies': 'Active Insurance Policies',
    'insurance.premium.month': 'Premium This Month',
    'insurance.claims.paid': 'Claims Paid',
    'insurance.health': 'Health Insurance',
    'insurance.life': 'Life Insurance',
    'insurance.accident': 'Accident Cover',
    'insurance.travel': 'Travel Insurance',
    'insurance.medical': 'Medical coverage for family',
    'insurance.financial': 'Financial security for loved ones',
    'insurance.disability': 'Accidental death & disability',
    'insurance.travels': 'Coverage during travels',
    
    // Agents
    'agents.title': 'Find Agents',
    'agents.subtitle': 'Locate cash-in/cash-out agents near you',
    'agents.search': 'Search by location or name',
    'agents.services': 'All Services',
    'agents.cash.in': 'Cash In',
    'agents.cash.out': 'Cash Out',
    'agents.both': 'Both Services',
    'agents.rating': 'All Ratings',
    'agents.stars': '4+ Stars',
    'agents.reviews': 'reviews',
    'agents.away': 'away',
    'agents.open.till': 'Open till',
    'agents.details': 'Details',
    'agents.directions': 'Directions',
    'agents.call': 'Call',
    
    // Bills
    'bills.title': 'Pay Bills',
    'bills.subtitle': 'Pay all your bills in one place',
    'bills.paid.month': 'Bills Paid This Month',
    'bills.upcoming': 'Upcoming Due',
    'bills.total.month': 'Total Paid This Month',
    'bills.avg.time': 'Avg Payment Time',
    'bills.electricity': 'Electricity',
    'bills.mobile': 'Mobile & DTH',
    'bills.water': 'Water',
    'bills.gas': 'Gas',
    'bills.internet': 'Internet',
    'bills.credit': 'Credit Cards',
    
    // History
    'history.title': 'Transaction History',
    'history.subtitle': 'View all your transactions and downloads',
    'history.search': 'Search transactions',
    'history.types': 'All Types',
    'history.money.sent': 'Money Sent',
    'history.money.received': 'Money Received',
    'history.investments': 'Investments',
    'history.insurance': 'Insurance',
    'history.bills': 'Bill Payments',
    'history.time': 'All Time',
    'history.today': 'Today',
    'history.week': 'This Week',
    'history.month': 'This Month',
    'history.year': 'This Year',
    'history.date': 'Date',
    'history.type': 'Type',
    'history.description': 'Description',
    'history.amount': 'Amount',
    'history.status': 'Status',
    'history.actions': 'Actions',
    'history.download': 'Download Receipt',
    'history.view': 'View Details',
    
    // Rewards
    'rewards.title': 'Rewards & Offers',
    'rewards.subtitle': 'Earn points and unlock exclusive benefits',
    'rewards.available': 'Available Reward Points',
    'rewards.tier': 'towards next reward tier',
    'rewards.earn.points': 'Earn Points',
    'rewards.refer.friends': 'Refer Friends',
    'rewards.send.money': 'Send Money',
    'rewards.invest': 'Invest',
    'rewards.take.quiz': 'Take Quiz',
    'rewards.per.referral': 'points per referral',
    'rewards.per.transaction': 'points per transaction',
    'rewards.per.sip': 'points per SIP',
    'rewards.per.quiz': 'points per quiz',
    'rewards.redeem.now': 'Redeem Now',
    'rewards.popular': 'Most Popular',
    
    // Messages
    'msg.fill.fields': 'Please fill in all fields',
    'msg.enter.valid.phone': 'Please enter a valid 10-digit phone number',
    'msg.enter.valid.amount': 'Please enter a valid amount',
    'msg.select.recipient': 'Please select a recipient',
    'msg.select.wallet': 'Please select a source wallet',
    'msg.signing.in': 'Signing you in...',
    'msg.creating.account': 'Creating your account...',
    'msg.sending.otp': 'Sending OTP to your phone...',
    'msg.otp.sent': 'OTP sent successfully! Check your phone.',
    'msg.enter.all.digits': 'Please enter all 6 digits of the OTP',
    'msg.verifying.otp': 'Verifying OTP...',
    'msg.invalid.otp': 'Invalid OTP. Please try again.',
    'msg.transfer.initiated': 'Transfer initiated successfully!',
    'msg.signout.confirm': 'Are you sure you want to sign out?',
    'msg.signed.out': 'Signed out successfully',
    'msg.language.changed': 'Language changed to',
    'msg.receive.modal': 'Receive modal would open here',
    'msg.profile.settings': 'Profile settings would open here',
    'msg.kyc.verification': 'KYC verification would open here',
    'msg.security.settings': 'Security settings would open here',
    'msg.notifications.settings': 'Notifications settings would open here',
    
    // Currency
    'currency.inr': '₹',
    'currency.usd': '$',
    'currency.eur': '€',
    'currency.inco': 'INDI',
    
    // Status
    'status.completed': 'Completed',
    'status.pending': 'Pending',
    'status.processing': 'Processing',
    'status.failed': 'Failed',
    'status.active': 'Active',
    'status.inactive': 'Inactive',
    
    // Time
    'time.now': 'Just now',
    'time.minute.ago': 'minute ago',
    'time.minutes.ago': 'minutes ago',
    'time.hour.ago': 'hour ago',
    'time.hours.ago': 'hours ago',
    'time.day.ago': 'day ago',
    'time.days.ago': 'days ago',
    'time.week.ago': 'week ago',
    'time.weeks.ago': 'weeks ago',
    'time.month.ago': 'month ago',
    'time.months.ago': 'months ago',
    'time.year.ago': 'year ago',
    'time.years.ago': 'years ago'
  },

  // Hindi
  hi: {
    'app.title': 'इंडीरिमिट - आधिकारिक रेमिटेंस और भुगतान ऐप',
    'app.subtitle': 'इंडीकॉइन द्वारा संचालित',
    'loading.text': 'आपका वित्तीय भविष्य लोड हो रहा है...',
    
    'auth.welcome': 'इंडीरिमिट में आपका स्वागत है',
    'auth.signin': 'अपने खाते तक पहुंचने के लिए साइन इन करें',
    'auth.email': 'ईमेल पता',
    'auth.email.placeholder': 'अपना ईमेल दर्ज करें',
    'auth.password': 'पासवर्ड',
    'auth.password.placeholder': 'अपना पासवर्ड दर्ज करें',
    'auth.remember': 'मुझे याद रखें',
    'auth.forgot': 'पासवर्ड भूल गए?',
    'auth.signin.btn': 'साइन इन करें',
    'auth.signup.btn': 'खाता बनाएं',
    'auth.signin.otp': 'OTP के साथ साइन इन करें',
    'auth.signup': 'खाता बनाएं',
    'auth.already': 'क्या आपका पहले से खाता है?',
    'auth.dont': 'क्या आपका खाता नहीं है?',
    'auth.phone': 'मोबाइल नंबर',
    'auth.phone.placeholder': '9876543210',
    'auth.user.type': 'मैं हूं',
    'auth.user.nri': 'एनआरआई (गैर-निवासी भारतीय)',
    'auth.user.domestic': 'घरेलू प्रेषक',
    'auth.user.receiver': 'भारत में परिवार का सदस्य',
    'auth.user.merchant': 'व्यापारी/एजेंट',
    'auth.send.otp': 'OTP भेजें',
    'auth.verify.otp': 'OTP सत्यापित करें और साइन इन करें',
    'auth.otp.placeholder': '6-अंकों का OTP दर्ज करें',
    'auth.back.email': 'ईमेल लॉगिन पर वापस जाएं',
    
    'nav.dashboard': 'डैशबोर्ड',
    'nav.wallets': 'मेरे वॉलेट',
    'nav.send': 'पैसा भेजें',
    'nav.investments': 'निवेश',
    'nav.insurance': 'बीमा',
    'nav.agents': 'एजेंट खोजें',
    'nav.bills': 'बिल भुगतान',
    'nav.history': 'इतिहास',
    'nav.rewards': 'इनाम',
    'nav.admin': 'एडमिन पैनल',
    
    'dashboard.title': 'डैशबोर्ड',
    'dashboard.subtitle': 'अपने वित्तीय कमांड सेंटर में आपका स्वागत है',
    'dashboard.quick.actions': 'त्वरित कार्य',
    'dashboard.recent.activity': 'हाल की गतिविधि',
    'dashboard.view.all': 'सभी देखें',
    
    'wallets.title': 'मेरे वॉलेट',
    'wallets.subtitle': 'अपने सभी डिजिटल वॉलेट को एक ही जगह प्रबंधित करें',
    'wallets.all': 'सभी वॉलेट',
    'wallets.crypto': 'क्रिप्टोकरेंसी',
    'wallets.fiat': 'फिएट करेंसी',
    'wallets.savings': 'बचत',
    
    'transfer.title': 'पैसा भेजें',
    'transfer.subtitle': 'प्रतिस्पर्धी दरों के साथ अंतरराष्ट्रीय स्तर पर पैसा भेजें',
    'transfer.amount': 'वॉलेट से',
    'transfer.amount.label': 'भेजने की राशि',
    'transfer.amount.available': 'उपलब्ध',
    'transfer.amount.send.all': 'सभी भेजें',
    'transfer.recipient': 'प्राप्तकर्ता',
    'transfer.recipient.saved': 'सहेजा गया प्राप्तकर्ता',
    'transfer.recipient.new': 'नया प्राप्तकर्ता',
    'transfer.fee': 'स्थानांतरण शुल्क',
    'transfer.total': 'कुल राशि',
    'transfer.continue': 'जारी रखें',
    'transfer.complete': 'स्थानांतरण पूर्ण',
    'transfer.success': 'स्थानांतरण सफल!',
    'transfer.verifying': 'OTP सत्यापित किया जा रहा है...',
    'transfer.processing': 'स्थानांतरण प्रोसेस किया जा रहा है...',
    'transfer.completed': 'स्थानांतरण सफलतापूर्वक पूरा हुआ!',
    
    'investments.title': 'निवेश',
    'investments.subtitle': 'स्मार्ट निवेश विकल्पों के साथ अपनी संपत्ति बढ़ाएं',
    
    'insurance.title': 'बीमा और सुरक्षा',
    'insurance.subtitle': 'व्यापक कवरेज के साथ अपने और अपने परिवार की सुरक्षा करें',
    
    'agents.title': 'एजेंट खोजें',
    'agents.subtitle': 'आपके पास के नकदी-इन/नकदी-आउट एजेंटों का पता लगाएं',
    
    'bills.title': 'बिल भुगतान',
    'bills.subtitle': 'एक ही जगह अपने सभी बिलों का भुगतान करें',
    
    'history.title': 'लेन-देन का इतिहास',
    'history.subtitle': 'अपने सभी लेन-देन और डाउनलोड देखें',
    
    'rewards.title': 'इनाम और ऑफर',
    'rewards.subtitle': 'अंक अर्जित करें और विशेष लाभ खोलें',
    
    'msg.fill.fields': 'कृपया सभी फ़ील्ड भरें',
    'msg.enter.valid.phone': 'कृपया एक वैध 10-अंकों का फ़ोन नंबर दर्ज करें',
    'msg.enter.valid.amount': 'कृपया एक वैध राशि दर्ज करें',
    'msg.select.recipient': 'कृपया एक प्राप्तकर्ता चुनें',
    'msg.select.wallet': 'कृपया एक स्रोत वॉलेट चुनें',
    'msg.signing.in': 'आपको साइन इन कर रहे हैं...',
    'msg.creating.account': 'आपका खाता बनाया जा रहा है...',
    'msg.sending.otp': 'आपके फ़ोन पर OTP भेजा जा रहा है...',
    'msg.otp.sent': 'OTP सफलतापूर्वक भेजा गया! अपने फ़ोन की जांच करें।',
    'msg.enter.all.digits': 'कृपया OTP के सभी 6 अंक दर्ज करें',
    'msg.verifying.otp': 'OTP सत्यापित किया जा रहा है...',
    'msg.invalid.otp': 'अमान्य OTP। कृपया पुनः प्रयास करें।',
    'msg.transfer.initiated': 'स्थानांतरण सफलतापूर्वक शुरू किया गया!',
    'msg.signout.confirm': 'क्या आप वाकई साइन आउट करना चाहते हैं?',
    'msg.signed.out': 'सफलतापूर्वक साइन आउट किया गया',
    'msg.language.changed': 'भाषा बदली गई',
    
    'currency.inr': '₹',
    'status.completed': 'पूर्ण',
    'status.pending': 'प्रतीक्षारत',
    'status.processing': 'प्रोसेसिंग',
    'status.failed': 'असफल',
    'status.active': 'सक्रिय',
    'status.inactive': 'निष्क्रिय'
  },

  // Bengali
  bn: {
    'app.title': 'ইন্ডিরিমিট - অফিশিয়াল রেমিটেন্স ও পেমেন্ট অ্যাপ',
    'app.subtitle': 'ইন্ডিকয়েন দ্বারা চালিত',
    'loading.text': 'আপনার আর্থিক ভবিষ্যত লোড হচ্ছে...',
    
    'auth.welcome': 'ইন্ডিরিমিটে স্বাগতম',
    'auth.signin': 'আপনার অ্যাকাউন্ট অ্যাক্সেস করতে সাইন ইন করুন',
    'auth.email': 'ইমেইল ঠিকানা',
    'auth.email.placeholder': 'আপনার ইমেইল লিখুন',
    'auth.password': 'পাসওয়ার্ড',
    'auth.password.placeholder': 'আপনার পাসওয়ার্ড লিখুন',
    'auth.remember': 'আমাকে মনে রাখুন',
    'auth.forgot': 'পাসওয়ার্ড ভুলে গেছেন?',
    'auth.signin.btn': 'সাইন ইন করুন',
    'auth.signup.btn': 'অ্যাকাউন্ট তৈরি করুন',
    'auth.signin.otp': 'OTP দিয়ে সাইন ইন করুন',
    'auth.signup': 'অ্যাকাউন্ট তৈরি করুন',
    'auth.already': 'ইতিমধ্যে অ্যাকাউন্ট আছে?',
    'auth.dont': 'অ্যাকাউন্ট নেই?',
    'auth.phone': 'মোবাইল নম্বর',
    'auth.phone.placeholder': '9876543210',
    'auth.user.type': 'আমি হলাম',
    'auth.user.nri': 'এনআরআই (অনাবাসী ভারতীয়)',
    'auth.user.domestic': 'দেশীয় প্রেরক',
    'auth.user.receiver': 'ভারতে পরিবারের প্রাপক',
    'auth.user.merchant': 'ব্যবসায়ী/এজেন্ট',
    
    'nav.dashboard': 'ড্যাশবোর্ড',
    'nav.wallets': 'আমার ওয়ালেট',
    'nav.send': 'টাকা পাঠান',
    'nav.investments': 'বিনিয়োগ',
    'nav.insurance': 'বীমা',
    'nav.agents': 'এজেন্ট খুঁজুন',
    'nav.bills': 'বিল পেমেন্ট',
    'nav.history': 'ইতিহাস',
    'nav.rewards': 'পুরস্কার',
    'nav.admin': 'অ্যাডমিন প্যানেল',
    
    'dashboard.title': 'ড্যাশবোর্ড',
    'dashboard.subtitle': 'আপনার আর্থিক কমান্ড সেন্টারে স্বাগতম',
    'dashboard.quick.actions': 'দ্রুত কার্যক্রম',
    'dashboard.recent.activity': 'সাম্প্রতিক কার্যকলাপ',
    'dashboard.view.all': 'সব দেখুন',
    
    'transfer.title': 'টাকা পাঠান',
    'transfer.subtitle': 'প্রতিযোগিতামূলক হারে আন্তর্জাতিকভাবে টাকা পাঠান',
    'transfer.amount': 'ওয়ালেট থেকে',
    'transfer.amount.label': 'পাঠানোর পরিমাণ',
    'transfer.amount.available': 'উপলব্ধ',
    'transfer.amount.send.all': 'সব পাঠান',
    'transfer.recipient': 'প্রাপক',
    'transfer.recipient.saved': 'সংরক্ষিত প্রাপক',
    'transfer.recipient.new': 'নতুন প্রাপক',
    'transfer.fee': 'স্থানান্তর ফি',
    'transfer.total': 'মোট পরিমাণ',
    'transfer.continue': 'চালিয়ে যান',
    
    'msg.fill.fields': 'অনুগ্রহ করে সমস্ত ক্ষেত্র পূরণ করুন',
    'msg.enter.valid.phone': 'অনুগ্রহ করে একটি বৈধ 10-সংখ্যার ফোন নম্বর লিখুন',
    'msg.enter.valid.amount': 'অনুগ্রহ করে একটি বৈধ পরিমাণ লিখুন',
    'msg.select.recipient': 'অনুগ্রহ করে একটি প্রাপক নির্বাচন করুন',
    
    'currency.inr': '₹',
    'status.completed': 'সম্পূর্ণ',
    'status.pending': 'অমীমাংসিত',
    'status.processing': 'প্রক্রিয়াধীন',
    'status.failed': 'ব্যর্থ',
    'status.active': 'সক্রিয়',
    'status.inactive': 'নিষ্ক্রিয়'
  },

  // Tamil
  ta: {
    'app.title': 'இன்டி ரெமிட் - அதிகாரப்பூர்வ ரெமிடென்ஸ் & பேமென்ட்ஸ் ஆப்',
    'app.subtitle': 'இன்டிகாயினால் இயக்கப்படுகிறது',
    'loading.text': 'உங்கள் நிதி எதிர்காலம் ஏற்றுகிறது...',
    
    'auth.welcome': 'இன்டி ரெமிட்டிற்கு வரவேற்கிறோம்',
    'auth.signin': 'உங்கள் கணக்கை அணுகுவதற்கு உள்நுழைக',
    'auth.email': 'மின்னஞ்சல் முகவரி',
    'auth.email.placeholder': 'உங்கள் மின்னஞ்சலை உள்ளிடவும்',
    'auth.password': 'கடவுச்சொல்',
    'auth.password.placeholder': 'உங்கள் கடவுச்சொல்லை உள்ளிடவும்',
    'auth.remember': 'என்னை நினைவில் வைக்கவும்',
    'auth.forgot': 'கடவுச்சொல் மறந்தீர்களா?',
    'auth.signin.btn': 'உள்நுழைக',
    'auth.signup.btn': 'கணக்கு உருவாக்க',
    'auth.signin.otp': 'OTP உடன் உள்நுழைக',
    'auth.signup': 'கணக்கு உருவாக்க',
    'auth.already': 'ஏற்கனவே கணக்கு உள்ளதா?',
    'auth.dont': 'கணக்கு இல்லையா?',
    'auth.phone': 'மொபைல் எண்',
    'auth.phone.placeholder': '9876543210',
    'auth.user.type': 'நான் ஒரு',
    'auth.user.nri': 'NRI (அந்நாட்டு இந்தியர்)',
    'auth.user.domestic': ' உள்நாட்டு அனுப்புநர்',
    'auth.user.receiver': 'இந்தியாவில் குடும்ப ஏற்புநர்',
    'auth.user.merchant': 'வணிகர்/முகவர்',
    
    'nav.dashboard': 'டாஷ்போர்டு',
    'nav.wallets': 'என் வால்லெட்கள்',
    'nav.send': 'பணம் அனுப்ப',
    'nav.investments': 'முதலீடுகள்',
    'nav.insurance': 'காப்பீடு',
    'nav.agents': 'முகவர்களைக் கண்டுபிடிக',
    'nav.bills': 'பில்கள் செலுத்த',
    'nav.history': 'வரலாறு',
    'nav.rewards': 'விருதுகள்',
    'nav.admin': 'நிர்வாக பேனல்',
    
    'dashboard.title': 'டாஷ்போர்டு',
    'dashboard.subtitle': 'உங்கள் நிதி கட்டளை மையத்திற்கு வரவேற்கிறோம்',
    'dashboard.quick.actions': 'விரைவு நடவடிக்கைகள்',
    'dashboard.recent.activity': 'சமீபத்திய நடவடிக்கை',
    'dashboard.view.all': 'அனைத்தையும் பார்க்கவும்',
    
    'transfer.title': 'பணம் அனுப்ப',
    'transfer.subtitle': 'போட்டியிடும் விகிதங்களுடன் சர்வதேச ரீதியில் பணம் அனுப்ப',
    'transfer.amount': 'வால்லெட்யிலிருந்து',
    'transfer.amount.label': 'அனுப்ப வேண்டிய தொகை',
    'transfer.amount.available': 'கிடைக்கும்',
    'transfer.amount.send.all': 'எல்லாம் அனுப்ப',
    'transfer.recipient': 'பெறுநர்',
    'transfer.recipient.saved': 'சேமிக்கப்பட்ட பெறுநர்',
    'transfer.recipient.new': 'புதிய பெறுநர்',
    'transfer.fee': 'மாற்றக் கட்டணம்',
    'transfer.total': 'மொத்த தொகை',
    'transfer.continue': 'தொடரவும்',
    
    'msg.fill.fields': 'தயவுசெய்து அனைத்து புலங்களையும் நிரப்பவும்',
    'msg.enter.valid.phone': 'தயவுசெய்து சரியான 10 இலக்க தொலைபேசி எண்ணை உள்ளிடவும்',
    'msg.enter.valid.amount': 'தயவுசெய்து சரியான தொகையை உள்ளிடவும்',
    'msg.select.recipient': 'தயவுசெய்து ஒரு பெறுநரைத் தேர்ந்தெடுக்கவும்',
    
    'currency.inr': '₹',
    'status.completed': 'முடிந்தது',
    'status.pending': 'நிலுவையில்',
    'status.processing': 'செயலாக்குகிறது',
    'status.failed': 'தோல்வியடைந்தது',
    'status.active': 'செயல்படும்',
    'status.inactive': 'செயலற்ற'
  },

  // Telugu
  te: {
    'app.title': 'ఇండీరెమిట్ - అధికారిక రేమిటెన్స్ & పేమెంట్స్ యాప్',
    'app.subtitle': 'ఇండికాయిన్ ద్వారా శక్తితో',
    'loading.text': 'మీ ఆర్థిక భవిష్యత్తును లోడ్ చేస్తున్నాం...',
    
    'auth.welcome': 'ఇండీరెమిట్ కు స్వాగతం',
    'auth.signin': 'మీ ఖాతాకు ప్రాప్యత కోసం సైన్ ఇన్ చేయండి',
    'auth.email': 'ఇమెయిల్ చిరునామా',
    'auth.email.placeholder': 'మీ ఇమెయిల్ ఎంటర్ చేయండి',
    'auth.password': 'పాస్వర్డ్',
    'auth.password.placeholder': 'మీ పాస్వర్డ్ ఎంటర్ చేయండి',
    'auth.remember': 'నన్ను గుర్తుంచుకోండి',
    'auth.forgot': 'పాస్వర్డ్ మర్చిపోయారా?',
    'auth.signin.btn': 'సైన్ ఇన్ చేయండి',
    'auth.signup.btn': 'ఖాతా సృష్టించండి',
    'auth.signin.otp': 'OTP తో సైన్ ఇన్ చేయండి',
    'auth.signup': 'ఖాతా సృష్టించండి',
    'auth.already': 'ఇప్పటికే ఖాతా ఉందా?',
    'auth.dont': 'ఖాతా లేదా?',
    'auth.phone': 'మొబైల్ నంబర్',
    'auth.phone.placeholder': '9876543210',
    'auth.user.type': 'నేను ఒక',
    'auth.user.nri': 'NRI (నాన్-రెసిడెంట్ ఇండియన్)',
    'auth.user.domestic': 'దేశీయ పంపినవారు',
    'auth.user.receiver': 'ఇండియాలో కుటుంబ రిసీవర్',
    'auth.user.merchant': 'వ్యాపారి/ఏజెంట్',
    
    'nav.dashboard': 'డాష్బోర్డ్',
    'nav.wallets': 'నా వాలెట్లు',
    'nav.send': 'డబ్బు పంపండి',
    'nav.investments': 'పెట్టుబడులు',
    'nav.insurance': 'బీమా',
    'nav.agents': 'ఏజెంట్లను కనుగొనండి',
    'nav.bills': 'బిల్లులు చెల్లించండి',
    'nav.history': 'చరిత్ర',
    'nav.rewards': 'బహుమతులు',
    'nav.admin': 'అడ్మిన్ ప్యానెల్',
    
    'dashboard.title': 'డాష్బోర్డ్',
    'dashboard.subtitle': 'మీ ఆర్థిక కమాండ్ సెంటర్ కు స్వాగతం',
    'dashboard.quick.actions': 'త్వరిత చర్యలు',
    'dashboard.recent.activity': 'ఇటీవలి కార్యకలాపాలు',
    'dashboard.view.all': 'అన్నీ చూడండి',
    
    'transfer.title': 'డబ్బు పంపండి',
    'transfer.subtitle': 'పోటీ ధరలతో అంతర్జాతీయంగా డబ్బు పంపండి',
    'transfer.amount': 'వాలెట్ నుండి',
    'transfer.amount.label': 'పంపవలసిన మొత్తం',
    'transfer.amount.available': 'అందుబాటులో ఉంది',
    'transfer.amount.send.all': 'అన్నీ పంపండి',
    'transfer.recipient': 'పొందినవారు',
    'transfer.recipient.saved': 'సేవ్ చేయబడిన పొందినవారు',
    'transfer.recipient.new': 'కొత్త పొందినవారు',
    'transfer.fee': 'ట్రాన్స్ఫర్ ఫీసు',
    'transfer.total': 'మొత్తం మొత్తం',
    'transfer.continue': 'కొనసాగండి',
    
    'msg.fill.fields': 'దయచేసి అన్ని ఫీల్డ్లను పూర్తి చేయండి',
    'msg.enter.valid.phone': 'దయచేసి చెల్లుబాటు అయ్యే 10 అంకెల ఫోన్ నంబర్ ఎంటర్ చేయండి',
    'msg.enter.valid.amount': 'దయచేసి చెల్లుబాటు అయ్యే మొత్తం ఎంటర్ చేయండి',
    'msg.select.recipient': 'దయచేసి ఒక పొందినవారిని ఎంచుకోండి',
    
    'currency.inr': '₹',
    'status.completed': 'పూర్తయింది',
    'status.pending': 'వేచిలో ఉంది',
    'status.processing': 'ప్రాసెస్ చేస్తున్నాము',
    'status.failed': 'విఫలమైంది',
    'status.active': 'సక్రिय',
    'status.inactive': 'నిష్క్రియ'
  },

  // Kannada
  kn: {
    'app.title': 'ಇಂಡಿರೆಮಿಟ್ - ಅಧಿಕೃತ ರೆಮಿಟೆನ್ಸ್ & ಪೇಮೆಂಟ್ಸ್ ಆಪ್',
    'app.subtitle': 'ಇಂಡಿಕಾಯಿನ್ ನಿಂದ ನಡೆಸಲಾಗುತ್ತಿದೆ',
    'loading.text': 'ನಿಮ್ಮ ಆರ್ಥಿಕ ಭವಿಷ್ಯವನ್ನು ಲೋಡ್ ಮಾಡುತ್ತಿದ್ದೇವೆ...',
    
    'auth.welcome': 'ಇಂಡಿರೆಮಿಟ್ ಗೆ ಸ್ವಾಗತ',
    'auth.signin': 'ನಿಮ್ಮ ಖಾತೆಗೆ ಪ್ರವೇಶ ಪಡೆಯಲು ಸೈನ್ ಇನ್ ಮಾಡಿ',
    'auth.email': 'ಇಮೇಲ್ ವಿಳಾಸ',
    'auth.email.placeholder': 'ನಿಮ್ಮ ಇಮೇಲ್ ನಮೂದಿಸಿ',
    'auth.password': 'ಪಾಸ್ವರ್ಡ್',
    'auth.password.placeholder': 'ನಿಮ್ಮ ಪಾಸ್ವರ್ಡ್ ನಮೂದಿಸಿ',
    'auth.remember': 'ನನ್ನನ್ನು ನೆನಪಿಟ್ಟುಕೊಳ್ಳಿ',
    'auth.forgot': 'ಪಾಸ್ವರ್ಡ್ ಮರೆತಿರಾ?',
    'auth.signin.btn': 'ಸೈನ್ ಇನ್ ಮಾಡಿ',
    'auth.signup.btn': 'ಖಾತೆ ರಚಿಸಿ',
    'auth.signin.otp': 'OTP ನಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ',
    'auth.signup': 'ಖಾತೆ ರಚಿಸಿ',
    'auth.already': 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೆ?',
    'auth.dont': 'ಖಾತೆ ಇಲ್ಲವೆ?',
    'auth.phone': 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    'auth.phone.placeholder': '9876543210',
    'auth.user.type': 'ನಾನು',
    'auth.user.nri': 'NRI (ಅನಿವಾಸಿ ಭಾರತೀಯ)',
    'auth.user.domestic': 'ದೇಶೀಯ ಕಳುಹಿಸುವವರು',
    'auth.user.receiver': 'ಭಾರತದಲ್ಲಿ ಕುಟುಂಬ ಸ್ವೀಕರಿಸುವವರು',
    'auth.user.merchant': 'ವ್ಯಾಪಾರಿ/ಏಜೆಂಟ್',
    
    'nav.dashboard': 'ಡ್ಯಾಶ್ಬೋರ್ಡ್',
    'nav.wallets': 'ನನ್ನ ವಾಲೆಟ್ಗಳು',
    'nav.send': 'ಹಣ ಕಳುಹಿಸಿ',
    'nav.investments': 'ಹೂಡಿಕೆಗಳು',
    'nav.insurance': 'ವಿಮೆ',
    'nav.agents': 'ಏಜೆಂಟ್ಗಳನ್ನು ಹುಡುಕಿ',
    'nav.bills': 'ಬಿಲ್ ಪಾವತಿ',
    'nav.history': 'ಇತಿಹಾಸ',
    'nav.rewards': 'ಪ್ರತಿಫಲಗಳು',
    'nav.admin': 'ಆಡ್ಮಿನ್ ಪ್ಯಾನೆಲ್',
    
    'dashboard.title': 'ಡ್ಯಾಶ್ಬೋರ್ಡ್',
    'dashboard.subtitle': 'ನಿಮ್ಮ ಆರ್ಥಿಕ ಕಮಾಂಡ್ ಸೆಂಟರ್ ಗೆ ಸ್ವಾಗತ',
    'dashboard.quick.actions': 'ತ್ವರಿತ ಕ್ರಿಯೆಗಳು',
    'dashboard.recent.activity': 'ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆ',
    'dashboard.view.all': 'ಎಲ್ಲಾದನ್ನು ನೋಡಿ',
    
    'transfer.title': 'ಹಣ ಕಳುಹಿಸಿ',
    'transfer.subtitle': 'ಸ್ಪರ್ಧಾತ್ಮಕ ದರಗಳಲ್ಲಿ ಅಂತರರಾಷ್ಟ್ರೀಯವಾಗಿ ಹಣ ಕಳುಹಿಸಿ',
    'transfer.amount': 'ವಾಲೆಟ್ ನಿಂದ',
    'transfer.amount.label': 'ಕಳುಹಿಸಬೇಕಿರುವ ಮೊತ್ತ',
    'transfer.amount.available': 'ಲಭ್ಯವಿದೆ',
    'transfer.amount.send.all': 'ಎಲ್ಲಾದನ್ನೂ ಕಳುಹಿಸಿ',
    'transfer.recipient': 'ಸ್ವೀಕರಿಸುವವರು',
    'transfer.recipient.saved': 'ಉಳಿಸಲಾಗಿದ್ದ ಸ್ವೀಕರಿಸುವವರು',
    'transfer.recipient.new': 'ಹೊಸ ಸ್ವೀಕರಿಸುವವರು',
    'transfer.fee': 'ವರ್ಗಾವಣೆ ಶುಲ್ಕ',
    'transfer.total': 'ಒಟ್ಟು ಮೊತ್ತ',
    'transfer.continue': 'ಮುಂದುವರಿಸಿ',
    
    'msg.fill.fields': 'ದಯವಿಟ್ಟು ಎಲ್ಲಾ ಫೀಲ್ಡ್ಗಳನ್ನು ತುಂಬಿಸಿ',
    'msg.enter.valid.phone': 'ದಯವಿಟ್ಟು ಸರಿಯಾದ 10 ಅಂಕಿಗಳ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ',
    'msg.enter.valid.amount': 'ದಯವಿಟ್ಟು ಸರಿಯಾದ ಮೊತ್ತವನ್ನು ನಮೂದಿಸಿ',
    'msg.select.recipient': 'ದಯವಿಟ್ಟು ಒಂದು ಸ್ವೀಕರಿಸುವವರನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    
    'currency.inr': '₹',
    'status.completed': 'ಪೂರೈಸಲಾಗಿದೆ',
    'status.pending': 'ನಿರೀಕ್ಷೆಯಲ್ಲಿ',
    'status.processing': 'ಸಂಸ್ಕರಿಸಲಾಗುತ್ತಿದೆ',
    'status.failed': 'ವಿಫಲವಾಗಿದೆ',
    'status.active': 'ಸಕ್ರಿಯ',
    'status.inactive': 'ನಿಷ್ಕ್ರಿಯ'
  },

  // Marathi
  mr: {
    'app.title': 'इंडीरिमिट - अधिकृत रेमिटेंस आणि पेमेंट्स अॅप',
    'app.subtitle': 'इंडिकॉइनद्वारे चालवले जाते',
    'loading.text': 'तुमचे आर्थिक भविष्य लोड करत आहोत...',
    
    'auth.welcome': 'इंडीरिमिट मध्ये स्वागत आहे',
    'auth.signin': 'तुमच्या खात्यात प्रवेश करण्यासाठी साइन इन करा',
    'auth.email': 'ईमेल पत्ता',
    'auth.email.placeholder': 'तुमचा ईमेल टाका',
    'auth.password': 'पासवर्ड',
    'auth.password.placeholder': 'तुमचा पासवर्ड टाका',
    'auth.remember': 'मला लक्षात ठेवा',
    'auth.forgot': 'पासवर्ड विसरलात?',
    'auth.signin.btn': 'साइन इन करा',
    'auth.signup.btn': 'खाते तयार करा',
    'auth.signin.otp': 'OTP ने साइन इन करा',
    'auth.signup': 'खाते तयार करा',
    'auth.already': 'आधीच खाते आहे?',
    'auth.dont': 'खाते नाही?',
    'auth.phone': 'मोबाइल नंबर',
    'auth.phone.placeholder': '9876543210',
    'auth.user.type': 'मी एक',
    'auth.user.nri': 'NRI (नॉन-रेसिडेंट इंडियन)',
    'auth.user.domestic': 'घरगुती पाठवणारा',
    'auth.user.receiver': 'भारतात कुटुंब प्राप्तकर्ता',
    'auth.user.merchant': 'व्यापारी/एजेंट',
    
    'nav.dashboard': 'डॅशबोर्ड',
    'nav.wallets': 'माझे वॉलेट',
    'nav.send': 'पैसे पाठवा',
    'nav.investments': 'गुंतवणूक',
    'nav.insurance': 'विमा',
    'nav.agents': 'एजेंट शोधा',
    'nav.bills': 'बिले भरा',
    'nav.history': 'इतिहास',
    'nav.rewards': 'बक्षिसे',
    'nav.admin': 'अॅडमिन पॅनल',
    
    'dashboard.title': 'डॅशबोर्ड',
    'dashboard.subtitle': 'तुमच्या आर्थिक कमांड सेंटरला स्वागत आहे',
    'dashboard.quick.actions': 'जलद क्रिया',
    'dashboard.recent.activity': 'अलीकडील क्रिया',
    'dashboard.view.all': 'सर्व पहा',
    
    'transfer.title': 'पैसे पाठवा',
    'transfer.subtitle': 'स्पर्धात्मक दराने आंतरराष्ट्रीय पैसे पाठवा',
    'transfer.amount': 'वॉलेटमधून',
    'transfer.amount.label': 'पाठवायची रक्कम',
    'transfer.amount.available': 'उपलब्ध',
    'transfer.amount.send.all': 'सर्व पाठवा',
    'transfer.recipient': 'प्राप्तकर्ता',
    'transfer.recipient.saved': 'जतन केलेला प्राप्तकर्ता',
    'transfer.recipient.new': 'नवा प्राप्तकर्ता',
    'transfer.fee': 'हस्तांतरण शुल्क',
    'transfer.total': 'एकूण रक्कम',
    'transfer.continue': 'पुढे चालू ठेवा',
    
    'msg.fill.fields': 'कृपया सर्व फील्डे भरा',
    'msg.enter.valid.phone': 'कृपया वैध 10 अंकी फोन नंबर टाका',
    'msg.enter.valid.amount': 'कृपया वैध रक्कम टाका',
    'msg.select.recipient': 'कृपया एक प्राप्तकर्ता निवडा',
    
    'currency.inr': '₹',
    'status.completed': 'पूर्ण',
    'status.pending': 'प्रलंबित',
    'status.processing': 'प्रक्रिया',
    'status.failed': 'अयशस्वी',
    'status.active': 'सक्रिय',
    'status.inactive': 'निष्क्रिय'
  },

  // Bhojpuri
  bho: {
    'app.title': 'इंडीरिमिट - अधिकृत रेमिटेंस आ पेमेंट्स ऐप',
    'app.subtitle': 'इंडिकॉइन से चलावल जाला',
    'loading.text': 'रउआके आर्थिक भविष्य लोड करत बानी...',
    
    'auth.welcome': 'इंडीरिमिट में रउआके स्वागत बा',
    'auth.signin': 'अपना खाता में पहुँचे खातिर साइन इन करीं',
    'auth.email': 'ईमेल पता',
    'auth.email.placeholder': 'अपना ईमेल डालीं',
    'auth.password': 'पासवर्ड',
    'auth.password.placeholder': 'अपना पासवर्ड डालीं',
    'auth.remember': 'हमरे बारे में याद राखीं',
    'auth.forgot': 'पासवर्ड भूल गईले?',
    'auth.signin.btn': 'साइन इन करीं',
    'auth.signup.btn': 'खाता बनाईं',
    'auth.signin.otp': 'OTP से साइन इन करीं',
    'auth.signup': 'खाता बनाईं',
    'auth.already': 'पहिले से खाता बा?',
    'auth.dont': 'खाता नइखे?',
    'auth.phone': 'मोबाइल नंबर',
    'auth.phone.placeholder': '9876543210',
    'auth.user.type': 'हम एक',
    'auth.user.nri': 'NRI (नॉन-रेसिडेंट इंडियन)',
    'auth.user.domestic': 'घरेलू भेजेवाला',
    'auth.user.receiver': 'भारत में परिवार पावेवाला',
    'auth.user.merchant': 'ब्यापारी/एजेंट',
    
    'nav.dashboard': 'डैशबोर्ड',
    'nav.wallets': 'हमार वालेट',
    'nav.send': 'पैसा भेजीं',
    'nav.investments': 'निवेश',
    'nav.insurance': 'बीमा',
    'nav.agents': 'एजेंट खोजीं',
    'nav.bills': 'बिल भरुं',
    'nav.history': 'इतिहास',
    'nav.rewards': 'इनाम',
    'nav.admin': 'एडमिन पैनल',
    
    'dashboard.title': 'डैशबोर्ड',
    'dashboard.subtitle': 'रउआके आर्थिक कमांड सेंटर में स्वागत बा',
    'dashboard.quick.actions': 'जल्दी काम',
    'dashboard.recent.activity': 'हाल के काम',
    'dashboard.view.all': 'सब देखीं',
    
    'transfer.title': 'पैसा भेजीं',
    'transfer.subtitle': 'दूसरा देश में पैसा भेजीं',
    'transfer.amount': 'वालेट से',
    'transfer.amount.label': 'भेजे वाला पैसा',
    'transfer.amount.available': 'मिलल',
    'transfer.amount.send.all': 'सब भेजीं',
    'transfer.recipient': 'पावेवाला',
    'transfer.recipient.saved': 'रखल गईल पावेवाला',
    'transfer.recipient.new': 'नया पावेवाला',
    'transfer.fee': 'भेजे के खर्च',
    'transfer.total': 'कुल पैसा',
    'transfer.continue': 'आगे बढ़ीं',
    
    'msg.fill.fields': 'कृपया सब जगह भरूं',
    'msg.enter.valid.phone': 'कृपया सही 10 अंक के फोन नंबर डालूं',
    'msg.enter.valid.amount': 'कृपया सही पैसा डालूं',
    'msg.select.recipient': 'कृपया एक पावेवाला चुनूं',
    
    'currency.inr': '₹',
    'status.completed': 'समाप्त',
    'status.pending': 'इंतजार में',
    'status.processing': 'काम हो रहल बा',
    'status.failed': 'नाकाम',
    'status.active': 'चालू',
    'status.inactive': 'बंद'
  }
};

// Translation Manager
class TranslationManager {
  constructor() {
    this.currentLanguage = 'en';
    this.translations = translations;
    this.observers = [];
  }
  
  // Get translation for current language
  t(key, fallback = '') {
    const translation = this.translations[this.currentLanguage]?.[key] || 
                       this.translations['en']?.[key] || 
                       fallback || key;
    return translation;
  }
  
  // Set current language
  setLanguage(languageCode) {
    if (this.translations[languageCode]) {
      this.currentLanguage = languageCode;
      this.notifyObservers();
      this.updateDOM();
    }
  }
  
  // Get current language
  getCurrentLanguage() {
    return this.currentLanguage;
  }
  
  // Subscribe to translation changes
  subscribe(observer) {
    this.observers.push(observer);
  }
  
  // Unsubscribe from translation changes
  unsubscribe(observer) {
    this.observers = this.observers.filter(obs => obs !== observer);
  }
  
  // Notify all observers
  notifyObservers() {
    this.observers.forEach(observer => {
      observer(this.currentLanguage);
    });
  }
  
  // Update DOM with translations
  updateDOM() {
    // Update elements with data-translate attribute
    const elements = document.querySelectorAll('[data-translate]');
    elements.forEach(element => {
      const key = element.getAttribute('data-translate');
      const translation = this.t(key);
      
      if (translation) {
        if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
          if (element.placeholder) {
            element.placeholder = translation;
          }
        } else {
          element.textContent = translation;
        }
      }
    });
    
    // Update page title
    const titleElement = document.querySelector('title');
    if (titleElement) {
      titleElement.textContent = this.t('app.title');
    }
    
    // Update meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', this.t('app.subtitle'));
    }
    
    // Update language selector
    const languageSelect = document.getElementById('language-select');
    if (languageSelect) {
      languageSelect.value = this.currentLanguage;
    }
  }
  
  // Format currency
  formatCurrency(amount, currency = 'inr') {
    const currencySymbols = {
      inr: '₹',
      usd: '$',
      eur: '€',
      inco: 'INDI'
    };
    
    const symbol = currencySymbols[currency] || currencySymbols.inr;
    
    if (typeof amount === 'number') {
      return `${symbol}${amount.toLocaleString('en-IN')}`;
    }
    
    return `${symbol}${amount}`;
  }
  
  // Format date
  formatDate(date, includeTime = false) {
    const options = {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    };
    
    if (includeTime) {
      options.hour = '2-digit';
      options.minute = '2-digit';
    }
    
    return new Date(date).toLocaleDateString(this.currentLanguage, options);
  }
  
  // Format relative time
  formatRelativeTime(date) {
    const now = new Date();
    const diff = now - new Date(date);
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);
    
    if (years > 0) {
      return years === 1 ? this.t('time.year.ago') : this.t('time.years.ago');
    } else if (months > 0) {
      return months === 1 ? this.t('time.month.ago') : this.t('time.months.ago');
    } else if (weeks > 0) {
      return weeks === 1 ? this.t('time.week.ago') : this.t('time.weeks.ago');
    } else if (days > 0) {
      return days === 1 ? this.t('time.day.ago') : this.t('time.days.ago');
    } else if (hours > 0) {
      return hours === 1 ? this.t('time.hour.ago') : this.t('time.hours.ago');
    } else if (minutes > 0) {
      return minutes === 1 ? this.t('time.minute.ago') : this.t('time.minutes.ago');
    } else {
      return this.t('time.now');
    }
  }
  
  // Get language name for display
  getLanguageName(languageCode) {
    const languageNames = {
      en: 'English',
      hi: 'हिंदी',
      bn: 'বাংলা',
      ta: 'தமிழ்',
      te: 'తెలుగు',
      kn: 'ಕನ್ನಡ',
      mr: 'मराठी',
      bho: 'भोजपुरी'
    };
    
    return languageNames[languageCode] || languageCode;
  }
}

// Global translation manager instance
const translationManager = new TranslationManager();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { translationManager, translations };
}

// Initialize translations when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  // Set initial language from user preferences or browser
  const savedLanguage = localStorage.getItem('indiRemitLanguage') || 
                       navigator.language?.split('-')[0] || 
                       'en';
  
  if (translationManager.translations[savedLanguage]) {
    translationManager.setLanguage(savedLanguage);
  }
  
  // Update language when selector changes
  const languageSelect = document.getElementById('language-select');
  if (languageSelect) {
    languageSelect.addEventListener('change', function() {
      const selectedLang = this.value;
      translationManager.setLanguage(selectedLang);
      localStorage.setItem('indiRemitLanguage', selectedLang);
    });
  }
  
  // Auto-save language preference
  translationManager.subscribe((language) => {
    localStorage.setItem('indiRemitLanguage', language);
  });
});

// Helper functions for easy use
window.t = (key, fallback) => translationManager.t(key, fallback);
window.setLanguage = (lang) => translationManager.setLanguage(lang);
window.getCurrentLanguage = () => translationManager.getCurrentLanguage();

// Override the original changeLanguage function
function changeLanguage() {
  const select = document.getElementById('language-select');
  if (select) {
    const selectedLang = select.value;
    translationManager.setLanguage(selectedLang);
    localStorage.setItem('indiRemitLanguage', selectedLang);
    
    // Show confirmation message
    const languageName = translationManager.getLanguageName(selectedLang);
    showAlert(`Language changed to ${languageName}`, 'success');
  }
}