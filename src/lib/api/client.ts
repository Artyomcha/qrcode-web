// lib/api/client.ts
import { QUERIES, MUTATIONS, AuthResponse, EmployeeAuthResponse, PaymentConfirmation, NonfixPaymentConfirmation } from './types';

import { getSecurityHeaders } from '../security';

const GRAPHQL_ENDPOINT = process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT || 'http://localhost:8080/graphql';

// ==================== MIGRATION: CLEAN OLD LOCALSTORAGE ====================
// Удаляем ВСЕ небезопасные ключи - теперь храним ТОЛЬКО JWT!
if (typeof window !== 'undefined') {
  const hasOldKeys = localStorage.getItem('employer') || 
                     localStorage.getItem('employee') || 
                     localStorage.getItem('user_type') ||
                     localStorage.getItem('user_cache');
  if (hasOldKeys) {
    console.warn('🔐 FORTRESS MODE: Cleaning ALL localStorage data except JWT...');
    localStorage.removeItem('employer');
    localStorage.removeItem('employee');
    localStorage.removeItem('user_type');
    localStorage.removeItem('user_cache');
    console.log('✅ Zero localStorage! Only JWT token remains. Max security enabled! 🔒');
  }
}

// ==================== JWT DECODER ====================
// Декодируем JWT для получения userId (без проверки подписи - только для чтения)
function decodeJWT(token: string | null): any {
  if (!token) return null;
  
  try {
    // JWT должен иметь формат: header.payload.signature
    const parts = token.split('.');
    if (parts.length !== 3) {
      console.warn('Invalid JWT format:', token);
      return null;
    }
    
    const base64Url = parts[1];
    if (!base64Url) return null;
    
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Failed to decode JWT:', error);
    return null;
  }
}

function isJWTExpired(decoded: any): boolean {
  try {
    const exp = decoded?.exp;
    if (!exp) return false;
    const nowSeconds = Math.floor(Date.now() / 1000);
    return nowSeconds >= exp;
  } catch {
    return false;
  }
}

// ==================== BASE GRAPHQL CLIENT ====================

class GraphQLClient {
  private endpoint: string;
  private csrfToken: string | null = null;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
    this.initCSRFToken();
  }

  // Получаем CSRF токен при инициализации
  private async initCSRFToken() {
    if (typeof window === 'undefined') return;
    
    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8080';
      const response = await fetch(`${backendUrl}/api/csrf-token`);
      const data = await response.json();
      this.csrfToken = data.csrfToken;
      console.log('🔐 CSRF token initialized');
    } catch (error) {
      console.warn('Failed to get CSRF token:', error);
    }
  }

  async request<T = any>(query: string, variables?: Record<string, any>): Promise<T> {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      
      console.log('🔍 GraphQL Request Debug:');
      console.log('  - Token:', token ? 'Present' : 'Missing');
      console.log('  - Token value:', token ? token.substring(0, 20) + '...' : 'None');
      
      // Если нет CSRF токена - получаем его
      if (!this.csrfToken && typeof window !== 'undefined') {
        await this.initCSRFToken();
      }
      
      // Получаем заголовки безопасности
      const securityHeaders = getSecurityHeaders();
      
      const headers = {
        'Content-Type': 'application/json',
        ...securityHeaders, // Подпись, fingerprint, nonce, timestamp
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...(this.csrfToken && { 'X-CSRF-Token': this.csrfToken }),
      };
      
      console.log('  - Headers:', headers);
      
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ query, variables }),
      });

      if (!response.ok) {
        // Если 403 - возможно истек CSRF токен, обновляем
        if (response.status === 403) {
          await this.initCSRFToken();
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.errors) {
        throw new Error(result.errors[0].message);
      }

      return result.data;
    } catch (error) {
      console.error('GraphQL Request Error:', error);
      throw error;
    }
  }
}

const client = new GraphQLClient(GRAPHQL_ENDPOINT);

// ==================== AUTH API ====================

