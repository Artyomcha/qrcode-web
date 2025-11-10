// app/checkout/fix/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Check, CreditCard, Smartphone, QrCode, AlertCircle } from 'lucide-react';
import { CURRENCY, formatAmount } from '@/lib/currency';
import api from '@/lib/api/client';

export default function FixPaymentPage() {
  const params = useParams();
  const paymentId = params.id;
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [payment, setPayment] = useState<any>(null);

  useEffect(() => {
    loadPaymentData();
  }, [paymentId]);

  const loadPaymentData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get all fix payments and find by ID
      const data = await api.fixPayment.getAll();
      
      if (data.fixPayments) {
        const paymentData = data.fixPayments.find((p: any) => p.id === paymentId);
        if (paymentData) {
          setPayment(paymentData);
        } else {
          throw new Error('Payment not found');
        }
      } else {
        throw new Error('Payment not found');
      }
    } catch (err: any) {
      console.error('❌ Error:', err);
      setError(err.message || 'Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!payment) return;
    
    try {
      setLoading(true);
      
      // Only confirm if status is pending
      let confirmation;
      if (payment.status === 'pending') {
        confirmation = await api.fixPayment.confirm(payment.id);
      } else if (payment.status !== 'confirmed') {
        throw new Error(`Cannot proceed with payment in status: ${payment.status}`);
      } else {
        // If already confirmed, we need clientSecret from server
        // For now, redirect to backend handler which will handle it
        const backendUrl = process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT?.replace('/graphql', '') || 'http://localhost:8080';
        const paymentUrl = `${backendUrl}/api/stripe/pay/${payment.checkoutId}`;
        window.location.href = paymentUrl;
        return;
      }
      
      // Redirect to Stripe checkout page with clientSecret
      if (confirmation?.clientSecret) {
        try {
          // Save mapping to resolve on /success without backend changes
          const map = { checkoutId: payment.checkoutId, paymentId: payment.id };
          if (confirmation.paymentIntentId && typeof window !== 'undefined') {
            sessionStorage.setItem(`pi:${confirmation.paymentIntentId}`, JSON.stringify(map));
          }
        } catch {}
      const backendUrl = process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT?.replace('/graphql', '') || 'http://localhost:8080';
        const paymentUrl = `${backendUrl}/api/stripe/pay/${payment.checkoutId}?client_secret=${encodeURIComponent(confirmation.clientSecret)}`;
      window.location.href = paymentUrl;
      } else {
        throw new Error('No payment confirmation received');
      }
    } catch (err: any) {
      console.error('❌ Error processing payment:', err);
      setError(err.message || 'Error processing payment');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4 bg-background">
        <Card className="w-full max-w-md border shadow-sm">
          <CardContent className="pt-6 flex flex-col items-center gap-4 py-12">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading payment...</p>
          </CardContent>
        </Card>
      </main>
    );
  }

  const merchant = payment?.checkout?.companyName || 'Merchant';
  const amount = payment?.amount || 0;
  const status = payment?.status || 'pending';

  // Handle cancelled payment
  if (status === 'cancelled') {
    return (
      <main className="flex min-h-screen items-center justify-center p-4 bg-background">
        <Card className="w-full max-w-md border-slate-200 shadow-sm">
          <CardHeader className="text-center space-y-4 pb-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
            </div>
            <CardTitle className="text-xl font-bold">Payment Expired</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-slate-600">
              This payment request has expired. Please request a new payment link.
            </p>
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <p className="text-sm text-slate-500">
                Fixed payment requests expire after 10 minutes for security reasons.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  // Handle confirmed payment (page refresh after first "Pay" click)
  if (status === 'confirmed') {
    return (
      <main className="flex min-h-screen items-center justify-center p-4 bg-background">
        <Card className="w-full max-w-md border-slate-200 shadow-sm">
          <CardHeader className="text-center space-y-4 pb-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center">
                <CreditCard className="w-8 h-8 text-blue-600" />
              </div>
            </div>
            <CardTitle className="text-xl font-bold">Ready to Pay</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <p className="text-lg font-semibold text-blue-800">
                {formatAmount(amount)}
              </p>
              <p className="text-sm text-slate-500 mt-1">{merchant}</p>
            </div>
            <p className="text-slate-600">
              Your payment is ready. Click below to proceed.
            </p>
            <Button 
              className="w-full"
              onClick={handlePayment}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Pay {formatAmount(amount)}
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md border shadow-sm">
        <CardHeader className="space-y-2 pb-6 border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold">Payment</CardTitle>
            <Badge variant="secondary">
              Fixed
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pb-6 pt-6">
          {error && (
            <div className="bg-destructive/10 border border-destructive rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-destructive">Error</p>
                <p className="text-xs text-destructive/80 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Merchant Info */}
          <div className="flex items-center gap-3 rounded-lg bg-muted p-4 border">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
              {merchant.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-base">{merchant}</p>
              <p className="text-sm text-muted-foreground">Payment #{paymentId}</p>
            </div>
          </div>

          {/* Amount */}
          <div className="text-center py-6">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Amount to Pay
            </p>
            <div className="flex items-center justify-center gap-2">
              <p className="text-5xl font-bold text-foreground">
                {amount.toLocaleString(CURRENCY.locale)}
              </p>
              <span className="text-2xl font-bold text-muted-foreground">{CURRENCY.symbol}</span>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="space-y-3 border-t pt-5 -mx-6 px-6">
            <p className="text-sm font-medium text-foreground">Payment Methods</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">
                <CreditCard className="w-3.5 h-3.5" />
                Card
              </Badge>
              <Badge variant="secondary">
                Apple Pay
              </Badge>
              <Badge variant="secondary">
                Google Pay
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Select payment method on next page
            </p>
          </div>

          {/* Status */}
          {status !== 'pending' && (
            <div className="text-center text-sm text-muted-foreground py-4 border-t">
              Status: <span className="font-medium">{status}</span>
            </div>
          )}
        </CardContent>

        <CardFooter className="border-t pt-4 flex-col gap-3">
          <Button 
            onClick={handlePayment}
            disabled={loading}
            className="w-full"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Processing...
              </>
            ) : (
              <>
                <Check className="w-4 h-4 mr-2" />
                Pay {formatAmount(amount)}
              </>
            )}
          </Button>
          <p className="text-xs text-slate-400 text-center w-full">🔒 Secure connection</p>
        </CardFooter>
      </Card>
    </main>
  );
}
