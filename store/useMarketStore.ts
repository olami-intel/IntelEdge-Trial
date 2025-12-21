
import { create } from 'zustand';
import { ASSETS, MACRO_TICKER_DATA } from '../mockData';
import { MarketAsset, MacroEvent, ViewType, AnalysisMode, ChatMessage, UserProfile, FundamentalReport, Channel, CommunityMessage } from '../types';
import { fetchLiveMarketPrices } from '../services/ai';

export interface AnalysisHistoryItem {
  id: string;
  timestamp: string;
  content: string;
  asset: string;
}

// Mock User Database for Admin
const MOCK_USERS: UserProfile[] = [
    { 
        id: 'u-admin', 
        username: 'Olami', 
        email: 'admin@inteledge.io', 
        tier: 'ADMIN', 
        isAdmin: true, 
        status: 'ACTIVE', 
        joinDate: '2024-01-01T00:00:00Z', 
        lastLogin: new Date().toISOString(),
        hasPin: true,
        biometricEnabled: true,
        notifications: { email: true, push: true }
    },
    { 
        id: 'u-101', 
        username: 'SniperFX', 
        email: 'trader1@gmail.com', 
        tier: 'PRO', 
        status: 'ACTIVE', 
        joinDate: '2024-02-15T10:30:00Z', 
        lastLogin: '2024-03-10T09:20:00Z',
        hasPin: false,
        biometricEnabled: false,
        notifications: { email: true, push: false }
    },
    { id: 'u-102', username: 'CryptoWhale', email: 'whale@eth.org', tier: 'INSTITUTIONAL', status: 'ACTIVE', joinDate: '2024-03-01T14:15:00Z', lastLogin: '2024-03-11T16:45:00Z', hasPin: true, biometricEnabled: true, notifications: { email: true, push: true } },
    { id: 'u-103', username: 'NewbieTrade', email: 'user@yahoo.com', tier: 'STANDARD', status: 'ACTIVE', joinDate: '2024-03-11T08:00:00Z', lastLogin: '2024-03-11T08:05:00Z', hasPin: false, biometricEnabled: false, notifications: { email: false, push: false } },
    { id: 'u-104', username: 'SuspiciousAct', email: 'bot@spam.net', tier: 'STANDARD', status: 'SUSPENDED', joinDate: '2024-03-05T11:20:00Z', lastLogin: '2024-03-06T12:00:00Z', hasPin: false, biometricEnabled: false, notifications: { email: false, push: false } },
];

interface MarketState {
  currentView: ViewType;
  
  // Auth State
  user: UserProfile | null;
  isAuthenticated: boolean;
  
  // Admin State
  allUsers: UserProfile[];

  activeAsset: MarketAsset;
  assets: MarketAsset[];
  macroEvents: MacroEvent[];
  
  // Dashboard Filter State
  selectedCurrency: string;
  setSelectedCurrency: (currency: string) => void;

  // Global Config State
  theme: 'DARK' | 'LIGHT';
  toggleTheme: () => void;
  globalRiskProfile: 'CONSERVATIVE' | 'STANDARD' | 'AGGRESSIVE';
  setGlobalRiskProfile: (profile: 'CONSERVATIVE' | 'STANDARD' | 'AGGRESSIVE') => void;

  // Analysis State
  analysisMode: AnalysisMode;
  analysisResult: string | null;
  analysisHistory: AnalysisHistoryItem[];
  isAnalyzing: boolean;
  uploadedImages: string[];
  
  // Watchlist State
  isWatchlistLoading: boolean;
  refreshWatchlist: () => Promise<void>;

  // Chat State
  chatMessages: ChatMessage[];
  isChatOpen: boolean;
  isChatLoading: boolean;

  // Global Notification State
  systemNotification: { message: string, type: 'info' | 'success' | 'warning' | 'error' } | null;
  showSystemNotification: (message: string, type?: 'info' | 'success' | 'warning' | 'error') => void;

  // Actions
  setActiveAsset: (ticker: string) => void;
  updateAssetData: (ticker: string, data: Partial<MarketAsset>) => void;
  setView: (view: ViewType) => void;
  setAnalysisMode: (mode: AnalysisMode) => void;
  setAnalysisResult: (result: string | null) => void;
  setIsAnalyzing: (status: boolean) => void;
  setUploadedImages: (images: string[]) => void;
  addUploadedImage: (image: string) => void;
  removeUploadedImage: (index: number) => void;
  
  toggleChat: () => void;
  addChatMessage: (message: ChatMessage) => void;
  setChatLoading: (loading: boolean) => void;

