import React, { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { useAuth } from '@/contexts/AuthContext';
import studentService from '@/lib/studentService';
import { Loader2, Save, GraduationCap, Phone, Home, BookOpen, CalendarDays, DollarSign, User, Mail, BadgeCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { jwtDecode } from 'jwt-decode';
const StudentProfile = () => {
  const { user, token } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState({
    _id: '',
    phone: '',
    whatsappNumber: '',
    address: '',
    qualification: '',
    department: '',
    batch: '',
    fee: 0,
    discount: 0,
    paid: 0,
    pending: 0,
    nextPaymentDate: '',
    isFullPaid: false,
  });
  const [id, setId] = useState('');
  const paymentProgress = profile.fee > 0 
    ? Math.min(100, Math.round((profile.paid / (profile.fee - profile.discount)) * 100)) 
    : 0;
 
  // Fetch profile data
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user || user.role !== 'student') return;

      setIsLoading(true);
      try {
        const data = await studentService.getStudentByUserId(user._id);
        setId(data._id)
        setProfile({
          _id: data._id,
          phone: data.phone || '',
          whatsappNumber: data.whatsappNumber || '',
          address: data.address || '',
          qualification: data.qualification || '',
          department: data.department?.name || 'N/A',
          batch: data.batch?.year || 'N/A',
          fee: data.fee || 0,
          discount: data.discount || 0,
          paid: data.paid || 0,
          pending: data.fee && !data.isFullPaid ? (data.fee - (data.discount || 0) - (data.paid || 0)) : 0,
          nextPaymentDate: data.nextPaymentDate ? new Date(data.nextPaymentDate).toLocaleDateString() : 'N/A',
          isFullPaid: data.isFullPaid || false,
        });
      } catch (error) {
        console.error('Failed to fetch profile:', error);
        toast({
          title: 'Error',
          description: 'Failed to load profile data',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [user, toast]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {

  
      const updateData = {
        phone: profile.phone,
        whatsappNumber: profile.whatsappNumber,
        address: profile.address,
        qualification: profile.qualification,
      };
      
      await studentService.updateProfile(id, updateData);
      toast({
        title: 'Success',
        description: 'Profile updated successfully!',
      });
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <MainLayout requiredRole="student">
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Loading your profile...</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout requiredRole="student">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-2">Student Dashboard</h1>
        <div className="flex items-center text-muted-foreground">
          <User className="h-4 w-4 mr-2" />
          <p>Manage your personal information and track payments</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <form onSubmit={handleSubmit}>
            <Card className="shadow-sm">
              <CardHeader className="bg-muted/30">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl">Personal Information</CardTitle>
                    <CardDescription>Update your contact details and profile information</CardDescription>
                  </div>
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={user?.profileImage} />
                    <AvatarFallback className="bg-primary text-white text-lg">
                      {user?.name?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center gap-4 p-4 bg-muted/20 rounded-lg">
                    <div className="flex-shrink-0">
                      <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mr-4">
                        <GraduationCap className="h-8 w-8 text-primary" />
                      </div>
                    </div>
                    <div className="flex-grow">
                      <h2 className="text-xl font-medium flex items-center">
                        {user?.name}
                        {profile.isFullPaid && (
                          <Badge variant="success" className="ml-2 bg-green-100 text-green-800">
                            <BadgeCheck className="h-3 w-3 mr-1" />
                            Full Paid
                          </Badge>
                        )}
                      </h2>
                      <div className="flex items-center text-muted-foreground mt-1">
                        <Mail className="h-4 w-4 mr-2" />
                        <p>{user?.email}</p>
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <Badge variant="outline" className="bg-primary/5">
                          {profile.department}
                        </Badge>
                        <Badge variant="outline" className="bg-primary/5">
                          Batch {profile.batch}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm font-medium">
                        Phone Number
                      </Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          name="phone"
                          value={profile.phone}
                          onChange={handleInputChange}
                          className="pl-10 border-muted-foreground/20 focus:border-primary"
                          placeholder="Your phone number"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="whatsappNumber" className="text-sm font-medium">
                        WhatsApp Number
                      </Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="whatsappNumber"
                          name="whatsappNumber"
                          value={profile.whatsappNumber}
                          onChange={handleInputChange}
                          className="pl-10 border-muted-foreground/20 focus:border-primary"
                          placeholder="WhatsApp contact number"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="address" className="text-sm font-medium">
                        Address
                      </Label>
                      <div className="relative">
                        <Home className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="address"
                          name="address"
                          value={profile.address}
                          onChange={handleInputChange}
                          className="pl-10 border-muted-foreground/20 focus:border-primary"
                          placeholder="Your residential address"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="qualification" className="text-sm font-medium">
                        Qualification
                      </Label>
                      <div className="relative">
                        <BookOpen className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="qualification"
                          name="qualification"
                          value={profile.qualification}
                          onChange={handleInputChange}
                          className="pl-10 border-muted-foreground/20 focus:border-primary"
                          placeholder="Your highest qualification"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="batch" className="text-sm font-medium">
                        Batch Year
                      </Label>
                      <div className="relative">
                        <CalendarDays className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="batch"
                          name="batch"
                          value={profile.batch}
                          className="pl-10 bg-muted/20"
                          disabled
                        />
                      </div>
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="department" className="text-sm font-medium">
                        Department
                      </Label>
                      <div className="relative">
                        <BookOpen className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="department"
                          name="department"
                          value={profile.department}
                          className="pl-10 bg-muted/20"
                          disabled
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end bg-muted/10 px-6 py-4">
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="transition-all hover:shadow-md"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving Changes...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Profile
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </form>
        </div>

        <div className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader className="bg-muted/30">
              <CardTitle className="flex items-center">
                <DollarSign className="h-5 w-5 mr-2 text-primary" />
                Payment Summary
              </CardTitle>
              <CardDescription>Track your fee details and payment status</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Payment Progress</span>
                    <span className="text-sm font-medium">{paymentProgress}%</span>
                  </div>
                  <Progress value={paymentProgress} className="h-2" />
                </div>
                
                <div className="rounded-lg border bg-card p-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <div className="text-sm text-muted-foreground flex items-center">
                        <DollarSign className="h-4 w-4 mr-1" />
                        Total Fee
                      </div>
                      <div className="font-medium">${profile.fee.toLocaleString()}</div>
                    </div>
                    <Separator />

                    <div className="flex justify-between items-center">
                      <div className="text-sm text-muted-foreground flex items-center">
                        <DollarSign className="h-4 w-4 mr-1" />
                        Discount
                      </div>
                      <div className="font-medium text-green-600">-${profile.discount.toLocaleString()}</div>
                    </div>
                    <Separator />

                    <div className="flex justify-between items-center">
                      <div className="text-sm text-muted-foreground flex items-center">
                        <DollarSign className="h-4 w-4 mr-1" />
                        Paid Amount
                      </div>
                      <div className="font-medium text-green-600">${profile.paid.toLocaleString()}</div>
                    </div>
                    <Separator />

                    <div className="flex justify-between items-center">
                      <div className="text-sm font-medium flex items-center">
                        <DollarSign className="h-4 w-4 mr-1" />
                        Pending Amount
                      </div>
                      <div className="font-bold text-destructive">${profile.pending.toLocaleString()}</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border bg-card p-4">
                  <div className="flex justify-between items-center">
                    <div className="text-sm font-medium flex items-center">
                      <CalendarDays className="h-4 w-4 mr-2" />
                      Next Payment Due
                    </div>
                    <Badge 
                      variant={profile.isFullPaid ? "success" : "outline"} 
                      className={profile.isFullPaid ? "bg-green-100 text-green-800" : ""}
                    >
                      {profile.isFullPaid ? "Fully Paid" : profile.nextPaymentDate}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="bg-muted/10 px-6 py-4">
              <Button className="w-full" variant="outline">
                <DollarSign className="h-4 w-4 mr-2" />
                View Payment History
              </Button>
            </CardFooter>
          </Card>

          <Card className="shadow-sm bg-primary/5">
            <CardHeader>
              <CardTitle className="text-sm">Need Help?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                If you have any questions about your payments or profile information, please contact the finance department.
              </p>
            </CardContent>
            <CardFooter>
              <Button variant="ghost" size="sm" className="w-full">
                Contact Support
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
};

export default StudentProfile;