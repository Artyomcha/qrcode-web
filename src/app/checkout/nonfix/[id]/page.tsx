// app/checkout/nonfix/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Check, CreditCard, Smartphone, MessageSquare, AlertCircle } from 'lucide-react';
import { CURRENCY, formatAmount } from '@/lib/currency';
import api from '@/lib/api/client';

export default function NonFixPaymentPage() {
  const params = useParams();
  const paymentId = params.id;
  
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [payment, setPayment] = useState<any>(null);
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [showForm, setShowForm] = useState(true);

  useEffect(() => {
    loadPaymentData();
  }, [paymentId]);

  const loadPaymentData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get all nonfix payments and find by ID
      const data = await api.nonfixPayment.getAll();
      
      if (data.nonfixPayments) {
        const paymentData = data.nonfixPayments.find((p: any) => p.id === paymentId);
        if (paymentData) {
          setPayment(paymentData);
          
          // For nonfix payments, check if amount is set to show payment view
          if (paymentData.amount && paymentData.amount > 0) {
            setAmount(paymentData.amount.toString());
            setNotes(paymentData.notes || '');
            setShowForm(false); // Show payment button
          } else {
            setShowForm(true); // Show amount input form
          }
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

  const handleUpdateAmount = async () => {
    if (!payment || !amount || Number(amount) <= 0) return;
    
    try {
      setIsProcessing(true);
      setError(null);
      
      await api.nonfixPayment.update(payment.id, {
        amount: Number(amount),
        notes: notes || undefined
      });
      
      // Update local payment object
      setPayment({
        ...payment,
        amount: Number(amount),
        notes: notes || undefined
      });
      
      // Switch to payment view
      setShowForm(false);
    } catch (err: any) {
      console.error('❌ Error:', err);
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayment = async () => {
    if (!payment) return;
    
    try {
      setIsProcessing(true);
      
      // Only confirm if status is pending
      let confirmation;
      if (payment.status === 'pending') {
        confirmation = await api.nonfixPayment.confirm(payment.id);
      } else if (payment.status !== 'confirmed') {
        throw new Error(`Cannot proceed with payment in status: ${payment.status}`);
      } else {
        // If already confirmed, redirect to backend handler
        const backendUrl = process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT?.replace('/graphql', '') || 'http://localhost:8080';
        const paymentUrl = `${backendUrl}/api/stripe/pay/${payment.checkoutId}`;
        window.location.href = paymentUrl;
        return;
      }
      
      // Redirect to Stripe checkout page with clientSecret
      if (confirmation?.clientSecret) {
        try {
          const map = { checkoutId: payment.checkoutId, paymentId: payment.id, type: 'nonfix' };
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
      setIsProcessing(false);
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

  const employee = payment?.employee;
  const merchant = payment?.checkout?.companyName || 'Company';
  const status = payment?.status || 'pending';
  const hasAmount = payment?.amount && payment.amount > 0;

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
              This tip request has expired. Please ask the staff for a new QR code.
            </p>
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <p className="text-sm text-slate-500">
                Tip requests expire after 1 hour of inactivity for security reasons.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  // Handle confirmed payment (page refresh after "Continue to Payment")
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
                {formatAmount(Number(payment?.amount))}
              </p>
              {payment?.notes && (
                <p className="text-sm text-blue-600 mt-1">"{payment.notes}"</p>
              )}
            </div>
            <p className="text-slate-600">
              Your tip is ready for payment. Click below to proceed.
            </p>
            <Button 
              className="w-full"
              onClick={handlePayment}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Pay {formatAmount(Number(payment?.amount))}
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
      <Card className="w-full max-w-md border-slate-200 shadow-sm">
        <CardHeader className="space-y-2 pb-6 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold">Leave a Tip</CardTitle>
            <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
              💰 Gratuity
            </Badge>
          </div>
          <p className="text-sm text-slate-500">
            Show your appreciation for great service
          </p>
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

          {/* Employee Info */}
          {employee && (
            <div className="flex items-center gap-3 rounded-lg bg-blue-50 p-4 border border-blue-200">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
                {employee.firstName?.charAt(0).toUpperCase() || '?'}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-base">
                  {employee.firstName} {employee.secondName}
                </p>
                <p className="text-sm text-slate-600">
                  {employee.role} • {merchant}
                </p>
              </div>
            </div>
          )}

          {showForm ? (
            <>
              {/* Amount Input */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                  💵 How much would you like to tip?
                </label>
                <div className="relative">
                  <Input
                    type="text"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
                    placeholder="0"
                    className="text-center text-4xl font-bold h-20 pr-14 border-slate-200 focus:border-blue-500"
                    autoFocus
                  />
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-3xl font-bold text-slate-400">
                    {CURRENCY.symbol}
                  </span>
                </div>
                {amount && Number(amount) > 0 && (
                  <p className="text-sm text-slate-500 text-center font-medium">
                    {formatAmount(Number(amount))}
                  </p>
                )}
              </div>

              {/* Notes Input */}
              <div className="space-y-3">
                <label className="text-sm font-semibold flex items-center gap-2 text-foreground">
                  <MessageSquare className="w-4 h-4" />
                  Leave a comment (optional)
                </label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Thank you for the excellent service! 😊"
                  className="min-h-[100px] resize-none border-slate-200 focus:border-blue-500"
                  maxLength={200}
                />
                <p className="text-xs text-slate-500 text-right">
                  {notes.length} / 200
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Amount Display */}
              <div className="text-center py-6 bg-gradient-to-b from-blue-50 to-transparent rounded-lg">
                <p className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-3">
                  Your Tip
                </p>
                <div className="flex items-center justify-center gap-3">
                  <p className="text-6xl font-bold text-blue-600">
                    {Number(amount || payment.amount).toLocaleString(CURRENCY.locale)}
                  </p>
                  <span className="text-3xl font-bold text-slate-400">{CURRENCY.symbol}</span>
                </div>
              </div>

              {/* Notes Display */}
              {(notes || payment.notes) && (
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                  <p className="text-sm font-semibold mb-2 flex items-center gap-2 text-blue-900">
                    <MessageSquare className="w-4 h-4" />
                    Your Message
                  </p>
                  <p className="text-sm text-slate-700 italic leading-relaxed">
                    "{notes || payment.notes}"
                  </p>
                </div>
              )}
            </>
          )}

          {/* Payment Methods */}
          {!showForm && (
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
          )}

          {/* Status */}
          {status !== 'pending' && !showForm && (
            <div className="text-center text-sm text-muted-foreground py-4 border-t">
              Status: <span className="font-medium">{status}</span>
            </div>
          )}
        </CardContent>

        <CardFooter className="border-t pt-4 flex-col gap-3">
          {showForm ? (
            <Button 
              className="w-full h-12 text-base font-semibold"
              onClick={handleUpdateAmount}
              disabled={!amount || Number(amount) <= 0 || isProcessing}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Continue to Payment
                </>
              )}
            </Button>
          ) : (
            <>
              {status === 'pending' && (
                <>
                  <Button 
                    className="w-full"
                    onClick={handlePayment}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4 mr-2" />
                        Pay {formatAmount(Number(amount || payment.amount))}
                      </>
                    )}
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setShowForm(true)}
                    disabled={isProcessing}
                    className="w-full border-slate-200 hover:bg-slate-50"
                  >
                    ✏️ Change amount or comment
                  </Button>
                </>
              )}
              <p className="text-xs text-muted-foreground text-center">🔒 Secure connection</p>
            </>
          )}
        </CardFooter>
      </Card>
    </main>
  );
}