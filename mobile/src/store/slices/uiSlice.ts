import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ModalState {
  isVisible: boolean;
  type: 'loading' | 'error' | 'success' | 'warning' | 'info' | 'custom';
  title?: string;
  message?: string;
  data?: any;
}

interface UIState {
  isLoading: boolean;
  loadingMessage: string;
  modals: ModalState[];
  isNetworkError: boolean;
  currentScreen: string;
  previousScreen?: string;
  showFloatingActionButton: boolean;
  floatingActionButtonType?: 'add' | 'transfer' | 'support';
  refreshControl: {
    isRefreshing: boolean;
    lastRefreshTime: string | null;
  };
  orientation: 'portrait' | 'landscape';
  keyboardHeight: number;
  safeAreaInsets: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  tabs: {
    activeTab: number;
    tabBarHeight: number;
    isTabBarVisible: boolean;
  };
  header: {
    isVisible: boolean;
    height: number;
    title: string;
    showBackButton: boolean;
    showMenuButton: boolean;
  };
  bottomSheet: {
    isVisible: boolean;
    snapPoints: number[];
    index: number;
    content?: any;
  };
  pullToRefresh: {
    enabled: boolean;
    threshold: number;
  };
  animations: {
    enabled: boolean;
    duration: number;
    easing: string;
  };
  layout: {
    screenWidth: number;
    screenHeight: number;
    isTablet: boolean;
    isLandscape: boolean;
  };
}

