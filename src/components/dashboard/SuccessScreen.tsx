'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Check, ArrowLeft, Copy, ExternalLink } from 'lucide-react';
import QRCodeComponent from '@/components/QRCode';

interface SuccessScreenProps {
  paymentUrl: string;
  paymentType: 'fix' | 'nonfix';
  onBack: () => void;
}

export function SuccessScreen({ paymentUrl, paymentType, onBack }: SuccessScreenProps) {
  const [copied, setCopied] = useState(false);
  const fullUrl = typeof window !== 'undefined' ? window.location.origin + paymentUrl : paymentUrl;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Check className="w-8 h-8 text-primary" />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-bold">Payment Created!</h1>
            <p className="text-muted-foreground text-base">
              {paymentType === 'fix' ? 'Fixed payment' : 'Tip'} ready to be paid
            </p>
          </div>
        </div>

        {/* QR Code */}
        <div className="flex flex-col items-center">
          <div className="bg-card p-4 rounded-lg border border-border">
            <QRCodeComponent value={fullUrl} size={200} />
          </div>
          <p className="text-sm text-muted-foreground mt-3">
            Scan to proceed to payment
          </p>
        </div>

        {/* Payment Link */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Payment link</label>
          <div className="flex gap-2">
            <Input
              value={fullUrl}
              readOnly
              className="text-sm font-mono"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={handleCopy}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
          {copied && (
            <p className="text-sm text-primary">
              ✓ Copied
            </p>
          )}
        </div>

        {/* Open Link */}
        <Button
          variant="outline"
          className="w-full gap-2 h-11"
          onClick={() => window.open(paymentUrl, '_blank')}
        >
          <ExternalLink className="w-4 h-4" />
          Open payment page
        </Button>

        <Button
          onClick={onBack}
          className="w-full"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Create another payment
        </Button>
      </div>
  );
}
