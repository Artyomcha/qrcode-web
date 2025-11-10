'use client';

import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function VerificationCompletedPage() {
  const router = useRouter();

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
      <CheckCircle2 className="h-16 w-16 text-green-600 mb-4" />
      <h1 className="text-2xl font-semibold mb-2">Verification completed</h1>
      <p className="text-muted-foreground mb-6 max-w-md">
        Your payment account has been successfully verified. You can now receive payments.
      </p>
      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => router.back()}>Back</Button>
        <Button onClick={() => router.push('/')}>Go to Home</Button>
      </div>
    </div>
  );
}


