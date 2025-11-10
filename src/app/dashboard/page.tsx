'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { 
  TrendingUp, DollarSign, CreditCard, 
  Loader2, BarChart3 
} from 'lucide-react';
import { StatisticsCard, RecentPayments, TopEmployees } from '@/components/StatisticsCard';
import { formatAmount } from '@/lib/currency';
import api from '@/lib/api/client';
import { useAuth } from '@/contexts/AuthContext';

export default function DashboardPage() {
  const router = useRouter();
  const { employer, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [statistics, setStatistics] = useState<any>({
    totalRevenue: 0,
    totalFixPayments: 0,
    totalTips: 0,
    totalEmployees: 0,
    totalPayments: 0,
    averagePayment: 0,
    recentPayments: [],
    topEmployees: [],
  });

  useEffect(() => {
    if (authLoading) return;
    if (!employer) {
      router.push('/login');
      return;
    }
    loadStatistics(employer.companyName);
  }, [authLoading, employer, router]);

  const loadStatistics = async (companyName: string) => {
    try {
      // Load all necessary data
      const [
        checkoutsData,
        fixPaymentsData,
        nonfixPaymentsData,
        employeesData,
        tipsReportData
      ] = await Promise.all([
        api.checkout.getByCompany(companyName),
        api.fixPayment.getAll(),
        api.nonfixPayment.getAll(),
        api.employee.getByCompany(companyName),
        api.tips.getCompanyReport(companyName).catch(() => null),
      ]);

      const checkouts = checkoutsData.checkoutsByCompany || [];
      const allFixPayments = fixPaymentsData.fixPayments || [];
      const allNonfixPayments = nonfixPaymentsData.nonfixPayments || [];
      const employees = employeesData.employeesByCompany || [];

      // Filter payments for this company
      const fixPayments = allFixPayments.filter((p: any) => 
        p.checkout?.companyName === companyName
      );
      const nonfixPayments = allNonfixPayments.filter((p: any) => 
        p.checkout?.companyName === companyName
      );

      // Calculate totals
      const totalFixPayments = fixPayments
        .filter((p: any) => p.status === 'completed')
        .reduce((sum: number, p: any) => sum + (p.amount || 0), 0);

      const totalTips = nonfixPayments
        .filter((p: any) => p.status === 'completed')
        .reduce((sum: number, p: any) => sum + (p.amount || 0), 0);

      const completedPaymentsCount = 
        fixPayments.filter((p: any) => p.status === 'completed').length +
        nonfixPayments.filter((p: any) => p.status === 'completed').length;

      const totalRevenue = totalFixPayments + totalTips;

      // Recent payments (combine fix and nonfix)
      const recentPayments = [
        ...fixPayments.map((p: any) => ({
          id: p.id,
          amount: p.amount || 0,
          status: p.status,
          type: 'fix' as const,
          date: p.createdAt,
        })),
        ...nonfixPayments.map((p: any) => ({
          id: p.id,
          amount: p.amount || 0,
          status: p.status,
          type: 'tip' as const,
          date: p.createdAt,
          employeeName: p.employee ? `${p.employee.firstName} ${p.employee.secondName}` : undefined,
          notes: p.notes,
        })),
      ]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 10);

      // Top employees from tips report
      const topEmployees = tipsReportData?.companyTipsReport?.employeeReports
        ?.sort((a: any, b: any) => b.totalTips - a.totalTips)
        .slice(0, 5)
        .map((emp: any) => ({
          id: emp.employeeId,
          name: emp.employeeName,
          totalTips: emp.totalTips,
          tipsCount: emp.tipsCount,
        })) || [];

      setStatistics({
        totalRevenue,
        totalFixPayments,
        totalTips,
        totalEmployees: employees.length,
        totalPayments: completedPaymentsCount,
        averagePayment: completedPaymentsCount > 0 ? totalRevenue / completedPaymentsCount : 0,
        recentPayments,
        topEmployees,
      });
    } catch (err) {
      console.error('Error loading statistics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || !employer) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

    return (
      <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="w-7 h-7 text-primary" />
                <h1 className="text-3xl font-bold">Dashboard</h1>
              </div>
              <p className="text-muted-foreground">Overview of your business performance</p>
            </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Main Statistics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatisticsCard
                title="Total Revenue"
                value={statistics.totalRevenue}
                icon="dollar"
                description="All completed payments"
                badge={{ label: 'All time', variant: 'secondary' }}
              />
              
              <StatisticsCard
                title="Fixed Payments"
                value={statistics.totalFixPayments}
                icon="credit"
                description="Invoice payments"
              />
              
              <StatisticsCard
                title="Tips Received"
                value={statistics.totalTips}
                icon="trending"
                description="Employee tips"
              />
              
              <StatisticsCard
                title="Active Employees"
                value={statistics.totalEmployees}
                icon="users"
                description="Registered employees"
              />
            </div>

            {/* Secondary Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <StatisticsCard
                title="Total Payments"
                value={statistics.totalPayments}
                icon="credit"
                description="Completed transactions"
              />
              
              <StatisticsCard
                title="Average Payment"
                value={statistics.averagePayment}
                icon="dollar"
                description="Per transaction"
              />
            </div>

            {/* Recent Activity & Top Performers */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RecentPayments 
                payments={statistics.recentPayments}
                isLoading={isLoading}
              />
              
              <TopEmployees 
                employees={statistics.topEmployees}
                isLoading={isLoading}
              />
            </div>

            {/* Detailed Breakdown */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Payment Breakdown</CardTitle>
                <CardDescription className="text-slate-500">Distribution of payment types</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-border  transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
                        <CreditCard className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-semibold">Fixed Payments</p>
                        <p className="text-sm text-slate-500">Invoice-based payments</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">{formatAmount(statistics.totalFixPayments)}</p>
                      <p className="text-sm text-slate-500">
                        {statistics.totalRevenue > 0 
                          ? `${Math.round((statistics.totalFixPayments / statistics.totalRevenue) * 100)}%`
                          : '0%'} of total
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-border bord transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center">
                        <TrendingUp className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <p className="font-semibold">Tips</p>
                        <p className="text-sm text-slate-500">Employee gratuities</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">{formatAmount(statistics.totalTips)}</p>
                      <p className="text-sm text-slate-500">
                        {statistics.totalRevenue > 0 
                          ? `${Math.round((statistics.totalTips / statistics.totalRevenue) * 100)}%`
                          : '0%'} of total
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
  );
}
