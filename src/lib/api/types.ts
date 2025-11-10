// lib/api/types.ts
// ==================== TYPES ====================

export interface Employer {
  id: string;
  firstName: string;
  secondName: string;
  email: string;
  avatarUrl?: string;
  phone: string;
  companyName: string;
  bankAccount: string;
  createdAt: string;
  stripeAccountId?: string;
  stripeAccountVerified: boolean;
  stripeChargesEnabled: boolean;
  stripePayoutsEnabled: boolean;
}

export interface AuthResponse {
  employer: Employer;
  token: string;
}

export interface EmployeeAuthResponse {
  employee: Employee;
  token: string;
}

export interface CodeSentResponse {
  success: boolean;
  message: string;
  canResendIn: number;  // Секунд до возможности повторной отправки
}

export interface Employee {
  id: string;
  firstName: string;
  secondName: string;
  role: string;
  email: string;
  avatarUrl?: string;
  phone: string;
  companyName: string;
  createdAt: string;
  stripeAccountId?: string;
  stripeAccountVerified: boolean;
  stripeChargesEnabled: boolean;
  stripePayoutsEnabled: boolean;
}

export interface Checkout {
  id: string;
  companyName: string;
  type: 'fix' | 'nonfix';
  amount?: number;
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface NonfixPayment {
  id: string;
  checkoutId: string;
  employeeId: string;
  amount?: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
  employee?: Employee;
  checkout?: Checkout;
}

export interface FixPayment {
  id: string;
  checkoutId: string;
  amount: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
  checkout?: Checkout;
}

export interface PaymentConfirmation {
  payment: FixPayment;
  clientSecret: string;
  paymentIntentId: string;
}

export interface NonfixPaymentConfirmation {
  payment: NonfixPayment;
  clientSecret: string;
  paymentIntentId: string;
}

export interface TipsReport {
  employeeId: string;
  employeeName: string;
  totalTips: number;
  tipsCount: number;
  payments: Array<{
    id: string;
    amount: number;
    date: string;
    status: string;
    notes?: string;
  }>;
}

export interface CompanyTipsReport {
  companyName: string;
  totalTips: number;
  employeeReports: Array<{
    employeeId: string;
    employeeName: string;
    totalTips: number;
    tipsCount: number;
  }>;
}

export interface Subscription {
  id: string;
  companyName: string;
  planType: string;
  monthlyFee: number;
  isActive: boolean;
  currentPeriodEnd?: string;
}

// ==================== GRAPHQL QUERIES ====================

export const QUERIES = {
  // Employer Queries
  GET_ALL_EMPLOYERS: `
    query GetAllEmployers {
      employers {
        id
        firstName
        secondName
        email
        avatarUrl
        phone
        companyName
        bankAccount
        createdAt
      }
    }
  `,

  GET_EMPLOYER_BY_EMAIL: `
    query GetEmployerByEmail($email: String!) {
      employerByEmail(email: $email) {
        id
        firstName
        secondName
        email
        companyName
        phone
        bankAccount
        createdAt
      }
    }
  `,

  GET_EMPLOYERS_BY_COMPANY: `
    query GetEmployersByCompany($companyName: String!) {
      employersByCompany(companyName: $companyName) {
        id
        firstName
        secondName
        email
        phone
        bankAccount
        createdAt
      }
    }
  `,

  // Employee Queries
  GET_ALL_EMPLOYEES: `
    query GetAllEmployees {
      employees {
        id
        firstName
        secondName
        role
        email
        avatarUrl
        phone
        companyName
        createdAt
      }
    }
  `,

  GET_EMPLOYEE_BY_EMAIL: `
    query GetEmployeeByEmail($email: String!) {
      employeeByEmail(email: $email) {
        id
        firstName
        secondName
        role
        email
        companyName
        phone
        createdAt
      }
    }
  `,

  GET_EMPLOYEES_BY_COMPANY: `
    query GetEmployeesByCompany($companyName: String!) {
      employeesByCompany(companyName: $companyName) {
        id
        firstName
        secondName
        role
        email
        phone
        createdAt
      }
    }
  `,

  // Tips Report Queries
  GET_EMPLOYEE_TIPS_REPORT: `
    query GetEmployeeTipsReport($employeeId: Int!) {
      employeeTipsReport(employeeId: $employeeId) {
        employeeId
        employeeName
        totalTips
        tipsCount
        payments {
          id
          amount
          date
          status
          notes
        }
      }
    }
  `,

  GET_COMPANY_TIPS_REPORT: `
    query GetCompanyTipsReport($companyName: String!) {
      companyTipsReport(companyName: $companyName) {
        companyName
        totalTips
        employeeReports {
          employeeId
          employeeName
          totalTips
          tipsCount
        }
      }
    }
  `,

  // Checkout Queries
  GET_ALL_CHECKOUTS: `
    query GetAllCheckouts {
      checkouts {
        id
        companyName
        type
        amount
        status
        createdAt
      }
    }
  `,

  GET_CHECKOUTS_BY_COMPANY: `
    query GetCheckoutsByCompany($companyName: String!) {
      checkoutsByCompany(companyName: $companyName) {
        id
        type
        amount
        status
        createdAt
      }
    }
  `,

  // Nonfix Payment Queries
  GET_ALL_NONFIX_PAYMENTS: `
    query GetAllNonfixPayments {
      nonfixPayments {
        id
        checkoutId
        employeeId
        amount
        status
        notes
        createdAt
        employee {
          firstName
          secondName
          role
        }
        checkout {
          companyName
          type
          amount
          status
        }
      }
    }
  `,

  GET_NONFIX_PAYMENTS_BY_EMPLOYEE: `
    query GetNonfixPaymentsByEmployee($employeeId: Int!) {
      nonfixPaymentsByEmployee(employeeId: $employeeId) {
        id
        amount
        status
        notes
        createdAt
        checkout {
          companyName
          amount
          status
        }
      }
    }
  `,

  GET_NONFIX_PAYMENTS_BY_CHECKOUT: `
    query GetNonfixPaymentsByCheckout($checkoutId: Int!) {
      nonfixPaymentsByCheckout(checkoutId: $checkoutId) {
        id
        employeeId
        amount
        status
        notes
        employee {
          firstName
          secondName
        }
      }
    }
  `,

  // Fix Payment Queries
  GET_ALL_FIX_PAYMENTS: `
    query GetAllFixPayments {
      fixPayments {
        id
        checkoutId
        amount
        status
        createdAt
        checkout {
          companyName
          type
          status
        }
      }
    }
  `,

  GET_FIX_PAYMENTS_BY_CHECKOUT: `
    query GetFixPaymentsByCheckout($checkoutId: Int!) {
      fixPaymentsByCheckout(checkoutId: $checkoutId) {
        id
        amount
        status
        createdAt
      }
    }
  `,

  // Complex Queries
  GET_COMPANY_FULL_INFO: `
    query GetCompanyFullInfo($companyName: String!) {
      employers: employersByCompany(companyName: $companyName) {
        id
        firstName
        secondName
        email
        bankAccount
      }
      employees: employeesByCompany(companyName: $companyName) {
        id
        firstName
        secondName
        role
      }
      checkouts: checkoutsByCompany(companyName: $companyName) {
        id
        type
        amount
        status
      }
    }
  `,

  GET_COMPANY_FULL_INFO_WITH_TIPS: `
    query GetCompanyFullInfoWithTips($companyName: String!) {
      employers: employersByCompany(companyName: $companyName) {
        id
        firstName
        email
      }
      employees: employeesByCompany(companyName: $companyName) {
        id
        firstName
        secondName
        role
      }
      tipsReport: companyTipsReport(companyName: $companyName) {
        totalTips
        employeeReports {
          employeeName
          totalTips
          tipsCount
        }
      }
    }
  `,

  // Subscription Queries
  GET_SUBSCRIPTION: `
    query GetSubscription($companyName: String!) {
      subscription(companyName: $companyName) {
        id
        companyName
        planType
        monthlyFee
        isActive
        currentPeriodEnd
      }
    }
  `,

  // Terminal Queries
  TERMINALS: `
    query GetTerminals {
      terminals {
        id
        terminalId
        name
        location
        status
        createdAt
        updatedAt
        lastSeen
        requestCount
        secretKey
      }
    }
  `,
};

// ==================== GRAPHQL MUTATIONS ====================

export const MUTATIONS = {
  // Auth Mutations
  LOGIN_EMPLOYER: `
    mutation LoginEmployer($email: String!, $password: String!) {
      loginEmployer(email: $email, password: $password) {
        employer {
          id
          firstName
          secondName
          email
          phone
          companyName
          avatarUrl
          bankAccount
          createdAt
        }
        token
      }
    }
  `,

  LOGIN_EMPLOYEE: `
    mutation LoginEmployee($email: String!, $password: String!) {
      loginEmployee(email: $email, password: $password) {
        employee {
          id
          firstName
          secondName
          role
          email
          phone
          companyName
          avatarUrl
          createdAt
        }
        token
      }
    }
  `,

  // Email verification login (двухэтапный вход)
  REQUEST_LOGIN_CODE: `
    mutation RequestLoginCode($email: String!, $password: String!, $userType: String!) {
      requestLoginCode(email: $email, password: $password, userType: $userType) {
        success
        message
        canResendIn
      }
    }
  `,

  VERIFY_LOGIN_CODE: `
    mutation VerifyLoginCode($email: String!, $code: String!, $userType: String!) {
      verifyLoginCode(email: $email, code: $code, userType: $userType) {
        employer {
          id
          firstName
          secondName
          email
          phone
          companyName
          avatarUrl
          bankAccount
          createdAt
          stripeAccountId
          stripeAccountVerified
          stripeChargesEnabled
          stripePayoutsEnabled
        }
        token
      }
    }
  `,

  // Employer Mutations
  REGISTER_EMPLOYER: `
    mutation RegisterEmployer(
      $firstName: String!
      $secondName: String!
      $email: String!
      $avatarURL: String
      $phone: String!
      $password: String!
      $companyName: String!
      $bankAccount: String
    ) {
      registerEmployer(
        firstName: $firstName
        secondName: $secondName
        email: $email
        avatarURL: $avatarURL
        phone: $phone
        password: $password
        companyName: $companyName
        bankAccount: $bankAccount
      ) {
        employer {
          id
          firstName
          secondName
          email
          phone
          companyName
          avatarUrl
          bankAccount
          createdAt
        }
        token
      }
    }
  `,

  UPDATE_EMPLOYER: `
    mutation UpdateEmployer(
      $id: ID!
      $firstName: String
      $secondName: String
      $avatarUrl: String
      $phone: String
      $bankAccount: String
    ) {
      updateEmployer(
        id: $id
        firstName: $firstName
        secondName: $secondName
        avatarUrl: $avatarUrl
        phone: $phone
        bankAccount: $bankAccount
      ) {
        id
        firstName
        secondName
        avatarUrl
        phone
        bankAccount
      }
    }
  `,

  // Employee Mutations
  REGISTER_EMPLOYEE: `
    mutation RegisterEmployee(
      $firstName: String!
      $secondName: String!
      $role: String!
      $email: String!
      $avatarURL: String
      $phone: String!
      $password: String!
      $companyName: String!
    ) {
      registerEmployee(
        firstName: $firstName
        secondName: $secondName
        role: $role
        email: $email
        avatarURL: $avatarURL
        phone: $phone
        password: $password
        companyName: $companyName
      ) {
        id
        firstName
        secondName
        role
        email
        companyName
        createdAt
      }
    }
  `,

  UPDATE_EMPLOYEE: `
    mutation UpdateEmployee(
      $id: ID!
      $firstName: String
      $secondName: String
      $role: String
      $avatarURL: String
      $phone: String
    ) {
      updateEmployee(
        id: $id
        firstName: $firstName
        secondName: $secondName
        role: $role
        avatarURL: $avatarURL
        phone: $phone
      ) {
        id
        firstName
        secondName
        role
        avatarUrl
        phone
      }
    }
  `,

  DELETE_EMPLOYEE: `
    mutation DeleteEmployee($id: ID!) {
      deleteEmployee(id: $id)
    }
  `,

  // Checkout Mutations
  CREATE_CHECKOUT: `
    mutation CreateCheckout(
      $companyName: String!
      $type: String!
      $amount: Float
    ) {
      createCheckout(
        companyName: $companyName
        type: $type
        amount: $amount
      ) {
        id
        companyName
        type
        amount
        status
        createdAt
      }
    }
  `,

  // Nonfix Payment Mutations
  CREATE_NONFIX_PAYMENT: `
    mutation CreateNonfixPayment(
      $employeeId: Int!
      $companyName: String!
    ) {
      createNonfixPayment(
        employeeId: $employeeId
        companyName: $companyName
      ) {
        id
        checkoutId
        employeeId
        amount
        status
        createdAt
        checkout {
          id
          type
          amount
          status
        }
      }
    }
  `,

  UPDATE_NONFIX_PAYMENT: `
    mutation UpdateNonfixPayment(
      $id: ID!
      $amount: Float
      $notes: String
    ) {
      updateNonfixPayment(
        id: $id
        amount: $amount
        notes: $notes
      ) {
        id
        amount
        notes
        status
        checkout {
          amount
          status
        }
      }
    }
  `,

  CONFIRM_NONFIX_PAYMENT: `
    mutation ConfirmNonfixPayment($id: ID!) {
      confirmNonfixPayment(id: $id) {
        payment {
          id
          checkoutId
          employeeId
          amount
          status
          notes
          createdAt
          checkout {
            id
            companyName
            type
            amount
            status
          }
        }
        clientSecret
        paymentIntentId
      }
    }
  `,

  COMPLETE_NONFIX_PAYMENT: `
    mutation CompleteNonfixPayment($id: ID!) {
      completeNonfixPayment(id: $id) {
        id
        status
        checkout {
          status
        }
      }
    }
  `,

  CANCEL_NONFIX_PAYMENT: `
    mutation CancelNonfixPayment($id: ID!) {
      cancelNonfixPayment(id: $id) {
        id
      }
    }
  `,

  // Fix Payment Mutations
  CREATE_FIX_PAYMENT: `
    mutation CreateFixPayment(
      $companyName: String!
      $amount: Float!
    ) {
      createFixPayment(
        companyName: $companyName
        amount: $amount
      ) {
        id
        checkoutId
        amount
        status
        createdAt
        checkout {
          id
          type
          amount
          status
        }
      }
    }
  `,

  CONFIRM_FIX_PAYMENT: `
    mutation ConfirmFixPayment($id: ID!) {
      confirmFixPayment(id: $id) {
        payment {
          id
          checkoutId
          amount
          status
          createdAt
          checkout {
            id
            companyName
            type
            amount
            status
          }
        }
        clientSecret
        paymentIntentId
      }
    }
  `,

  COMPLETE_FIX_PAYMENT: `
    mutation CompleteFixPayment($id: ID!) {
      completeFixPayment(id: $id) {
        id
        status
        checkout {
          status
        }
      }
    }
  `,

  CANCEL_FIX_PAYMENT: `
    mutation CancelFixPayment($id: ID!) {
      cancelFixPayment(id: $id) {
        id
      }
    }
  `,

  // Subscription Mutations
  CREATE_SUBSCRIPTION: `
    mutation CreateSubscription(
      $companyName: String!
      $planType: String!
      $monthlyFee: Float!
    ) {
      createSubscription(
        companyName: $companyName
        planType: $planType
        monthlyFee: $monthlyFee
      ) {
        id
        isActive
      }
    }
  `,

  ACTIVATE_SUBSCRIPTION: `
    mutation ActivateSubscription(
      $companyName: String!
      $durationMonths: Int!
    ) {
      activateSubscription(
        companyName: $companyName
        durationMonths: $durationMonths
      ) {
        id
        isActive
        currentPeriodEnd
      }
    }
  `,

  RECORD_SUBSCRIPTION_PAYMENT: `
    mutation RecordSubscriptionPayment(
      $companyName: String!
      $amount: Float!
    ) {
      recordSubscriptionPayment(
        companyName: $companyName
        amount: $amount
      ) {
        id
        amount
      }
    }
  `,

  // Terminal Mutations
  CREATE_TERMINAL: `
    mutation CreateTerminal($terminalId: String!, $name: String!, $location: String) {
      createTerminal(terminalId: $terminalId, name: $name, location: $location) {
        id
        terminalId
        name
        location
        status
        secretKey
        createdAt
      }
    }
  `,

  UPDATE_TERMINAL: `
    mutation UpdateTerminal($id: ID!, $name: String, $location: String, $status: String) {
      updateTerminal(id: $id, name: $name, location: $location, status: $status) {
        id
        terminalId
        name
        location
        status
        updatedAt
      }
    }
  `,

  DELETE_TERMINAL: `
    mutation DeleteTerminal($id: ID!) {
      deleteTerminal(id: $id)
    }
  `,

  REGENERATE_TERMINAL_SECRET: `
    mutation RegenerateTerminalSecret($id: ID!) {
      regenerateTerminalSecret(id: $id) {
        id
        terminalId
        secretKey
        updatedAt
      }
    }
  `,

  // Stripe Verification Mutations
  START_EMPLOYER_VERIFICATION: `
    mutation StartEmployerVerification {
      startEmployerVerification {
        url
      }
    }
  `,

  START_EMPLOYEE_VERIFICATION: `
    mutation StartEmployeeVerification {
      startEmployeeVerification {
        url
      }
    }
  `,

  REFRESH_VERIFICATION_STATUS: `
    mutation RefreshVerificationStatus {
      refreshVerificationStatus
    }
  `,
};