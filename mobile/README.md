# IndiRemit Mobile App

A comprehensive React Native mobile application for IndiRemit - a super-app for Indian remittance, digital finance, and cryptocurrency services.

## 🌟 Features

### Core Functionality
- **Multi-Wallet System**: IndiCoin, INR, Savings, Investment, and Insurance wallets
- **Remittance Services**: International and domestic money transfers
- **Investment Management**: SIP, mutual funds, digital gold, and more
- **Insurance Services**: Life, health, travel, motor, and home insurance
- **Agent Network**: Find and connect with local agents
- **Bill Payments**: Electricity, water, gas, mobile, and more
- **Gamification**: Points, badges, achievements, and rewards
- **Multi-Language Support**: 8 Indian languages + English

### Technical Features
- **React Native 0.73** with TypeScript
- **Redux Toolkit** for state management
- **React Navigation** for navigation
- **Axios** for API communication
- **AsyncStorage** for local storage
- **Biometric Authentication**
- **Push Notifications**
- **Offline Support**
- **Multi-language Localization**

## 🏗️ Architecture

### Project Structure
```
mobile/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── BalanceCard.tsx
│   │   ├── QuickActions.tsx
│   │   └── ...
│   ├── screens/           # Screen components
│   │   ├── Auth/          # Authentication screens
│   │   ├── Main/          # Main app screens
│   │   ├── Wallets/       # Wallet management
│   │   ├── Remittance/    # Remittance services
│   │   ├── Investment/    # Investment features
│   │   ├── Profile/       # User profile
│   │   └── ...
│   ├── navigation/        # Navigation configuration
│   │   ├── AppNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   └── MainNavigator.tsx
│   ├── store/             # Redux store and slices
│   │   ├── index.ts
│   │   └── slices/
│   │       ├── authSlice.ts
│   │       ├── walletSlice.ts
│   │       ├── transactionSlice.ts
│   │       ├── remittanceSlice.ts
│   │       ├── investmentSlice.ts
│   │       ├── insuranceSlice.ts
│   │       ├── agentSlice.ts
│   │       ├── billPaymentSlice.ts
│   │       ├── gamificationSlice.ts
│   │       ├── notificationSlice.ts
│   │       ├── appSlice.ts
│   │       └── uiSlice.ts
│   ├── services/          # API services
│   │   ├── apiClient.ts
│   │   ├── authService.ts
│   │   ├── walletService.ts
│   │   ├── transactionService.ts
│   │   ├── remittanceService.ts
│   │   ├── investmentService.ts
│   │   ├── agentService.ts
│   │   ├── billPaymentService.ts
│   │   ├── gamificationService.ts
│   │   ├── notificationService.ts
│   │   └── storageService.ts
│   ├── types/             # TypeScript definitions
│   │   └── index.ts
│   ├── locales/           # Multi-language support
│   │   └── index.ts
│   └── utils/             # Utility functions
│       └── translations.ts
├── App.tsx                # App entry point
├── package.json           # Dependencies
├── tsconfig.json          # TypeScript config
├── babel.config.js        # Babel configuration
└── metro.config.js        # Metro configuration
```

### State Management
The app uses **Redux Toolkit** for centralized state management with the following slices:

- **authSlice**: User authentication and session management
- **walletSlice**: Multi-wallet operations and balance management
- **transactionSlice**: Transaction history and details
- **remittanceSlice**: Money transfer operations and exchange rates
- **investmentSlice**: Investment portfolio and SIP management
- **insuranceSlice**: Insurance policies and claims
- **agentSlice**: Agent network and location services
- **billPaymentSlice**: Bill payment history and management
- **gamificationSlice**: User points, badges, and achievements
- **notificationSlice**: Push notifications and alerts
- **appSlice**: Global app state and configuration
- **uiSlice**: UI state, modals, loading states

### API Integration
All API calls are handled through a centralized `apiClient` service that provides:
- Automatic token management
- Request/response interceptors
- Error handling
- Retry mechanisms
- Network status detection

## 🌍 Multi-Language Support

The app supports 8 Indian languages plus English:

| Language | Code | Native Name | Flag |
|----------|------|-------------|------|
| English | `en` | English | 🇬🇧 |
| Hindi | `hi` | हिंदी | 🇮🇳 |
| Bhojpuri | `bhojpuri` | भोजपुरी | 🇮🇳 |
| Tamil | `ta` | தமிழ் | 🇮🇳 |
| Telugu | `te` | తెలుగు | 🇮🇳 |
| Kannada | `kn` | ಕನ್ನಡ | 🇮🇳 |
| Bengali | `bn` | বাংলা | 🇮🇳 |
| Marathi | `mr` | मराठी | 🇮🇳 |

### Translation Structure
- All translations are stored in `src/locales/index.ts`
- Uses `react-native-localization` for dynamic language switching
- Supports parameterized translations
- Currency, date, and number formatting per locale

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- React Native development environment
- Android Studio / Xcode (for platform-specific builds)
- Backend API running on `http://localhost:5000`

### Installation

1. **Install Dependencies**
   ```bash
   cd mobile
   npm install
   ```

2. **Start Metro Bundler**
   ```bash
   npm start
   ```

3. **Run on Device/Simulator**
   ```bash
   # Android
   npm run android

   # iOS
   npm run ios
   ```

### Environment Configuration

The app is configured to connect to the backend API at `http://localhost:5000/api`. You can modify this in:
- `src/store/slices/appSlice.ts` (line ~26)
- `src/services/apiClient.ts` (baseURL)