export const authAPI = {
  // Двухэтапный вход с кодом (новый способ)
  requestLoginCode: async (email: string, password: string, userType: 'employer' | 'employee') => {
    const data = await client.request(MUTATIONS.REQUEST_LOGIN_CODE, { email, password, userType });
    return data.requestLoginCode;
  },

  verifyLoginCode: async (email: string, code: string, userType: 'employer' | 'employee'): Promise<AuthResponse> => {
    const data = await client.request(MUTATIONS.VERIFY_LOGIN_CODE, { email, code, userType });
    const authData = data.verifyLoginCode as AuthResponse;
    
    // 🔒 FORTRESS MODE: Сохраняем ТОЛЬКО JWT токен!
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', authData.token);
      console.log('🔐 Logged in with code. JWT saved. Zero data in localStorage!');
    }
    
    return authData;
  },

  // Старый способ логина (оставляем для совместимости)
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const data = await client.request(MUTATIONS.LOGIN_EMPLOYER, { email, password });
    const authData = data.loginEmployer as AuthResponse;
    
    // 🔒 FORTRESS MODE: Сохраняем ТОЛЬКО JWT токен!
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', authData.token);
      console.log('🔐 Logged in. JWT saved. Zero data in localStorage!');
    }
    
    return authData;
  },
  
  register: async (data: {
    firstName: string;
    secondName: string;
    email: string;
    phone: string;
    password: string;
    companyName: string;
    avatarUrl?: string;
    bankAccount?: string;
  }): Promise<AuthResponse> => {
    // Map avatarUrl to avatarURL for GraphQL schema
    const mutationData = {
      ...data,
      avatarURL: data.avatarUrl,
    };
    delete (mutationData as any).avatarUrl;
    const result = await client.request(MUTATIONS.REGISTER_EMPLOYER, mutationData);
    const authData = result.registerEmployer as AuthResponse;
    
    // 🔒 FORTRESS MODE: Сохраняем ТОЛЬКО JWT токен!
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', authData.token);
      console.log('🔐 Registered. JWT saved. Zero data in localStorage!');
    }
    
    return authData;
  },
  
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.clear(); // Очищаем все (на всякий случай)
      console.log('🔐 Logged out. localStorage cleared.');
    }
  },
  
  // 🔒 FORTRESS MODE: Декодируем JWT и запрашиваем данные с сервера
  // Ничего не храним в localStorage кроме JWT!
  getCurrentUser: async () => {
    if (typeof window === 'undefined') return null;
    
    const token = localStorage.getItem('auth_token');
    if (!token) {
      console.log('No auth token found');
      return null;
    }
    
    // Декодируем JWT для получения базовой информации
    const decoded = decodeJWT(token);
    if (!decoded) {
      console.warn('Invalid JWT token, clearing localStorage');
      localStorage.clear();
      return null;
    }
    if (isJWTExpired(decoded)) {
      console.warn('JWT expired, clearing localStorage');
      localStorage.clear();
      return null;
    }
    if ((decoded as any).type && (decoded as any).type !== 'employer') {
      // Не тот тип пользователя
      console.warn('JWT user type mismatch for employer APIs. Clearing token.');
      localStorage.clear();
      return null;
    }
    
    // Запрашиваем актуальные данные с сервера
    try {
      const data = await client.request(`
        query {
          me {
            id
            firstName
            secondName
            email
            phone
            avatarUrl
            companyName
            bankAccount
            createdAt
            stripeAccountId
            stripeAccountVerified
            stripeChargesEnabled
            stripePayoutsEnabled
          }
        }
      `);
      return data.me;
    } catch (error) {
      console.error('Failed to fetch user data:', error);
      // Если токен невалиден - очищаем localStorage
      if (error instanceof Error && error.message.includes('401')) {
        console.warn('Unauthorized, clearing localStorage');
        localStorage.clear();
      }
      return null;
    }
  },
  
  isAuthenticated: (): boolean => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('auth_token');
      if (!token) return false;
      const decoded = decodeJWT(token);
      if (!decoded || isJWTExpired(decoded)) {
        localStorage.clear();
        return false;
      }
      return true;
    }
    return false;
  },

  // Employee Auth
  loginEmployee: async (email: string, password: string): Promise<EmployeeAuthResponse> => {
    const data = await client.request(MUTATIONS.LOGIN_EMPLOYEE, { email, password });
    const authData = data.loginEmployee as EmployeeAuthResponse;
    
    // 🔒 FORTRESS MODE: Сохраняем ТОЛЬКО JWT токен!
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', authData.token);
      console.log('🔐 Employee logged in. JWT saved. Zero data in localStorage!');
    }
    
    return authData;
  },

  // 🔒 FORTRESS MODE: Декодируем JWT и запрашиваем данные с сервера
  getCurrentEmployee: async () => {
    if (typeof window === 'undefined') return null;
    
    const token = localStorage.getItem('auth_token');
    if (!token) {
      console.log('No auth token found');
      return null;
    }
    
    // Декодируем JWT
    const decoded = decodeJWT(token);
    if (!decoded) {
      console.warn('Invalid JWT token, clearing localStorage');
      localStorage.clear();
      return null;
    }
    if (isJWTExpired(decoded)) {
      console.warn('JWT expired, clearing localStorage');
      localStorage.clear();
      return null;
    }
    if ((decoded as any).type && (decoded as any).type !== 'employee') {
      console.warn('JWT user type mismatch for employee APIs. Clearing token.');
      localStorage.clear();
      return null;
    }
    
    // Запрашиваем актуальные данные с сервера
    try {
      const data = await client.request(`
        query {
          meEmployee {
            id
            firstName
            secondName
            email
            phone
            avatarUrl
            role
            companyName
            createdAt
            stripeAccountId
            stripeAccountVerified
            stripeChargesEnabled
            stripePayoutsEnabled
          }
        }
      `);
      return data.meEmployee;
    } catch (error) {
      console.error('Failed to fetch employee data:', error);
      // Если токен невалиден - очищаем localStorage
      if (error instanceof Error && error.message.includes('401')) {
        console.warn('Unauthorized, clearing localStorage');
        localStorage.clear();
      }
      return null;
    }
  },

  // 🔒 FORTRESS MODE: Определяем тип пользователя из JWT
  getUserType: (): 'employer' | 'employee' | null => {
    if (typeof window === 'undefined') return null;
    
    const token = localStorage.getItem('auth_token');
    if (!token) {
      console.log('No auth token for getUserType');
      return null;
    }
    
    const decoded = decodeJWT(token);
    if (!decoded) {
      console.warn('Invalid JWT in getUserType');
      return null;
    }
    
    // Определяем тип по наличию определенных полей в JWT
    // или по отдельному полю type если оно есть
    return decoded.type || (decoded.role ? 'employee' : 'employer');
  },
};

