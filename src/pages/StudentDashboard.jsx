import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import MainLayout from '@/components/layout/MainLayout';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  GraduationCap,
  BookOpen,
  DollarSign,
  MessageSquare,
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import dashboardService from '@/lib/dashboardService';

const StatCard = ({ title, value, icon, description }) => (
  <Card>
    <CardHeader className="pb-2">
      <div className="flex items-center justify-between">
        <CardTitle className="text-lg font-medium">{title}</CardTitle>
        <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center">
          {icon}
        </div>
      </div>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      {description && (
        <CardDescription className="mt-1">{description}</CardDescription>
      )}
    </CardContent>
  </Card>
);

const StudentDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [dashboardData, setDashboardData] = useState({
    stats: {
      batch: '',
      department: '',
      activeVideos: 0,
      scheduledVideos: 0,
      totalEnquiries: 0,
      videoTrend: 0,
    },
    paymentStatus: {
      totalFee: 0,
      discount: 0,
      amountDue: 0,
      nextPaymentDate: null,
      isFullPaid: false,
    },
    recentEnquiries: [],
    recentVideos: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const data = await dashboardService.getStudentDashboard();
        setDashboardData(data);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        toast({
          title: 'Error',
          description: 'Failed to load dashboard data',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (user?.role === 'student') {
      fetchData();
    }
  }, [user, toast]);

  const stats = [
    {
      title: 'Enrolled Batch',
      value: dashboardData.stats.batch,
      icon: <GraduationCap className="h-4 w-4 text-primary" />,
      description: `Department: ${dashboardData.stats.department}`,
    },
    {
      title: 'Active Videos',
      value: dashboardData.stats.activeVideos.toString(),
      icon: <BookOpen className="h-4 w-4 text-primary" />,
      description: `Scheduled: ${dashboardData.stats.scheduledVideos}`,
    },
    {
      title: 'Pending Fees',
      value: `$${dashboardData.paymentStatus.amountDue.toLocaleString()}`,
      icon: <DollarSign className="h-4 w-4 text-primary" />,
      description: dashboardData.paymentStatus.isFullPaid
        ? 'All fees paid'
        : `Due by ${new Date(dashboardData.paymentStatus.nextPaymentDate || Date.now()).toLocaleDateString()}`,
    },
    {
      title: 'Total Enquiries',
      value: dashboardData.stats.totalEnquiries.toString(),
      icon: <MessageSquare className="h-4 w-4 text-primary" />,
      description: 'Recent enquiries below',
    },
  ];

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex h-[calc(100vh-6rem)] items-center justify-center">
          <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout className="font-poppins" requiredRole="student">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-1 font-poppins">Student Dashboard</h1>
        <p className="text-muted-foreground font-poppins">
          Welcome back, {user?.name}! Here's your learning overview.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid gap-6 mt-8 lg:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Recent Videos</CardTitle>
            <CardDescription>Latest active videos in your batch</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardData.recentVideos.length > 0 ? (
                dashboardData.recentVideos.map((video) => (
                  <div
                    key={video.videoId}
                    className="flex items-center justify-between border-b pb-2"
                  >
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center mr-3">
                        <BookOpen className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{video.title}</p>
                        <p className="text-sm text-muted-foreground">
                          Uploaded{' '}
                          {new Date(video.uploadedAt || Date.now()).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  No active videos found
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Recent Enquiries</CardTitle>
            <CardDescription>Your latest enquiries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardData.recentEnquiries.length > 0 ? (
                dashboardData.recentEnquiries.map((enquiry) => (
                  <div
                    key={enquiry._id}
                    className="flex items-center justify-between border-b pb-2"
                  >
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center mr-3">
                        <MessageSquare className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{enquiry.subject}</p>
                        <p className="text-sm text-muted-foreground">
                          Status: {enquiry.status} |{' '}
                          {new Date(enquiry.createdAt || Date.now()).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  No enquiries found
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default StudentDashboard;