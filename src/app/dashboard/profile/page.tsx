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
  ArrowLeft, User, Mail, Phone, Building2, Loader2, 
  AlertCircle, Check, Camera, Upload, LogOut
} from 'lucide-react';
import api from '@/lib/api/client';
import { useAuth } from '@/contexts/AuthContext';
import { useSearchParams } from 'next/navigation';

export default function ProfilePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { employer, updateEmployer, isLoading: authLoading, refreshEmployer } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  
  const [formData, setFormData] = useState({
    firstName: '',
    secondName: '',
    phone: '',
    bankAccount: '',
  });

  useEffect(() => {
    // Wait for auth to load before checking
    if (authLoading) return;
    
    if (!employer) {
      router.push('/login');
      return;
    }
    setFormData({
      firstName: employer.firstName || '',
      secondName: employer.secondName || '',
      phone: employer.phone || '',
      bankAccount: employer.bankAccount || '',
    });
    setAvatarPreview(employer.avatarUrl || null);

    // Handle verification success
    const verifyParam = searchParams.get('verify');
    if (verifyParam === 'success') {
      setSuccess('Verification completed successfully!');
      // Ask backend to refresh status from Stripe, then update context
      (async () => {
        try {
          await api.verification.refreshStatus();
        } catch (e) {
          console.warn('Failed to refresh verification status from Stripe', e);
        }
        await refreshEmployer();
        // Clean up URL
        router.replace('/dashboard/profile');
      })();
    }

  }, [employer, authLoading, router, searchParams, refreshEmployer]);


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
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB');
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }

      setAvatarFile(file);
      
      // Create preview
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
    
    if (!employer) {
      setError('Authentication error. Please login again.');
      return;
    }

    if (!formData.firstName || !formData.secondName || !formData.phone) {
      setError('Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Prepare update data
      const updateData: any = {
        firstName: formData.firstName,
        secondName: formData.secondName,
        phone: formData.phone,
        bankAccount: formData.bankAccount || undefined,
      };

      // If uploading new avatar, compress and add to update
      if (avatarFile) {
        const compressedAvatar = await uploadAvatar(avatarFile);
        updateData.avatarUrl = compressedAvatar; // Replaces DiceBear URL
      }

      // Update employer profile in backend
      await api.employer.update(employer.id, updateData);

      // Update local context and storage
      const localUpdate: any = { ...formData };
      if (avatarFile && updateData.avatarUrl) {
        localUpdate.avatarUrl = updateData.avatarUrl; // Use same compressed version
      }
      updateEmployer(localUpdate);
      
      setSuccess('Profile updated successfully! ✅');
      
      // Reset avatar file state
      setAvatarFile(null);
      
      // Scroll to top to show success message
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(err.message || 'Failed to update profile. Please try again.');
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
      <div className="max-w-2xl mx-auto space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <User className="w-7 h-7 text-primary" />
                <h1 className="text-3xl font-bold">Profile Settings</h1>
              </div>
              <p className="text-muted-foreground">Update your personal information</p>
            </div>

            <div>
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
                    <AvatarImage src={avatarPreview || undefined} alt={formData.firstName} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-4xl">
                      {formData.firstName.charAt(0)}{formData.secondName.charAt(0)}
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
                    <Label htmlFor="firstName">
                      First Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="firstName"
                      type="text"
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
                      type="text"
                      value={formData.secondName}
                      onChange={(e) => handleChange('secondName', e.target.value)}
                      placeholder="Doe"
                      disabled={isLoading}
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
                    value={employer.email}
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

              {/* Company Information */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  Company Information
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    type="text"
                    value={employer.companyName}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">
                    Company name cannot be changed
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bankAccount">Bank Account / IBAN</Label>
                  <Input
                    id="bankAccount"
                    type="text"
                    value={formData.bankAccount}
                    onChange={(e) => handleChange('bankAccount', e.target.value)}
                    placeholder="DE89 3704 0044 0532 0130 00"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </form>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => router.push('/dashboard')}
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
            </div>
          </div>
      </div>
  );
}