  // Auth Actions
  login: (username: string, method?: 'PASSWORD' | 'PIN' | 'BIOMETRIC', remember?: boolean) => void;
  checkAuth: () => void;
  register: (username: string, email: string) => void;
  logout: () => void;
  updateUserAvatar: (avatar: string) => void;
  updateUserTier: (tier: 'STANDARD' | 'PRO' | 'INSTITUTIONAL' | 'ADMIN') => void;
  
  // Security Actions
  updateUserPin: (pin: string) => void;
  toggleBiometrics: () => void;
  toggleNotification: (type: 'email' | 'push') => void;

  // Admin Actions
  adminUpdateUserTier: (userId: string, tier: 'STANDARD' | 'PRO' | 'INSTITUTIONAL' | 'ADMIN') => void;
  adminToggleUserStatus: (userId: string) => void;
  adminDeleteUser: (userId: string) => void;
}

export const useMarketStore = create<MarketState>((set, get) => ({
  currentView: 'LOGIN', // Default to LOGIN
  
  user: null,
  isAuthenticated: false,
  allUsers: MOCK_USERS,

  activeAsset: ASSETS[0],
  assets: ASSETS,
  macroEvents: MACRO_TICKER_DATA,

  selectedCurrency: 'ALL',
  setSelectedCurrency: (currency) => set({ selectedCurrency: currency }),

  theme: 'DARK',
  toggleTheme: () => set((state) => ({ theme: state.theme === 'DARK' ? 'LIGHT' : 'DARK' })),

  globalRiskProfile: 'STANDARD',
  setGlobalRiskProfile: (profile) => set({ globalRiskProfile: profile }),

  analysisMode: 'STANDARD',
  analysisResult: null,
  analysisHistory: [],
  isAnalyzing: false,
  uploadedImages: [],
  
  isWatchlistLoading: false,
  refreshWatchlist: async () => {
      set({ isWatchlistLoading: true });
      const { assets } = get();
      
      const updates = await fetchLiveMarketPrices(assets);
      
      if (updates && updates.length > 0) {
          set((state) => ({
              assets: state.assets.map(a => {
                  const update = updates.find(u => u.ticker === a.ticker || a.ticker.includes(u.ticker));
                  if (update) {
                      return { ...a, price: update.price, changePercent: update.changePercent };
                  }
                  return a;
              })
          }));
      }
      set({ isWatchlistLoading: false });
  },

  chatMessages: [{
    id: 'init',
    role: 'model',
    text: 'IntelEdge™ Assistant Online. Awaiting command.',
    timestamp: new Date()
  }],
  isChatOpen: false,
  isChatLoading: false,

  // --- Global Notification ---
  systemNotification: null,
  showSystemNotification: (message, type = 'info') => {
      set({ systemNotification: { message, type } });
      // Auto clear after 5 seconds
      setTimeout(() => {
          set({ systemNotification: null });
      }, 5000);
  },

  setActiveAsset: (ticker) => set((state) => ({
    activeAsset: state.assets.find(a => a.ticker === ticker) || state.activeAsset
  })),

  updateAssetData: (ticker, data) => set((state) => {
    const updatedAssets = state.assets.map(asset => 
      asset.ticker === ticker ? { ...asset, ...data } : asset
    );
    const updatedActive = updatedAssets.find(a => a.ticker === state.activeAsset.ticker) || state.activeAsset;
    
    return {
        assets: updatedAssets,
        activeAsset: updatedActive
    };
  }),

  setView: (view) => set({ currentView: view }),
  setAnalysisMode: (mode) => set({ analysisMode: mode }),
  
  setAnalysisResult: (result: string | null) => set((state) => {
    if (!result) {
        return { analysisResult: result };
    }

    // Extract asset name for history using a simple regex match on the report format
    const assetMatch = result.match(/Asset:\s*(.*?)(?:\s*\||$)/i);
    const asset = assetMatch ? assetMatch[1].trim() : 'Unknown Asset';
    
    const newItem: AnalysisHistoryItem = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      content: result,
      asset
    };

    // Keep last 5 items (Updated limit)
    const newHistory = [newItem, ...state.analysisHistory].slice(0, 5);

    return { 
        analysisResult: result, 
        analysisHistory: newHistory 
    };
  }),

  setIsAnalyzing: (status) => set({ isAnalyzing: status }),
  setUploadedImages: (images) => set({ uploadedImages: images }),
  addUploadedImage: (image) => set((state) => ({ uploadedImages: [...state.uploadedImages, image] })),
  removeUploadedImage: (index) => set((state) => ({ 
    uploadedImages: state.uploadedImages.filter((_, i) => i !== index) 
  })),
  
  toggleChat: () => set((state) => ({ isChatOpen: !state.isChatOpen })),
  addChatMessage: (msg) => set((state) => ({ chatMessages: [...state.chatMessages, msg] })),
  setChatLoading: (loading) => set({ isChatLoading: loading }),

  // Mock Auth Implementations
  login: (username, method = 'PASSWORD', remember = false) => {
    // Check if user is admin (Simple check for demo)
    const isAdmin = username.toLowerCase() === 'admin' || username.toLowerCase() === 'olami';
    // Admin user gets ADMIN tier by default
    const tier = isAdmin ? 'ADMIN' : 'PRO';

    const mockUser: UserProfile = {
      id: isAdmin ? 'u-admin' : 'u-123456',
      username: username,
      email: `${username.toLowerCase()}@inteledge.io`,
      tier: tier,
      isAdmin: isAdmin,
      status: 'ACTIVE',
      joinDate: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      hasPin: true,
      biometricEnabled: true,
      notifications: { email: true, push: true }
    };

    if (remember) {
      localStorage.setItem('intel_edge_auth', JSON.stringify({ username, token: 'mock-token-secure-v3' }));
    }

    set({
      isAuthenticated: true,
      user: mockUser,
      currentView: 'IUAS_PROTOCOL'
    });
  },

  checkAuth: () => {
    const stored = localStorage.getItem('intel_edge_auth');
    if (stored) {
      try {
        const { username } = JSON.parse(stored);
        const isAdmin = username.toLowerCase() === 'admin' || username.toLowerCase() === 'olami';
        
        set({
           isAuthenticated: true,
           user: {
             id: isAdmin ? 'u-admin' : 'u-123456',
             username: username,
             email: `${username.toLowerCase()}@inteledge.io`,
             tier: isAdmin ? 'ADMIN' : 'PRO',
             isAdmin: isAdmin,
             status: 'ACTIVE',
             joinDate: new Date().toISOString(),
             lastLogin: new Date().toISOString(),
             hasPin: true,
             biometricEnabled: true,
             notifications: { email: true, push: true }
           },
           currentView: 'IUAS_PROTOCOL'
        });
      } catch (e) {
        localStorage.removeItem('intel_edge_auth');
      }
    }
  },

  register: (username, email) => set((state) => {
    const newUser: UserProfile = {
      id: `u-${Date.now()}`,
      username: username,
      email: email,
      tier: 'STANDARD',
      status: 'ACTIVE',
      joinDate: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      hasPin: false,
      biometricEnabled: false,
      notifications: { email: true, push: true }
    };
    
    // Add to allUsers too
    return {
        isAuthenticated: true,
        user: newUser,
        allUsers: [...state.allUsers, newUser],
        currentView: 'IUAS_PROTOCOL'
    };
  }),

  logout: () => {
    localStorage.removeItem('intel_edge_auth');
    set({
      isAuthenticated: false,
      user: null,
      currentView: 'LOGIN',
      isChatOpen: false
    });
  },

  updateUserAvatar: (avatar) => set((state) => ({
    user: state.user ? { ...state.user, avatar } : null
  })),

  updateUserTier: (tier) => set((state) => ({
    user: state.user ? { ...state.user, tier } : null
  })),

  updateUserPin: (pin) => set((state) => ({
      user: state.user ? { ...state.user, hasPin: true } : null
  })),
  
  toggleBiometrics: () => set((state) => ({
      user: state.user ? { ...state.user, biometricEnabled: !state.user.biometricEnabled } : null
  })),

  toggleNotification: (type) => set((state) => {
      if (!state.user) return {};
      return {
          user: {
              ...state.user,
              notifications: {
                  ...state.user.notifications,
                  [type]: !state.user.notifications[type]
              }
          }
      };
  }),

  // --- Admin Actions ---
  adminUpdateUserTier: (userId, tier) => set((state) => ({
      allUsers: state.allUsers.map(u => u.id === userId ? { ...u, tier } : u)
  })),
  
  adminToggleUserStatus: (userId) => set((state) => ({
      allUsers: state.allUsers.map(u => u.id === userId ? { ...u, status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' } : u)
  })),

  adminDeleteUser: (userId) => set((state) => ({
      allUsers: state.allUsers.filter(u => u.id !== userId)
  }))
}));