// ==================== EMPLOYER API ====================

export const employerAPI = {
  getAll: () => client.request(QUERIES.GET_ALL_EMPLOYERS),
  
  getByEmail: (email: string) => 
    client.request(QUERIES.GET_EMPLOYER_BY_EMAIL, { email }),
  
  getByCompany: (companyName: string) => 
    client.request(QUERIES.GET_EMPLOYERS_BY_COMPANY, { companyName }),
  
  register: (data: {
    firstName: string;
    secondName: string;
    email: string;
    phone: string;
    password: string;
    companyName: string;
    bankAccount: string;
    avatarUrl?: string;
  }) => client.request(MUTATIONS.REGISTER_EMPLOYER, data),
  
  update: (id: string, data: {
    firstName?: string;
    secondName?: string;
    avatarUrl?: string;
    phone?: string;
    bankAccount?: string;
  }) => client.request(MUTATIONS.UPDATE_EMPLOYER, { id, ...data }),
};

// ==================== EMPLOYEE API ====================

export const employeeAPI = {
  getAll: () => client.request(QUERIES.GET_ALL_EMPLOYEES),
  
  getByEmail: (email: string) => 
    client.request(QUERIES.GET_EMPLOYEE_BY_EMAIL, { email }),
  
  getByCompany: (companyName: string) => 
    client.request(QUERIES.GET_EMPLOYEES_BY_COMPANY, { companyName }),
  
  register: (data: {
    firstName: string;
    secondName: string;
    role: string;
    email: string;
    phone: string;
    password: string;
    companyName: string;
    avatarUrl?: string;
  }) => {
    const payload: any = { ...data };
    if (payload.avatarUrl !== undefined) {
      payload.avatarURL = payload.avatarUrl;
      delete payload.avatarUrl;
    }
    return client.request(MUTATIONS.REGISTER_EMPLOYEE, payload);
  },
  
  update: (id: string, data: {
    firstName?: string;
    secondName?: string;
    role?: string;
    avatarUrl?: string;
    phone?: string;
  }) => {
    const payload: any = { id, ...data };
    if (payload.avatarUrl !== undefined) {
      payload.avatarURL = payload.avatarUrl;
      delete payload.avatarUrl;
    }
    return client.request(MUTATIONS.UPDATE_EMPLOYEE, payload);
  },
  
  delete: (id: string) => client.request(MUTATIONS.DELETE_EMPLOYEE, { id }),
};

