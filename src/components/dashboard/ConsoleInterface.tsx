'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Shield, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface ConsoleInterfaceProps {
  onSelectType: (type: 'fix' | 'nonfix') => void;
  isVerified?: boolean;
  onStartVerification?: () => void;
}

export function ConsoleInterface({ onSelectType, isVerified = false, onStartVerification }: ConsoleInterfaceProps) {
  const handleSelect = (type: 'fix' | 'nonfix') => {
    onSelectType(type);
  };

  return (
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <CreditCard className="w-8 h-8 text-primary" />
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold">Create Payment</h1>
            <p className="text-base text-muted-foreground mt-2">Select payment type to generate QR code</p>
          </div>
        </div>

        {!isVerified && (
          <Card className="border-orange-200 bg-orange-50">
            <CardContent className="pt-6 pb-6">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-orange-600" />
                </div>
                <div className="flex-1 space-y-2">
                  <h3 className="font-semibold text-orange-900">Verification Required</h3>
                  <p className="text-sm text-orange-800">
                    You need to complete Stripe verification before creating payments. This ensures secure payment processing.
                  </p>
                  {onStartVerification && (
                    <Button 
                      onClick={onStartVerification}
                      size="sm"
                      className="mt-2"
                    >
                      <Shield className="w-4 h-4 mr-2" />
                      Start Verification
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
    
        <div className="space-y-3">
          <Button 
            variant="outline" 
            className="w-full h-auto py-4"
            onClick={() => handleSelect('fix')}
            disabled={!isVerified}
          >
            <div className="flex items-center justify-between w-full">
              <div className="text-left">
                <div className="font-semibold text-base">Fixed Payment</div>
                <div className="text-sm text-muted-foreground font-normal mt-0.5">
                  Create invoice with fixed amount
                </div>
              </div>
              <Badge variant="secondary" className="ml-2">FIX</Badge>
            </div>
          </Button>
          
          <Button 
            variant="outline" 
            className="w-full h-auto py-4"
            onClick={() => handleSelect('nonfix')}
            disabled={!isVerified}
          >
            <div className="flex items-center justify-between w-full">
              <div className="text-left">
                <div className="font-semibold text-base">Employee Tip</div>
                <div className="text-sm text-muted-foreground font-normal mt-0.5">
                  Tip with optional comment
                </div>
              </div>
              <Badge variant="outline" className="ml-2">TIP</Badge>
            </div>
          </Button>
        </div>
      </div>
  );
}
