'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { AlertCircle, Loader2, LogIn, Building2, User, Mail, Lock, Shield } from 'lucide-react';
import api from '@/lib/api/client';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [userType, setUserType] = useState<'employer' | 'employee'>('employer');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<'credentials' | 'code'>('credentials');
  const [codeMessage, setCodeMessage] = useState('');
  const [canResendIn, setCanResendIn] = useState(0);

  // Таймер для кнопки "Отправить снова"
  useEffect(() => {
    if (canResendIn > 0) {
      const timer = setInterval(() => {
        setCanResendIn((prev) => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [canResendIn]);

  // Шаг 1: Отправка email + password для получения кода
  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Пожалуйста, заполните все поля');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await api.auth.requestLoginCode(email, password, userType);
      
      if (response.success) {
        setStep('code');
        setCodeMessage(response.message);
        setCanResendIn(response.canResendIn);
        setError(null);
      } else {
        setError(response.message);
        setCanResendIn(response.canResendIn);
      }
    } catch (err: any) {
      setError(err.message || 'Ошибка отправки кода. Проверьте данные.');
    } finally {
      setIsLoading(false);
    }
  };

  // Повторная отправка кода
  const handleResendCode = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.auth.requestLoginCode(email, password, userType);
      
      if (response.success) {
        setCodeMessage(response.message);
        setCanResendIn(response.canResendIn);
        setError(null);
      } else {
        setError(response.message);
        setCanResendIn(response.canResendIn);
      }
    } catch (err: any) {
      setError(err.message || 'Ошибка отправки кода.');
    } finally {
      setIsLoading(false);
    }
  };

  // Шаг 2: Проверка кода и вход
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!code || code.length !== 6) {
      setError('Введите 6-значный код');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await api.auth.verifyLoginCode(email, code, userType);
      
      // Редирект в зависимости от типа пользователя
      if (userType === 'employer') {
        window.location.href = '/dashboard';
      } else {
        window.location.href = '/employee/dashboard';
      }
    } catch (err: any) {
      setError(err.message || 'Неверный код. Попробуйте снова.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative">
      {/* Logo in top left corner */}
      <Link href="/" className="absolute top-0 left-10 cursor-pointer hover:opacity-80 transition-opacity">
        <img src="/logo1.png" alt="MiPago" className="h-10 w-auto opacity-90 m-5" />
      </Link>

      <Card className="w-[40%] max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-2">
            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
              {step === 'credentials' ? (
                <LogIn className="w-6 h-6 text-primary-foreground" />
              ) : (
                <Shield className="w-6 h-6 text-primary-foreground" />
              )}
            </div>
          </div>
          <CardTitle className="text-2xl">
            {step === 'credentials' ? 'Вход в Mi Pago' : 'Введите код'}
          </CardTitle>
          <CardDescription>
            {step === 'credentials' 
              ? 'Введите ваши данные для входа' 
              : 'Мы отправили 6-значный код на ваш email'
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* User Type Selector - только на первом шаге */}
          {step === 'credentials' && (
            <>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={userType === 'employer' ? 'default' : 'outline'}
                  className="flex-1 gap-2"
                  onClick={() => setUserType('employer')}
                  disabled={isLoading}
                >
                  <Building2 className="w-4 h-4" />
                  Employer
                </Button>
                <Button
                  type="button"
                  variant={userType === 'employee' ? 'default' : 'outline'}
                  className="flex-1 gap-2"
                  onClick={() => setUserType('employee')}
                  disabled={isLoading}
                >
                  <User className="w-4 h-4" />
                  Employee
                </Button>
              </div>
              <Separator />
            </>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {codeMessage && step === 'code' && !error && (
            <Alert className="bg-green-50 border-green-200 text-green-800">
              <Mail className="h-4 w-4" />
              <AlertDescription>{codeMessage}</AlertDescription>
            </Alert>
          )}

          {/* ШАГ 1: Email + Password */}
          {step === 'credentials' && (
            <form onSubmit={handleRequestCode} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@company.com"
                  autoComplete="email"
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Введите пароль"
                  autoComplete="current-password"
                  disabled={isLoading}
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading || !email || !password}
                className="w-full mt-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Отправка кода...
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" />
                    Получить код
                  </>
                )}
              </Button>
            </form>
          )}

          {/* ШАГ 2: Ввод кода */}
          {step === 'code' && (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">6-значный код</Label>
                <Input
                  id="code"
                  type="text"
                  value={code}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, '');
                    if (value.length <= 6) setCode(value);
                  }}
                  placeholder="000000"
                  maxLength={6}
                  className="text-center text-2xl tracking-widest"
                  disabled={isLoading}
                  autoFocus
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading || code.length !== 6}
                className="w-full mt-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Проверка...
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4 mr-2" />
                    Войти
                  </>
                )}
              </Button>

              <div className="flex flex-col gap-2 text-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleResendCode}
                  disabled={isLoading || canResendIn > 0}
                  className="text-sm"
                >
                  {canResendIn > 0 
                    ? `Отправить снова через ${canResendIn} сек`
                    : 'Отправить код снова'
                  }
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setStep('credentials');
                    setCode('');
                    setError(null);
                  }}
                  disabled={isLoading}
                  className="text-sm"
                >
                  ← Назад
                </Button>
              </div>
            </form>
          )}
        </CardContent>

        {step === 'credentials' && (
          <CardFooter className="flex-col">
            <Separator className="mb-4" />
            {userType === 'employer' && (
              <p className="text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{' '}
                <Link href="/register" className="text-primary hover:underline font-medium">
                  Sign up
                </Link>
              </p>
            )}
          </CardFooter>
        )}
      </Card>
    </div>
  );
}