// ==================== CHECKOUT API ====================

export const checkoutAPI = {
  getAll: () => client.request(QUERIES.GET_ALL_CHECKOUTS),
  
  getByCompany: (companyName: string) => 
    client.request(QUERIES.GET_CHECKOUTS_BY_COMPANY, { companyName }),
  
  create: (data: {
    companyName: string;
    type: 'fix' | 'nonfix';
    amount?: number;
  }) => client.request(MUTATIONS.CREATE_CHECKOUT, data),
};

// ==================== NONFIX PAYMENT API ====================

export const nonfixPaymentAPI = {
  getAll: () => client.request(QUERIES.GET_ALL_NONFIX_PAYMENTS),
  
  getByEmployee: (employeeId: number) => 
    client.request(QUERIES.GET_NONFIX_PAYMENTS_BY_EMPLOYEE, { employeeId }),
  
  getByCheckout: (checkoutId: number) => 
    client.request(QUERIES.GET_NONFIX_PAYMENTS_BY_CHECKOUT, { checkoutId }),
  
  create: (data: {
    employeeId: number;
    companyName: string;
  }) => client.request(MUTATIONS.CREATE_NONFIX_PAYMENT, data),
  
  update: (id: string, data: {
    amount?: number;
    notes?: string;
  }) => client.request(MUTATIONS.UPDATE_NONFIX_PAYMENT, { id, ...data }),
  
  confirm: async (id: string): Promise<NonfixPaymentConfirmation> => {
    const data = await client.request(MUTATIONS.CONFIRM_NONFIX_PAYMENT, { id });
    return data.confirmNonfixPayment as NonfixPaymentConfirmation;
  },
  
  complete: (id: string) => 
    client.request(MUTATIONS.COMPLETE_NONFIX_PAYMENT, { id }),
  
  cancel: (id: string) => 
    client.request(MUTATIONS.CANCEL_NONFIX_PAYMENT, { id }),
};

// ==================== FIX PAYMENT API ====================

export const fixPaymentAPI = {
  getAll: () => client.request(QUERIES.GET_ALL_FIX_PAYMENTS),
  
  getByCheckout: (checkoutId: number) => 
    client.request(QUERIES.GET_FIX_PAYMENTS_BY_CHECKOUT, { checkoutId }),
  
  create: (data: {
    companyName: string;
    amount: number;
  }) => client.request(MUTATIONS.CREATE_FIX_PAYMENT, data),
  
  confirm: async (id: string): Promise<PaymentConfirmation> => {
    const data = await client.request(MUTATIONS.CONFIRM_FIX_PAYMENT, { id });
    return data.confirmFixPayment as PaymentConfirmation;
  },
  
  complete: (id: string) => 
    client.request(MUTATIONS.COMPLETE_FIX_PAYMENT, { id }),
  
  cancel: (id: string) => 
    client.request(MUTATIONS.CANCEL_FIX_PAYMENT, { id }),
};

