'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, AlertCircle, Loader2, QrCode, MessageSquare } from 'lucide-react';
import api from '@/lib/api/client';

interface NonFixedPaymentFormProps {
  companyName: string;
  employee: any;
  onCreated: (payment: any, url: string) => void;
  onBack: () => void;
}

export function NonFixedPaymentForm({ companyName, employee, onCreated, onBack }: NonFixedPaymentFormProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    setIsCreating(true);
    setError(null);
    
    try {
      const result = await api.nonfixPayment.create({
        employeeId: employee.id,
        companyName: companyName,
      });
      
      const payment = result.createNonfixPayment;
      onCreated(payment, `/checkout/nonfix/${payment.id}`);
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
            <h1 className="text-xl font-bold">Tip</h1>
            <p className="text-base text-muted-foreground">{employee.firstName} {employee.secondName}</p>
          </div>
        </div>

        <div className="space-y-5">
          {error && (
            <div className="bg-destructive/10 border border-border rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Tip QR Code</h3>
            <p className="text-sm text-muted-foreground">
              Customer will enter amount and comment when they scan the QR code
            </p>
          </div>
        </div>

        <div className="pt-4">
          <Button 
            onClick={handleCreate}
            disabled={isCreating}
            className="w-full"
          >
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Creating...
              </>
            ) : (
              <>
                <QrCode className="w-4 h-4 mr-2" />
                Generate Tip QR Code
              </>
            )}
          </Button>
        </div>
      </div>
  );
}
