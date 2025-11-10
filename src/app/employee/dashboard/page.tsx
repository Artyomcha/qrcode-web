'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { LogOut, DollarSign, TrendingUp, Calendar, MessageSquare, Loader2, User } from 'lucide-react';
import { CURRENCY, formatAmount } from '@/lib/currency';
import api from '@/lib/api/client';

export default function EmployeeDashboardPage() {
  const router = useRouter();
  const [employee, setEmployee] = useState<any>(null);
  const [tipsReport, setTipsReport] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 🔒 FORTRESS MODE: Загружаем данные сотрудника с сервера
    const loadEmployee = async () => {
      try {
        const currentEmployee = await api.auth.getCurrentEmployee();
        if (currentEmployee) {
          setEmployee(currentEmployee);
          loadTipsReport(currentEmployee.id);
        }
      } catch (error) {
        console.error('Failed to load employee:', error);
      }
    };
    
    loadEmployee();
  }, []);

  const loadTipsReport = async (employeeId: string) => {
    try {
      const data = await api.tips.getEmployeeReport(parseInt(employeeId));
      setTipsReport(data.employeeTipsReport);
    } catch (err) {
      console.error('Error loading tips:', err);
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="space-y-4">

        {/* Statistics */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border border-border bg-card hover:bg-blue-50/50 transition-colors">
                <CardHeader className="pb-3">
                  <CardDescription className="flex items-center gap-2 text-slate-500">
                    <DollarSign className="w-4 h-4" />
                    Total Tips Earned
                  </CardDescription>
                  <CardTitle className="text-4xl font-bold text-blue-600">
                    {formatAmount(tipsReport?.totalTips || 0)}
                  </CardTitle>
                  <p className="text-xs text-slate-500 mt-1">
                    All-time earnings
                  </p>
                </CardHeader>
              </Card>

              <Card className="border-border hover:bg-slate-50/50 transition-colors">
                <CardHeader className="pb-3">
                  <CardDescription className="flex items-center gap-2 text-slate-500">
                    <TrendingUp className="w-4 h-4" />
                    Tips Received
                  </CardDescription>
                  <CardTitle className="text-4xl font-bold">
                    {tipsReport?.tipsCount || 0}
                  </CardTitle>
                  <p className="text-xs text-slate-500 mt-1">
                    Total transactions
                  </p>
                </CardHeader>
              </Card>

              <Card className="border-border hover:bg-slate-50/50 transition-colors">
                <CardHeader className="pb-3">
                  <CardDescription className="flex items-center gap-2 text-slate-500">
                    <Calendar className="w-4 h-4" />
                    Average Per Tip
                  </CardDescription>
                  <CardTitle className="text-4xl font-bold">
                    {tipsReport?.tipsCount > 0 
                      ? formatAmount(tipsReport.totalTips / tipsReport.tipsCount)
                      : formatAmount(0)
                    }
                  </CardTitle>
                  <p className="text-xs text-slate-500 mt-1">
                    Per transaction
                  </p>
                </CardHeader>
              </Card>
            </div>

            {/* Performance Summary */}
            {tipsReport?.totalTips > 0 && (
              <Card className="bg-gradient-to-r from-blue-50 to-blue-100/50 border-border">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold mb-1">Great work! 🎉</h3>
                      <p className="text-sm text-slate-600">
                        You've earned {formatAmount(tipsReport.totalTips)} from {tipsReport.tipsCount} satisfied customers
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-blue-600">
                        {tipsReport.tipsCount}
                      </div>
                      <p className="text-xs text-slate-500">Happy Customers</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {/* Recent Tips */}
        <Card className="border-border">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Tips</CardTitle>
                <CardDescription className="text-slate-500">Your latest tips received</CardDescription>
              </div>
              {tipsReport?.payments && tipsReport.payments.length > 0 && (
                <Badge variant="secondary">
                  {tipsReport.payments.length} transactions
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : !tipsReport?.payments || tipsReport.payments.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-slate-100 mx-auto mb-4 flex items-center justify-center">
                  <DollarSign className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-slate-600 mb-2">No tips received yet</p>
                <p className="text-sm text-slate-500">
                  Your tips will appear here once customers start tipping
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {tipsReport.payments.map((payment: any, index: number) => (
                  <div
                    key={payment.id}
                    className="flex items-start justify-between py-4 px-3 border border-border hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    <div className="flex gap-3 flex-1">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-50 text-blue-600 font-bold flex-shrink-0">
                        #{tipsReport.payments.length - index}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-xl text-blue-600">
                            {formatAmount(payment.amount)}
                          </span>
                          <Badge variant={
                            payment.status === 'completed' ? 'default' : 
                            payment.status === 'confirmed' ? 'secondary' : 
                            'outline'
                          }>
                            {payment.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">
                          {new Date(payment.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                        {payment.notes && (
                          <div className="flex items-start gap-2 mt-3 text-sm bg-blue-50 border border-border p-3 rounded-lg">
                            <MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-600" />
                            <span className="italic text-slate-700">"{payment.notes}"</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
    </div>
  );
}
