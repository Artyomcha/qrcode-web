'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Loader2, AlertCircle } from 'lucide-react';
import api from '@/lib/api/client';

export default function SuccessPage() {
  const router = useRouter();
  const search = useSearchParams();
  const [processing, setProcessing] = useState(true);
  const [failed, setFailed] = useState<string | null>(null);
  
  // Determine dashboard URL based on user type
  const getDashboardUrl = () => {
    const userType = api.auth.getUserType();
    return userType === 'employee' ? '/employee/dashboard' : '/dashboard';
  };

  useEffect(() => {
    // Resolve payment by payment_intent via sessionStorage mapping and then poll backend
    const pi = search.get('payment_intent');
    if (!pi) { setProcessing(false); setFailed('Missing payment_intent'); return; }

    let checkoutId: number | null = null;
    let type: 'fix' | 'nonfix' | null = null;
    try {
      const raw = sessionStorage.getItem(`pi:${pi}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        checkoutId = parsed?.checkoutId ?? null;
        type = parsed?.type || null;
      }
    } catch {}

    if (!checkoutId) {
      setProcessing(false);
      setFailed('Payment is being processed. Please wait a moment and refresh.');
      return;
    }

    let attempts = 0;
    const maxAttempts = 20; // ~40-60s
    const interval = setInterval(async () => {
      attempts += 1;
      try {
        // Query payments by checkout and check latest status
        let items: any[] = [];
        if (type === 'nonfix') {
          const res: any = await (api as any).nonfixPayment.getByCheckout(checkoutId as unknown as number);
          items = res?.nonfixPaymentsByCheckout || [];
        } else {
          const res: any = await (api as any).fixPayment.getByCheckout(checkoutId as unknown as number);
          items = res?.fixPaymentsByCheckout || [];
        }
        const latest = items[items.length - 1];
        if (latest?.status === 'completed') {
          clearInterval(interval);
          clearTimeout(timeout);
          setProcessing(false);
          return;
        }
        if (latest?.status === 'cancelled' || latest?.status === 'failed') {
          clearInterval(interval);
          clearTimeout(timeout);
          setFailed('Payment failed or was cancelled.');
        }
      } catch (e) {
        if (attempts >= maxAttempts) {
          clearInterval(interval);
          clearTimeout(timeout);
          setFailed('Unable to confirm payment. Please check later.');
        }
      }
    }, 3000);

    // Fallback: after some time just go home
    const timeout = setTimeout(() => {
      clearInterval(interval);
      setProcessing(false);
      setFailed('Payment is still being finalized. You can safely close this page.');
    }, 60000);

    return () => { clearInterval(interval); clearTimeout(timeout); };
  }, [search, router]);

  if (failed) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4 bg-background">
        <Card className="w-full max-w-md border shadow-sm">
          <CardHeader className="space-y-2 pb-6 border-b">
            <CardTitle className="text-xl font-bold text-center">Processing payment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pb-6 pt-6">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-amber-600" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">{failed}</p>
              </div>
              <Button onClick={() => router.push(getDashboardUrl())}>Back to Dashboard</Button>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (processing) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4 bg-background">
        <Card className="w-full max-w-md border shadow-sm">
          <CardHeader className="space-y-2 pb-6 border-b">
            <CardTitle className="text-xl font-bold text-center">Finalizing payment…</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pb-6 pt-6">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">Please wait while we confirm your payment…</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md border shadow-sm">
        <CardHeader className="space-y-2 pb-6 border-b">
          <CardTitle className="text-xl font-bold text-center">Payment Successful</CardTitle>
        </CardHeader>

        <CardContent className="space-y-6 pb-6 pt-6">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            
            <div className="text-center space-y-2">
              <p className="text-base font-medium">Thank you for your payment!</p>
              <p className="text-sm text-muted-foreground">
                Your transaction has been completed successfully.
              </p>
            </div>

            <Button 
              onClick={() => router.push(getDashboardUrl())}
              className="w-full mt-4"
            >
              Back to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