### Authentication

The app includes complete authentication flow:
- Email/phone registration with OTP verification
- Login with email/password
- Biometric authentication support
- Password reset functionality
- Session management with refresh tokens

## 💼 Key Screens

### Authentication Flow
- **WelcomeScreen**: App introduction and language selection
- **LoginScreen**: User login with social auth options
- **RegisterScreen**: User registration with form validation
- **OTPVerificationScreen**: OTP verification for email/phone

### Main Application
- **HomeScreen**: Dashboard with balance overview and quick actions
- **WalletsScreen**: Multi-wallet management interface
- **RemittanceScreen**: Money transfer and exchange rate services
- **InvestmentScreen**: Portfolio overview and investment options
- **MoreScreen**: Settings, profile, and additional features

### Feature-Specific Screens
- **WalletDetailsScreen**: Individual wallet operations
- **TransactionDetailsScreen**: Transaction information and receipts
- **RemittanceFormScreen**: Money transfer form with recipient details
- **InvestmentDetailsScreen**: Investment portfolio and performance
- **AgentFinderScreen**: Find nearby agents with map view
- **BillPaymentsScreen**: Utility and service bill management

## 🛠️ Development

### Available Scripts
- `npm start` - Start Metro bundler
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run clean` - Clean project
- `npm run build:android` - Build Android APK
- `npm run build:ios` - Build iOS archive

### Code Quality
- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting
- React Native testing library for unit tests

### State Management
- Redux Toolkit for predictable state updates
- Redux Persist for local state persistence
- AsyncStorage for offline data storage

## 🔒 Security Features

- **JWT Authentication** with automatic token refresh
- **Biometric Login** (fingerprint/face recognition)
- **Secure Storage** for sensitive data
- **HTTPS Communication** with the backend
- **Certificate Pinning** for API security
- **App State Protection** against reverse engineering

## 📱 Platform Support

- **Android**: API level 21+ (Android 5.0+)
- **iOS**: iOS 11.0+
- **Responsive Design** for phones and tablets
- **Accessibility** support for screen readers

## 🎨 UI/UX Features

- **Material Design** and iOS Human Interface Guidelines
- **Dark Mode** support (planned)
- **Custom Themes** and color schemes
- **Smooth Animations** with React Native Reanimated
- **Loading States** and error handling
- **Pull-to-Refresh** functionality
- **Infinite Scrolling** for lists

## 🔧 Backend Integration

The mobile app integrates with the IndiRemit backend API at:
- **Base URL**: `http://localhost:5000/api`
- **Authentication**: JWT Bearer tokens
- **Endpoints**: RESTful API with proper HTTP methods
- **Error Handling**: Centralized error management
- **Offline Support**: Local storage for essential data

### Key API Endpoints
- `/auth/*` - Authentication and user management
- `/wallets/*` - Wallet operations and transactions
- `/remittance/*` - Money transfer services
- `/investments/*` - Investment portfolio
- `/insurance/*` - Insurance policies and claims
- `/agents/*` - Agent network services
- `/bills/*` - Bill payment services
- `/gamification/*` - Points and achievements

## 📊 Features by Module

### Wallet Management
- ✅ Multi-wallet creation and management
- ✅ Balance viewing and updates
- ✅ Transaction history
- ✅ QR code generation and scanning
- ✅ Fund transfers between wallets
- ✅ Currency exchange functionality

### Remittance Services
- ✅ Exchange rate fetching and display
- ✅ International and domestic transfers
- ✅ Recipient management
- ✅ Transfer history
- ✅ Real-time notifications
- ✅ Fee calculation and display

### Investment Features
- ✅ Portfolio overview
- ✅ SIP management
- ✅ Digital gold investment
- ✅ Mutual fund investments
- ✅ Performance tracking
- ✅ Goal-based investments

### Insurance Services
- ✅ Policy management
- ✅ Premium payments
- ✅ Claim filing
- ✅ Coverage details
- ✅ Beneficiary management
- ✅ Policy renewal reminders

### Agent Network
- ✅ Location-based agent finder
- ✅ Agent details and ratings
- ✅ Service mapping
- ✅ Contact information
- ✅ Operating hours
- ✅ Commission tracking

### Bill Payments
- ✅ Multiple biller categories
- ✅ Auto-pay setup
- ✅ Payment history
- ✅ Due date reminders
- ✅ Receipt management
- ✅ Payment scheduling

## 🚀 Performance Optimizations

- **Code Splitting** for faster initial load
- **Image Optimization** with caching
- **Lazy Loading** for screens and components
- **Memory Management** with proper cleanup
- **Bundle Size Optimization** with tree shaking
- **Network Optimization** with request batching

## 📈 Analytics & Monitoring

- **Crashlytics** for crash reporting (planned)
- **Performance Monitoring** (planned)
- **User Analytics** (planned)
- **Error Tracking** with detailed logging
- **Usage Statistics** for feature adoption

## 🔮 Future Enhancements

- **WebView Integration** for web features
- **Camera Integration** for document scanning
- **Voice Commands** for accessibility
- **Dark Mode** theme support
- **Widget Support** for home screen
- **Deep Linking** for external integrations
- **Push Notifications** for real-time updates
- **Biometric Payments** for enhanced security

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Contact the development team
- Check the documentation wiki
- Join the community Discord server

---

**Built with ❤️ for the Indian diaspora and digital finance revolution**