const initialState: UIState = {
  isLoading: false,
  loadingMessage: '',
  modals: [],
  isNetworkError: false,
  currentScreen: 'Home',
  previousScreen: undefined,
  showFloatingActionButton: false,
  floatingActionButtonType: undefined,
  refreshControl: {
    isRefreshing: false,
    lastRefreshTime: null,
  },
  orientation: 'portrait',
  keyboardHeight: 0,
  safeAreaInsets: {
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  tabs: {
    activeTab: 0,
    tabBarHeight: 50,
    isTabBarVisible: true,
  },
  header: {
    isVisible: true,
    height: 60,
    title: 'IndiRemit',
    showBackButton: false,
    showMenuButton: false,
  },
  bottomSheet: {
    isVisible: false,
    snapPoints: ['25%', '50%', '90%'],
    index: -1,
    content: undefined,
  },
  pullToRefresh: {
    enabled: true,
    threshold: 100,
  },
  animations: {
    enabled: true,
    duration: 300,
    easing: 'ease-in-out',
  },
  layout: {
    screenWidth: 375,
    screenHeight: 812,
    isTablet: false,
    isLandscape: false,
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<{ isLoading: boolean; message?: string }>) => {
      state.isLoading = action.payload.isLoading;
      if (action.payload.message) {
        state.loadingMessage = action.payload.message;
      } else {
        state.loadingMessage = '';
      }
    },
    showLoadingModal: (state, action: PayloadAction<string>) => {
      state.isLoading = true;
      state.loadingMessage = action.payload;
    },
    hideLoadingModal: (state) => {
      state.isLoading = false;
      state.loadingMessage = '';
    },
    showModal: (state, action: PayloadAction<Omit<ModalState, 'isVisible'>>) => {
      const newModal: ModalState = {
        ...action.payload,
        isVisible: true,
      };
      state.modals.push(newModal);
    },
    hideModal: (state, action: PayloadAction<number>) => {
      if (action.payload >= 0 && action.payload < state.modals.length) {
        state.modals[action.payload].isVisible = false;
      }
    },
    hideAllModals: (state) => {
      state.modals.forEach(modal => {
        modal.isVisible = false;
      });
    },
    removeModal: (state, action: PayloadAction<number>) => {
      if (action.payload >= 0 && action.payload < state.modals.length) {
        state.modals.splice(action.payload, 1);
      }
    },
    setNetworkError: (state, action: PayloadAction<boolean>) => {
      state.isNetworkError = action.payload;
    },
    setCurrentScreen: (state, action: PayloadAction<{ screen: string; previousScreen?: string }>) => {
      state.previousScreen = state.currentScreen;
      state.currentScreen = action.payload.screen;
      if (action.payload.previousScreen) {
        state.previousScreen = action.payload.previousScreen;
      }
    },
    showFloatingActionButton: (state, action: PayloadAction<{ type: 'add' | 'transfer' | 'support' }>) => {
      state.showFloatingActionButton = true;
      state.floatingActionButtonType = action.payload.type;
    },
    hideFloatingActionButton: (state) => {
      state.showFloatingActionButton = false;
      state.floatingActionButtonType = undefined;
    },
    setRefreshing: (state, action: PayloadAction<boolean>) => {
      state.refreshControl.isRefreshing = action.payload;
      if (!action.payload) {
        state.refreshControl.lastRefreshTime = new Date().toISOString();
      }
    },
    updateRefreshTime: (state) => {
      state.refreshControl.lastRefreshTime = new Date().toISOString();
    },
    setOrientation: (state, action: PayloadAction<'portrait' | 'landscape'>) => {
      state.orientation = action.payload;
    },
    setKeyboardHeight: (state, action: PayloadAction<number>) => {
      state.keyboardHeight = action.payload;
    },
    setSafeAreaInsets: (state, action: PayloadAction<{ top?: number; bottom?: number; left?: number; right?: number }>) => {
      state.safeAreaInsets = { ...state.safeAreaInsets, ...action.payload };
    },
    setActiveTab: (state, action: PayloadAction<number>) => {
      state.tabs.activeTab = action.payload;
    },
    setTabBarVisible: (state, action: PayloadAction<boolean>) => {
      state.tabs.isTabBarVisible = action.payload;
    },
    setHeaderState: (state, action: PayloadAction<{ 
      isVisible?: boolean; 
      title?: string; 
      showBackButton?: boolean; 
      showMenuButton?: boolean; 
    }>) => {
      if (action.payload.isVisible !== undefined) state.header.isVisible = action.payload.isVisible;
      if (action.payload.title !== undefined) state.header.title = action.payload.title;
      if (action.payload.showBackButton !== undefined) state.header.showBackButton = action.payload.showBackButton;
      if (action.payload.showMenuButton !== undefined) state.header.showMenuButton = action.payload.showMenuButton;
    },
    showBottomSheet: (state, action: PayloadAction<{ content: any; snapPoints?: number[] }>) => {
      state.bottomSheet.isVisible = true;
      state.bottomSheet.content = action.payload.content;
      if (action.payload.snapPoints) {
        state.bottomSheet.snapPoints = action.payload.snapPoints;
      }
    },
    hideBottomSheet: (state) => {
      state.bottomSheet.isVisible = false;
      state.bottomSheet.content = undefined;
    },
    setBottomSheetIndex: (state, action: PayloadAction<number>) => {
      state.bottomSheet.index = action.payload;
    },
    setLayout: (state, action: PayloadAction<{ screenWidth?: number; screenHeight?: number; isTablet?: boolean }>) => {
      if (action.payload.screenWidth !== undefined) state.layout.screenWidth = action.payload.screenWidth;
      if (action.payload.screenHeight !== undefined) state.layout.screenHeight = action.payload.screenHeight;
      if (action.payload.isTablet !== undefined) state.layout.isTablet = action.payload.isTablet;
    },
    setAnimationsEnabled: (state, action: PayloadAction<boolean>) => {
      state.animations.enabled = action.payload;
    },
    resetUIState: (state) => {
      state.isLoading = false;
      state.loadingMessage = '';
      state.modals = [];
      state.isNetworkError = false;
      state.refreshControl.isRefreshing = false;
      state.keyboardHeight = 0;
    },
  },
});

export const {
  setLoading,
  showLoadingModal,
  hideLoadingModal,
  showModal,
  hideModal,
  hideAllModals,
  removeModal,
  setNetworkError,
  setCurrentScreen,
  showFloatingActionButton,
  hideFloatingActionButton,
  setRefreshing,
  updateRefreshTime,
  setOrientation,
  setKeyboardHeight,
  setSafeAreaInsets,
  setActiveTab,
  setTabBarVisible,
  setHeaderState,
  showBottomSheet,
  hideBottomSheet,
  setBottomSheetIndex,
  setLayout,
  setAnimationsEnabled,
  resetUIState,
} = uiSlice.actions;

export default uiSlice.reducer;