'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Check, ArrowLeft, AlertCircle, Loader2 } from 'lucide-react';
import { CURRENCY, formatAmount } from '@/lib/currency';
import api from '@/lib/api/client';

interface FixedPaymentCreatorProps {
  companyName: string;
  onCreated: (payment: any, url: string) => void;
  onBack: () => void;
}

export function FixedPaymentCreator({ companyName, onCreated, onBack }: FixedPaymentCreatorProps) {
  const [amount, setAmount] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    setIsCreating(true);
    setError(null);
    
    try {
      const result = await api.fixPayment.create({
        companyName: companyName,
        amount: Number(amount),
      });
      
      const payment = result.createFixPayment;
      onCreated(payment, `/checkout/fix/${payment.id}`);
    } catch (err: any) {
      console.error('❌ Create error:', err);
      setError(err.message);
    } finally {
      setIsCreating(false);
    }
  };

  return (
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={onBack} className="h-9 w-9">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">Create Invoice</h1>
            <p className="text-base text-muted-foreground">{companyName}</p>
          </div>
        </div>

        <div className="space-y-5">
          {error && (
            <div className="bg-destructive/10 border border-border rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">Payment Amount</label>
            <div className="relative">
              <Input
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
                placeholder="0"
                className="text-center text-3xl font-bold h-16 pr-12"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted-foreground">{CURRENCY.symbol}</span>
            </div>
            {amount && Number(amount) > 0 && (
              <p className="text-sm text-muted-foreground text-center">
                {formatAmount(Number(amount))}
              </p>
            )}
          </div>
        </div>

        <div className="pt-4">
          <Button 
            onClick={handleCreate}
            disabled={!amount || Number(amount) <= 0 || isCreating}
            className="w-full"
          >
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Creating...
              </>
            ) : (
              <>
                <Check className="w-4 h-4 mr-2" />
                Create Invoice
              </>
            )}
          </Button>
        </div>
      </div>
  );
}
