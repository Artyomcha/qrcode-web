'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, User, Mail, Phone, Briefcase, Loader2, 
  AlertCircle, Check, Camera, Upload, Building2 
} from 'lucide-react';
import api from '@/lib/api/client';
import { useSearchParams } from 'next/navigation';

export default function EmployeeProfilePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [employee, setEmployee] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  
  const [formData, setFormData] = useState({
    role: '',
    phone: '',
  });

  useEffect(() => {
    // 🔒 FORTRESS MODE: Загружаем данные сотрудника с сервера
    const loadEmployee = async () => {
      try {
        const currentEmployee = await api.auth.getCurrentEmployee();
        console.log('Current employee:', currentEmployee);
        if (currentEmployee) {
          setEmployee(currentEmployee);
          setFormData({
            role: currentEmployee.role || '',
            phone: currentEmployee.phone || '',
          });
          setAvatarPreview(currentEmployee.avatarUrl || null);
        } else {
          console.log('No employee found, redirecting to login');
          router.push('/login');
        }
      } catch (error) {
        console.error('Failed to load employee:', error);
        router.push('/login');
      }
    };
    
    loadEmployee();

    // Handle verification success
    const verifyParam = searchParams.get('verify');
    if (verifyParam === 'success') {
      setSuccess('Verification completed successfully!');
      // Ask backend to refresh status from Stripe, then reload
      (async () => {
        try {
          await api.verification.refreshStatus();
        } catch (e) {
          console.warn('Failed to refresh verification status from Stripe', e);
        }
        await loadEmployee();
        // Clean up URL
        router.replace('/employee/profile');
      })();
    }
  }, [router, searchParams]);


  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
    setSuccess(null);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB');
        return;
      }

      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }

      setAvatarFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  const uploadAvatar = async (file: File): Promise<string> => {
    // Convert to base64 without compression (using TEXT field in DB)
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };


  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.role || !formData.phone) {
      setError('Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Prepare update data
      const updateData: any = {
        role: formData.role,
        phone: formData.phone,
      };

      // If uploading new avatar, compress and add to update
      if (avatarFile) {
        const compressedAvatar = await uploadAvatar(avatarFile);
        updateData.avatarUrl = compressedAvatar; // Replaces DiceBear URL
      }

      await api.employee.update(employee.id, updateData);

      const updatedEmployee: any = {
        ...employee,
        ...formData,
      };

      // Update avatar locally if uploaded
      if (avatarFile && updateData.avatarUrl) {
        updatedEmployee.avatarUrl = updateData.avatarUrl;
      }
      
      // 🔒 FORTRESS MODE: Ничего не сохраняем в localStorage!
      // Данные только в памяти (React state)
      
      setEmployee(updatedEmployee);
      setSuccess('Profile updated successfully!');
      setAvatarFile(null);
      
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(err.message || 'Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!employee) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => router.push('/employee/dashboard')} 
                className="h-9 w-9"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <CardTitle className="text-2xl flex items-center gap-2">
                  <User className="w-6 h-6" />
                  Profile Settings
                </CardTitle>
                <CardDescription className="mt-1">
                  Update your personal information
                </CardDescription>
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

            {success && (
              <Alert className="mb-4 bg-green-50 text-green-900 border-green-200">
                <Check className="h-4 w-4" />
                <AlertDescription>{success}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleUpdate} className="space-y-6">
              {/* Avatar Section */}
              <div className="flex flex-col items-center gap-4">
                <div className="relative">
                  <Avatar className="h-32 w-32">
                    <AvatarImage src={avatarPreview || undefined} alt={employee.firstName} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-4xl">
                      {employee.firstName?.charAt(0)}{employee.secondName?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    className="absolute bottom-0 right-0 h-10 w-10 rounded-full shadow-lg"
                    onClick={handleAvatarClick}
                  >
                    <Camera className="w-5 h-5" />
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </div>
                <div className="text-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAvatarClick}
                    className="gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    Upload Photo
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    JPG, PNG or GIF (max. 5MB)
                  </p>
                </div>
              </div>

              <Separator />

              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Personal Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      type="text"
                      value={employee.firstName}
                      disabled
                      className="bg-muted"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="secondName">Last Name</Label>
                    <Input
                      id="secondName"
                      type="text"
                      value={employee.secondName}
                      disabled
                      className="bg-muted"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={employee.email}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">
                    Email cannot be changed
                  </p>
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
                    disabled={isLoading}
                  />
                </div>
              </div>

              <Separator />

              {/* Work Information */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  Work Information
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="companyName" className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    Company
                  </Label>
                  <Input
                    id="companyName"
                    type="text"
                    value={employee.companyName}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">
                    Company cannot be changed
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role" className="flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5" />
                    Role / Position <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="role"
                    type="text"
                    value={formData.role}
                    onChange={(e) => handleChange('role', e.target.value)}
                    placeholder="Waiter, Bartender, Chef..."
                    disabled={isLoading}
                  />
                </div>
              </div>
            </form>
          </CardContent>

          <CardFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => router.push('/employee/dashboard')}
              disabled={isLoading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Updating...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </CardFooter>
      </Card>
    </div>
  );
}

