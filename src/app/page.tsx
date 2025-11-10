// app/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowRight, 
  CreditCard, 
  QrCode, 
  Users, 
  TrendingUp,
  Check,
  Sparkles,
  Zap,
  Shield
} from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api/client';
import { AnimatedWaves } from '@/components/AnimatedWaves';

export default function HomePage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is logged in
    setIsAuthenticated(api.auth.isAuthenticated());
  }, []);

  const handleGetStarted = () => {
    if (isAuthenticated) {
      const userType = api.auth.getUserType();
      if (userType === 'employee') {
        router.push('/employee/dashboard');
      } else {
        router.push('/dashboard');
      }
    } else {
      router.push('/register');
    }
  };

  const handleSignIn = () => {
    if (isAuthenticated) {
      const userType = api.auth.getUserType();
      if (userType === 'employee') {
        router.push('/employee/dashboard');
      } else {
        router.push('/dashboard');
      }
    } else {
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="border-b border-border bg-background/100 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo1.png" alt="MiPago" className="h-10 w-auto" />
          </div>
          <div className="flex items-center gap-3">
            {!isAuthenticated ? (
              <>
                <Button variant="ghost" onClick={handleSignIn}>
                  Sign In
                </Button>
                <Button className="gap-2" onClick={handleGetStarted}>
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </>
            ) : (
              <Button className="gap-2" onClick={handleGetStarted}>
                Go to Dashboard
                <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Base gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#f0f9ff] via-[#e0f2fe] to-[#dbeafe]" />
        
        {/* Animated waves background */}
        <AnimatedWaves />
        
        <div className="container mx-auto px-4 py-12 md:py-20 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <Badge variant="secondary" className="px-4 py-2 bg-blue-100 text-blue-700 border-blue-200">
              <Sparkles className="w-3 h-3 mr-1" />
              Modern Payment Solution
            </Badge>
            
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-blue-900 drop-shadow-sm">
              Simplify Payments &
              <span className="text-blue-600"> Tips Management</span>
            </h1>
            
            <p className="text-lg text-blue-700 max-w-2xl mx-auto">
              The all-in-one platform for restaurants and businesses to manage payments, 
              tips, and employee earnings with QR codes.
            </p>

          {!isAuthenticated ? (
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2 items-center">
              <Button 
                size="lg" 
                className="gap-2 text-lg px-8 bg-blue-600 text-white hover:bg-blue-700 w-auto"
                onClick={handleGetStarted}
              >
                Start Free Trial
                <ArrowRight className="w-5 h-5" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="text-lg px-8 border-blue-600 text-blue-600 hover:bg-blue-50 w-auto"
                onClick={handleSignIn}
              >
                Sign In
              </Button>
            </div>
          ) : (
            <div className="flex justify-center pt-2">
              <Button 
                size="lg" 
                className="gap-2 text-lg px-8 bg-blue-600 text-white hover:bg-blue-700 w-auto"
                onClick={handleGetStarted}
              >
                Go to Dashboard
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
          )}
        </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-12 bg-muted/30 rounded-3xl">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">
              Everything you need to manage payments
            </h2>
            <p className="text-muted-foreground">
              Powerful features designed for modern businesses
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardContent className="pt-4 pb-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                  <QrCode className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-1">QR Code Payments</h3>
                <p className="text-sm text-muted-foreground">
                  Generate unique QR codes for instant payments. Fast, secure, and contactless.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardContent className="pt-4 pb-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-1">Tips Management</h3>
                <p className="text-sm text-muted-foreground">
                  Track and distribute tips to your employees easily with detailed analytics.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardContent className="pt-4 pb-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-1">Real-time Analytics</h3>
                <p className="text-sm text-muted-foreground">
                  Get insights into your revenue, employee performance, and payment trends.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold">
                Why choose MiPago?
              </h2>
              
              <div className="space-y-3">
                <div className="flex gap-2">
                  <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm">Instant Setup</h4>
                    <p className="text-sm text-muted-foreground">Get started in minutes</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm">Secure Payments</h4>
                    <p className="text-sm text-muted-foreground">Powered by Stripe</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm">Employee Management</h4>
                    <p className="text-sm text-muted-foreground">Unlimited employees tracking</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm">No Hardware Needed</h4>
                    <p className="text-sm text-muted-foreground">Just QR codes and smartphones</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <CardContent className="pt-4 pb-4 text-center">
                  <Zap className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                  <p className="text-lg font-bold text-blue-900">Instant</p>
                  <p className="text-xs text-blue-700">Payments</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardContent className="pt-4 pb-4 text-center">
                  <Shield className="w-6 h-6 text-green-600 mx-auto mb-1" />
                  <p className="text-lg font-bold text-green-900">100%</p>
                  <p className="text-xs text-green-700">Secure</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                <CardContent className="pt-4 pb-4 text-center">
                  <TrendingUp className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                  <p className="text-lg font-bold text-purple-900">Real-time</p>
                  <p className="text-xs text-purple-700">Analytics</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
                <CardContent className="pt-4 pb-4 text-center">
                  <Users className="w-6 h-6 text-orange-600 mx-auto mb-1" />
                  <p className="text-lg font-bold text-orange-900">Easy</p>
                  <p className="text-xs text-orange-700">Team Setup</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-12">
        <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-background border-primary/20">
          <CardContent className="pt-8 pb-8 text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Ready to modernize your payment system?
            </h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Join hundreds of businesses already using MiPago
            </p>
            <Link href="/register">
              <Button size="lg" className="gap-2">
                Get Started for Free
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-6">
        <div className="container mx-auto px-4 text-center text-xs text-muted-foreground">
          <p>© 2025 MiPago. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
