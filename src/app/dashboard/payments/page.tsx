'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api/client';
import { ConsoleInterface } from '@/components/dashboard/ConsoleInterface';
import { FixedPaymentCreator } from '@/components/dashboard/FixedPaymentCreator';
import { EmployeeSelector } from '@/components/dashboard/EmployeeSelector';
import { NonFixedPaymentForm } from '@/components/dashboard/NonFixedPaymentForm';
import { SuccessScreen } from '@/components/dashboard/SuccessScreen';

export default function PaymentsPage() {
  const router = useRouter();
  const [employer, setEmployer] = useState<any>(null);
  const [flow, setFlow] = useState<'console' | 'fix' | 'employee' | 'nonfix' | 'success'>('console');
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [createdPayment, setCreatedPayment] = useState<any>(null);
  const [paymentUrl, setPaymentUrl] = useState<string>('');
  const [paymentType, setPaymentType] = useState<'fix' | 'nonfix'>('fix');

  useEffect(() => {
    // 🔒 FORTRESS MODE: Загружаем данные пользователя с сервера
    const loadUser = async () => {
      try {
        const currentUser = await api.auth.getCurrentUser();
        if (currentUser) {
          setEmployer(currentUser);
        }
      } catch (error) {
        console.error('Failed to load user:', error);
      }
    };
    
    loadUser();
  }, []);

  const handleReset = () => {
    setFlow('console');
    setSelectedEmployee(null);
    setCreatedPayment(null);
    setPaymentUrl('');
  };

  const handleStartVerification = async () => {
    try {
      const url = await api.verification.startEmployerVerification();
      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error('Failed to start verification:', error);
      alert('Failed to start verification. Please try again.');
    }
  };

  // Main console interface
  if (flow === 'console') {
    return (
      <ConsoleInterface
        onSelectType={(type: string) => {
          if (type === 'fix') {
            setFlow('fix');
          } else if (type === 'nonfix') {
            setFlow('employee');
          }
        }}
        isVerified={employer?.stripeAccountVerified}
        onStartVerification={handleStartVerification}
      />
    );
  }

  // Create fixed payment
  if (flow === 'fix') {
    return (
      <FixedPaymentCreator
        companyName={employer?.companyName}
        onBack={() => setFlow('console')}
        onCreated={(payment: any, url: string) => {
          setCreatedPayment(payment);
          setPaymentUrl(url);
          setPaymentType('fix');
          setFlow('success');
        }}
      />
    );
  }

  // Employee selection for tips
  if (flow === 'employee') {
    return (
      <EmployeeSelector
        companyName={employer?.companyName}
        onBack={() => setFlow('console')}
        onSelectEmployee={(employee: any) => {
          setSelectedEmployee(employee);
          setFlow('nonfix');
        }}
      />
    );
  }

  // Create tip payment
  if (flow === 'nonfix') {
    return (
      <NonFixedPaymentForm
        companyName={employer?.companyName}
        employee={selectedEmployee}
        onBack={() => setFlow('employee')}
        onCreated={(payment: any, url: string) => {
          setCreatedPayment(payment);
          setPaymentUrl(url);
          setPaymentType('nonfix');
          setFlow('success');
        }}
      />
    );
  }

  // Success screen with QR code
  if (flow === 'success' && paymentUrl) {
    return (
      <SuccessScreen
        paymentUrl={paymentUrl}
        paymentType={paymentType}
        onBack={handleReset}
      />
    );
  }

  return null;
}

