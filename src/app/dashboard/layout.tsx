'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2, PanelLeftClose, PanelLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sidebar } from '@/components/Sidebar';
import api from '@/lib/api/client';

export default function DashboardLayoutWrapper({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [employer, setEmployer] = useState<any>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    // 🔒 FORTRESS MODE: Загружаем данные пользователя с сервера
    const checkAuth = async () => {
      try {
        const currentUser = await api.auth.getCurrentUser();
        console.log('Dashboard layout - Current user:', currentUser);
        
        if (!currentUser) {
          console.log('No user found, redirecting to login');
          router.push('/login');
          return;
        }
        
        setEmployer(currentUser);
        setError(null);
      } catch (err: any) {
        console.error('Error loading user:', err);
        setError('Error loading user data');
        router.push('/login');
      } finally {
        setIsChecking(false);
      }
    };

    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    api.auth.logout();
    router.push('/login');
  };

  // Determine active page based on pathname
  const getActivePage = (): 'dashboard' | 'payments' | 'employees' | 'profile' | 'subscription' | 'terminals' => {
    if (pathname?.includes('/payments')) return 'payments';
    if (pathname?.includes('/employees')) return 'employees';
    if (pathname?.includes('/terminals')) return 'terminals';
    if (pathname?.includes('/subscription')) return 'subscription';
    if (pathname?.includes('/profile')) return 'profile';
    return 'dashboard';
  };

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">{error}</p>
          <button 
            onClick={() => router.push('/login')} 
            className="text-primary underline"
          >
            Back to login
          </button>
        </div>
      </div>
    );
  }

  if (isChecking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!employer) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-card overflow-hidden">
      {/* Sidebar - with smooth animation */}
      <div 
        className={`transition-all duration-300 ease-in-out ${
          sidebarOpen ? 'w-64 opacity-100' : 'w-0 opacity-0'
        }`}
      >
        <div className={`w-64 h-full ${sidebarOpen ? 'block' : 'hidden'}`}>
          <Sidebar employer={employer} onLogout={handleLogout} activePage={getActivePage()} />
        </div>
      </div>
      
      {/* Main content area */}
      <div className="flex-1 bg-background rounded-[40px] m-3 shadow-sm overflow-hidden relative transition-all duration-300">
        {/* Toggle sidebar button */}
        <div className="absolute top-6 left-6 z-10">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="h-9 w-9 bg-background border-0 shadow-sm transition-transform hover:scale-110"
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        <main className="h-full overflow-auto p-8 pt-20">
          {children}
        </main>
      </div>
    </div>
  );
}

