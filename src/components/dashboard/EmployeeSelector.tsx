'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import api from '@/lib/api/client';

interface EmployeeSelectorProps {
  companyName: string;
  onSelectEmployee: (employee: any) => void;
  onBack: () => void;
}

export function EmployeeSelector({ companyName, onSelectEmployee, onBack }: EmployeeSelectorProps) {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const result = await api.employee.getByCompany(companyName);
      setEmployees(result.employeesByCompany || []);
    } catch (err) {
      console.error('Error loading employees:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="w-full max-w-md space-y-6 mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={onBack} className="h-9 w-9">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">Select Employee</h1>
            <p className="text-base text-muted-foreground">{companyName}</p>
          </div>
        </div>

        <div className="space-y-1">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : employees.length === 0 ? (
            <div className="text-center py-12 text-base text-muted-foreground">
              No employees found
            </div>
          ) : (
            employees.map((employee) => (
              <Button
                key={employee.id}
                variant="ghost"
                className="w-full justify-start h-auto py-3"
                onClick={() => onSelectEmployee(employee)}
              >
                <div className="flex items-center gap-3 w-full ">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-base font-bold text-primary-foreground">
                    {employee.firstName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-semibold text-base">{employee.firstName} {employee.secondName}</p>
                    <p className="text-sm text-muted-foreground">{employee.role}</p>
                  </div>
                </div>
              </Button>
            ))
          )}
        </div>
      </div>
  );
}
