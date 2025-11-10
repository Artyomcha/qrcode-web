'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, UserPlus, Mail, Phone, Briefcase, Loader2, 
  AlertCircle, Lock, Users, Check, Trash2 
} from 'lucide-react';
import api from '@/lib/api/client';
import { useAuth } from '@/contexts/AuthContext';

function AddEmployeeForm({ companyName, onSuccess, onCancel }: any) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    secondName: '',
    role: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.firstName || !formData.secondName || !formData.role || 
        !formData.email || !formData.phone || !formData.password) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await api.employee.register({
        firstName: formData.firstName,
        secondName: formData.secondName,
        role: formData.role,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        companyName,
      });
      
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to add employee. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onCancel} className="h-9 w-9">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <CardTitle className="text-xl">Add New Employee</CardTitle>
            <CardDescription>{companyName}</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">
                First Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                placeholder="John"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="secondName">
                Last Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="secondName"
                value={formData.secondName}
                onChange={(e) => handleChange('secondName', e.target.value)}
                placeholder="Doe"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="role" className="flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" />
              Role <span className="text-destructive">*</span>
            </Label>
            <Input
              id="role"
              value={formData.role}
              onChange={(e) => handleChange('role', e.target.value)}
              placeholder="Waiter, Bartender, Chef..."
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              Email <span className="text-destructive">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="john.doe@company.com"
              autoComplete="email"
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              Phone <span className="text-destructive">*</span>
            </Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="+1 234 567 8900"
              autoComplete="tel"
              disabled={isLoading}
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Lock className="w-4 h-4" />
              Set Password
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password">
                  Password <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">
                  Confirm Password <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  placeholder="Repeat password"
                  autoComplete="new-password"
                  disabled={isLoading}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Adding...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Add Employee
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default function EmployeesManagementPage() {
  const router = useRouter();
  const { employer, isLoading: authLoading } = useAuth();
  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!employer) {
      router.push('/login');
      return;
    }
    loadEmployees(employer.companyName);
  }, [authLoading, employer, router]);

  const loadEmployees = async (companyName: string) => {
    try {
      const result = await api.employee.getByCompany(companyName);
      setEmployees(result.employeesByCompany || []);
    } catch (err) {
      console.error('Error loading employees:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmployeeAdded = () => {
    setShowAddForm(false);
    if (employer) {
      loadEmployees(employer.companyName);
    }
  };

  const handleDeleteEmployee = async (employeeId: string, employeeName: string) => {
    if (!confirm(`Are you sure you want to delete ${employeeName}? This action cannot be undone.`)) {
      return;
    }

    try {
      await api.employee.delete(employeeId);
      if (employer) {
        loadEmployees(employer.companyName);
      }
    } catch (err: any) {
      alert('Failed to delete employee: ' + (err.message || 'Unknown error'));
    }
  };

  if (authLoading || !employer) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (showAddForm) {
    return (
      <div className="h-full bg-white rounded-3xl shadow-sm p-8">
        <div className="max-w-2xl mx-auto">
              <AddEmployeeForm
                companyName={employer.companyName}
                onSuccess={handleEmployeeAdded}
                onCancel={() => setShowAddForm(false)}
              />
        </div>
      </div>
    );
  }

  return (
      <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-7 h-7 text-primary" />
                  <h1 className="text-3xl font-bold">Employees</h1>
                </div>
                <p className="text-muted-foreground">
                  {employer.companyName} · {employees.length} employee{employees.length !== 1 ? 's' : ''}
                </p>
              </div>
              <Button onClick={() => setShowAddForm(true)} className="gap-2">
                <UserPlus className="w-4 h-4" />
                Add Employee
              </Button>
            </div>

          <div>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : employees.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No employees yet</p>
                <Button onClick={() => setShowAddForm(true)} className="gap-2">
                  <UserPlus className="w-4 h-4" />
                  Add Your First Employee
                </Button>
              </div>
            ) : (
              <div className="space-y-1">
                {employees.map((employee) => (
                  <div
                    key={employee.id}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 border-border"
                  >
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={employee.avatarUrl} alt={employee.firstName} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {employee.firstName.charAt(0)}{employee.secondName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-semibold">
                        {employee.firstName} {employee.secondName}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge variant="secondary" className="text-xs">
                          {employee.role}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {employee.email}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-sm text-muted-foreground">
                        {employee.phone}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleDeleteEmployee(employee.id, `${employee.firstName} ${employee.secondName}`)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
      </div>
  );
}

