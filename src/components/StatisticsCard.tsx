'use client';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, DollarSign, Users, CreditCard, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { formatAmount } from '@/lib/currency';

interface StatisticsCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: 'dollar' | 'users' | 'credit' | 'trending';
  trend?: {
    value: number;
    label: string;
    direction: 'up' | 'down';
  };
  badge?: {
    label: string;
    variant?: 'default' | 'secondary' | 'outline' | 'destructive';
  };
}

export function StatisticsCard({ 
  title, 
  value, 
  description, 
  icon, 
  trend,
  badge 
}: StatisticsCardProps) {
  const getIcon = () => {
    switch (icon) {
      case 'dollar':
        return <DollarSign className="w-4 h-4" />;
      case 'users':
        return <Users className="w-4 h-4" />;
      case 'credit':
        return <CreditCard className="w-4 h-4" />;
      case 'trending':
        return <TrendingUp className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <Card className="hover:bg-accent/50 transition-colors">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardDescription className="flex items-center gap-2">
            {icon && getIcon()}
            {title}
          </CardDescription>
          {badge && (
            <Badge variant={badge.variant || 'secondary'} className="text-xs">
              {badge.label}
            </Badge>
          )}
        </div>
        <CardTitle className="text-3xl font-bold">
          {typeof value === 'number' && title.toLowerCase().includes('revenue') || 
           typeof value === 'number' && title.toLowerCase().includes('total') || 
           typeof value === 'number' && title.toLowerCase().includes('tips') ||
           typeof value === 'number' && title.toLowerCase().includes('payment')
            ? formatAmount(value)
            : value}
        </CardTitle>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
        {trend && (
          <div className="flex items-center gap-1 mt-2">
            {trend.direction === 'up' ? (
              <ArrowUpRight className="w-4 h-4 text-primary" />
            ) : (
              <ArrowDownRight className="w-4 h-4 text-destructive" />
            )}
            <span className={`text-sm font-medium ${trend.direction === 'up' ? 'text-primary' : 'text-destructive'}`}>
              {trend.value > 0 ? '+' : ''}{trend.value}%
            </span>
            <span className="text-sm text-muted-foreground">{trend.label}</span>
          </div>
        )}
      </CardHeader>
    </Card>
  );
}

interface PaymentItem {
  id: string;
  amount: number;
  status: string;
  type: 'fix' | 'tip';
  date: string;
  employeeName?: string;
  notes?: string;
}

interface RecentPaymentsProps {
  payments: PaymentItem[];
  isLoading?: boolean;
}

export function RecentPayments({ payments, isLoading }: RecentPaymentsProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Payments</CardTitle>
          <CardDescription>Latest transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Payments</CardTitle>
        <CardDescription>Latest transactions</CardDescription>
      </CardHeader>
      <CardContent>
        {payments.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No payments yet
          </div>
        ) : (
          <div className="space-y-1">
            {payments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between py-3 border-b last:border-b-0 hover:bg-accent/50 transition-colors rounded-lg px-2"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-lg">
                      {formatAmount(payment.amount)}
                    </span>
                    <Badge 
                      variant={
                        payment.status === 'completed' ? 'default' : 
                        payment.status === 'confirmed' ? 'secondary' : 
                        'outline'
                      }
                    >
                      {payment.status}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {payment.type === 'fix' ? 'Invoice' : 'Tip'}
                    </Badge>
                  </div>
                  {payment.employeeName && (
                    <p className="text-sm text-muted-foreground mt-0.5">
                      For: {payment.employeeName}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(payment.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface TopEmployeesProps {
  employees: Array<{
    id: string;
    name: string;
    totalTips: number;
    tipsCount: number;
    avatarUrl?: string;
  }>;
  isLoading?: boolean;
}

export function TopEmployees({ employees, isLoading }: TopEmployeesProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top Earners</CardTitle>
          <CardDescription>Employees with most tips</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Earners</CardTitle>
        <CardDescription>Employees with most tips this period</CardDescription>
      </CardHeader>
      <CardContent>
        {employees.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No tip data yet
          </div>
        ) : (
          <div className="space-y-2">
            {employees.map((employee, index) => (
              <div
                key={employee.id}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-accent transition-colors border"
              >
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold text-sm">
                  #{index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{employee.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {employee.tipsCount} tips
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg">
                    {formatAmount(employee.totalTips)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

