'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CreditCard, BarChart3, Users, MoreVertical, LogOut, Building2, User as UserIcon, Wallet, Receipt, Terminal, Shield, CheckCircle2, Loader2 } from 'lucide-react';
import api from '@/lib/api/client';

interface SidebarProps {
  employer: any;
  onLogout: () => void;
  activePage: 'dashboard' | 'payments' | 'employees' | 'profile' | 'subscription' | 'terminals';
  userType?: 'employer' | 'employee';
}

export function Sidebar({ employer, onLogout, activePage, userType = 'employer' }: SidebarProps) {
  const router = useRouter();
  const [isVerifying, setIsVerifying] = useState(false);
  const isVerified = !!(employer?.stripeAccountVerified || (employer?.stripeChargesEnabled && employer?.stripePayoutsEnabled));

  // Защита от undefined
  if (!employer) {
    return null;
  }

  const handleVerification = async () => {
    // Если уже верифицирован - просто открываем профиль
    if (isVerified) {
      router.push('/verification/completed');
      return;
    }

    // Если не верифицирован - запускаем процесс верификации
    setIsVerifying(true);
    try {
      let url: string;
      if (userType === 'employee') {
        url = await api.verification.startEmployeeVerification();
      } else {
        url = await api.verification.startEmployerVerification();
      }
      window.location.href = url; // Redirect to Stripe onboarding
    } catch (err: any) {
      console.error('Failed to start verification:', err);
      // В случае ошибки открываем профиль, где можно попробовать снова
      router.push(userType === 'employee' ? '/employee/profile' : '/dashboard/profile');
      setIsVerifying(false);
    }
  };

  return (
    <aside className="w-64 h-full bg-card flex flex-col">
        <div className="p-6">
            {/* Brand logo */}
            <Link href="/" className="mb-4 flex justify-center cursor-pointer hover:opacity-80 transition-opacity">
                <img src="/logo1.png" alt="MiPago" className="h-10 w-auto m-5" />
            </Link>
        </div>

      <nav className="flex-1 p-4 space-y-1">
        {userType === 'employer' ? (
          <>
            <Link href="/dashboard" className="block">
              <Button 
                variant={activePage === 'dashboard' ? 'secondary' : 'ghost'} 
                className="w-full justify-start gap-3"
              >
                <BarChart3 className="w-4 h-4" />Dashboard
              </Button>
            </Link>
            <Link href="/dashboard/payments" className="block">
              <Button 
                variant={activePage === 'payments' ? 'secondary' : 'ghost'} 
                className="w-full justify-start gap-3"
              >
                <Receipt className="w-4 h-4" />Payments
              </Button>
            </Link>
            <Link href="/dashboard/employees" className="block">
              <Button 
                variant={activePage === 'employees' ? 'secondary' : 'ghost'} 
                className="w-full justify-start gap-3"
              >
                <Users className="w-4 h-4" />Employees
              </Button>
            </Link>
            <Link href="/dashboard/terminals" className="block">
              <Button 
                variant={activePage === 'terminals' ? 'secondary' : 'ghost'} 
                className="w-full justify-start gap-3"
              >
                <Terminal className="w-4 h-4" />Terminals
              </Button>
            </Link>
          </>
        ) : (
          <Link href="/employee/dashboard" className="block">
            <Button 
              variant={activePage === 'dashboard' ? 'secondary' : 'ghost'} 
              className="w-full justify-start gap-3"
            >
              <CreditCard className="w-4 h-4" />Dashboard
            </Button>
          </Link>
        )}
      </nav>
      <div className="p-6">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex items-center gap-3 mb-4 cursor-pointer hover:bg-primary/10 rounded-lg p-2 -mx-2 transition-colors group">
              <Avatar className="h-12 w-12">
                <AvatarImage src={employer.avatarUrl || ''} />
                <AvatarFallback className="font-bold">
                  {employer.firstName?.charAt(0) || ''}{employer.secondName?.charAt(0) || ''}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate group-hover:text-primary transition-colors">{employer.firstName || ''} {employer.secondName || ''}</p>
                <p className="text-xs text-muted-foreground truncate">{employer.email || ''}</p>
              </div>
              <MoreVertical className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="top" className="w-56">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => router.push(userType === 'employee' ? '/employee/profile' : '/dashboard/profile')}>
                <UserIcon className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={handleVerification}
                disabled={isVerifying}
                className={!isVerified ? 'text-orange-600' : 'text-green-600'}>
                {isVerifying ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : isVerified ? (
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                ) : (
                  <Shield className="mr-2 h-4 w-4" />
                )}
                <span>Verification</span>
                {!isVerified && !isVerifying && (
                  <Badge
                    variant="destructive"
                    className="ml-auto h-4 w-4 p-0 rounded-full flex items-center justify-center text-[10px] leading-none"
                  >
                    !
                  </Badge>
                )}
              </DropdownMenuItem>
              {userType === 'employer' && (
                <DropdownMenuItem onClick={() => router.push('/dashboard/subscription')}>
                  <Wallet className="mr-2 h-4 w-4" />
                  <span>Billing</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Badge variant="secondary" className="w-full justify-center">
          <Building2 className="w-3 h-3 mr-1" />
          {employer.companyName || 'Company'}
        </Badge>
      </div>

      <div className="p-4">
        <Button variant="ghost" className="w-full justify-start gap-3 text-destructive hover:text-destructive" onClick={onLogout}>
          <LogOut className="w-4 h-4" />Logout
        </Button>
      </div>
    </aside>
  );
}