// ==================== TIPS REPORT API ====================

export const tipsAPI = {
  getEmployeeReport: (employeeId: number) => 
    client.request(QUERIES.GET_EMPLOYEE_TIPS_REPORT, { employeeId }),
  
  getCompanyReport: (companyName: string) => 
    client.request(QUERIES.GET_COMPANY_TIPS_REPORT, { companyName }),
};

// ==================== SUBSCRIPTION API ====================

export const subscriptionAPI = {
  get: (companyName: string) => 
    client.request(QUERIES.GET_SUBSCRIPTION, { companyName }),
  
  create: (data: {
    companyName: string;
    planType: string;
    monthlyFee: number;
  }) => client.request(MUTATIONS.CREATE_SUBSCRIPTION, data),
  
  activate: (data: {
    companyName: string;
    durationMonths: number;
  }) => client.request(MUTATIONS.ACTIVATE_SUBSCRIPTION, data),
  
  recordPayment: (data: {
    companyName: string;
    amount: number;
  }) => client.request(MUTATIONS.RECORD_SUBSCRIPTION_PAYMENT, data),
};

// ==================== COMPLEX QUERIES API ====================

export const companyAPI = {
  // Get all unique company names from employers
  getAll: async (): Promise<string[]> => {
    const data = await client.request(QUERIES.GET_ALL_EMPLOYERS);
    const employers = data.employers || [];
    // Extract unique company names
    const companyNames = [...new Set(employers.map((e: any) => e.companyName as string))];
    return companyNames.sort() as string[];
  },

  getFullInfo: (companyName: string) => 
    client.request(QUERIES.GET_COMPANY_FULL_INFO, { companyName }),
  
  getFullInfoWithTips: (companyName: string) => 
    client.request(QUERIES.GET_COMPANY_FULL_INFO_WITH_TIPS, { companyName }),
};

export const terminalAPI = {
  getAll: () => client.request(QUERIES.TERMINALS),
  create: (terminalId: string, name: string, location?: string) => 
    client.request(MUTATIONS.CREATE_TERMINAL, { terminalId, name, location }),
  update: (id: string, name?: string, location?: string, status?: string) => 
    client.request(MUTATIONS.UPDATE_TERMINAL, { id, name, location, status }),
  delete: (id: string) => 
    client.request(MUTATIONS.DELETE_TERMINAL, { id }),
  regenerateSecret: (id: string) => 
    client.request(MUTATIONS.REGENERATE_TERMINAL_SECRET, { id }),
};

// ==================== VERIFICATION API ====================

export const verificationAPI = {
  startEmployerVerification: async (): Promise<string> => {
    const data = await client.request(MUTATIONS.START_EMPLOYER_VERIFICATION);
    return data.startEmployerVerification.url;
  },
  
  startEmployeeVerification: async (): Promise<string> => {
    const data = await client.request(MUTATIONS.START_EMPLOYEE_VERIFICATION);
    return data.startEmployeeVerification.url;
  },
  
  refreshStatus: async (): Promise<boolean> => {
    const data = await client.request(MUTATIONS.REFRESH_VERIFICATION_STATUS);
    return data.refreshVerificationStatus;
  },
};

// ==================== EXPORT DEFAULT CLIENT ====================

export default {
  auth: authAPI,
  employer: employerAPI,
  employee: employeeAPI,
  checkout: checkoutAPI,
  nonfixPayment: nonfixPaymentAPI,
  fixPayment: fixPaymentAPI,
  tips: tipsAPI,
  subscription: subscriptionAPI,
  company: companyAPI,
  terminal: terminalAPI,
  verification: verificationAPI,
};