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
  Users,
  GraduationCap,
  BookOpen,
  CalendarDays,
  TrendingUp,
  DollarSign,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useToast } from '@/components/ui/use-toast';
import dashboardService from '@/lib/dashboardService';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const StatCard = ({ title, value, icon, description, trend }) => (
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
        <CardDescription className="flex items-center mt-1">
          {trend !== undefined && (
            <span className={trend > 0 ? 'text-secondary mr-1' : 'text-destructive mr-1'}>
              <TrendingUp className="h-3 w-3 inline" />
              {trend}%
            </span>
          )}
          {description}
        </CardDescription>
      )}
    </CardContent>
  </Card>
);

const AdminDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalStudents: 0,
      staffMembers: 0,
      feesCollected: 0,
      pendingPayments: 0,
      pendingStudents: 0,
      studentsTrend: 0,
    },
    departments: [],
    batches: [],
    departmentStudentData: [],
    monthlyFeeData: [],
    batchDistributionData: [],
    paymentStatusData: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [animatedStats, setAnimatedStats] = useState({
    students: 0,
    batches: 0,
    staffMembers: 0,
    feesCollected: 0,
    pendingPayments: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const data = await dashboardService.getAdminDashboard();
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

    if (user?.role === 'admin') {
      fetchData();
    }
  }, [user, toast]);

  useEffect(() => {
    if (dashboardData && dashboardData.stats) {
      const interval = setInterval(() => {
        setAnimatedStats(prev => ({
          students: Math.min(prev.students + Math.ceil(dashboardData.stats.totalStudents / 50), dashboardData.stats.totalStudents),
          batches: Math.min(prev.batches + Math.ceil(dashboardData.batches.length / 50), dashboardData.batches.length),
          staffMembers: Math.min(prev.staffMembers + Math.ceil(dashboardData.stats.staffMembers / 50), dashboardData.stats.staffMembers),
          feesCollected: Math.min(prev.feesCollected + Math.ceil(dashboardData.stats.feesCollected / 50), dashboardData.stats.feesCollected),
          pendingPayments: Math.min(prev.pendingPayments + Math.ceil(dashboardData.stats.pendingPayments / 50), dashboardData.stats.pendingPayments),
        }));
      }, 20);
      return () => clearInterval(interval);
    }
  }, [dashboardData]);

  const stats = [
    {
      title: 'Total Students',
      value: animatedStats.students.toString(),
      icon: <GraduationCap className="h-4 w-4 text-primary" />,
      description: 'Last 30 days',
      trend: dashboardData.stats.studentsTrend,
    },
    {
      title: 'Departments',
      value: dashboardData.departments.length.toString(),
      icon: <BookOpen className="h-4 w-4 text-primary" />,
    },
    {
      title: 'Batches',
      value: animatedStats.batches.toString(),
      icon: <CalendarDays className="h-4 w-4 text-primary" />,
    },
    {
      title: 'Staff Members',
      value: animatedStats.staffMembers.toString(),
      icon: <Users className="h-4 w-4 text-primary" />,
    },
    {
      title: 'Total Fees Collected',
      value: `$${animatedStats.feesCollected.toLocaleString()}`,
      icon: <DollarSign className="h-4 w-4 text-primary" />,
      description: 'This month',
      trend: 5, // Could be dynamic from API
    },
    {
      title: 'Pending Payments',
      value: `$${animatedStats.pendingPayments.toLocaleString()}`,
      icon: <DollarSign className="h-4 w-4 text-primary" />,
      description: `From ${dashboardData.stats.pendingStudents} students`,
    },
  ];
  const transformedDepartmentData = dashboardData.departmentStudentData.map(item => ({
    key: item.name,
    data: item.value,
    color: item.color
  }));

  // Custom color scheme for consistent theming
  const colorScheme = [
    '#3B82F6', // Blue
    '#10B981', // Emerald
    '#F59E0B', // Amber
    '#EF4444', // Red
    '#8B5CF6', // Violet
    '#06B6D4', // Cyan
    '#84CC16', // Lime
    '#F97316', // Orange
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
    <MainLayout requiredRole="admin">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-1">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.name}! Here's an overview of your school.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid gap-6 mt-8 lg:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Department Distribution</CardTitle>
            <CardDescription>Students per department</CardDescription>
          </CardHeader>
          <CardContent>
            <div style={{ height: '250px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={transformedDepartmentData.slice(0, 3)}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="data"
                    label={({ key, percent }) => `${key} ${(percent * 100).toFixed(0)}%`}
                  >
                    {transformedDepartmentData.slice(0, 3).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || colorScheme[index % colorScheme.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
          <div className="flex justify-center p-4 border-t border-border/50">
            <Link to="/departments">
              <Button variant="outline" size="sm">See All Departments</Button>
            </Link>
          </div>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Monthly Fee Collection</CardTitle>
            <CardDescription>Last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <div style={{ height: '250px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={dashboardData.monthlyFeeData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#8884d8"
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Batch Distribution</CardTitle>
            <CardDescription>Students per batch</CardDescription>
          </CardHeader>
          <CardContent>
            <div style={{ height: '250px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dashboardData.batchDistributionData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="students" fill="#8884d8">
                    {dashboardData.batchDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Payment Status</CardTitle>
            <CardDescription>Paid vs Pending payments</CardDescription>
          </CardHeader>
          <CardContent>
            <div style={{ height: '250px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dashboardData.paymentStatusData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="paid" name="Paid" fill="#00C49F" />
                  <Bar dataKey="pending" name="Pending" fill="#FFBB28" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 mt-8 lg:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Recent Departments</CardTitle>
            <CardDescription>Latest departments added to the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardData.departments.length > 0 ? (
                dashboardData.departments.slice(0, 3).map((dept) => (
                  <div
                    key={dept._id}
                    className="flex items-center justify-between border-b pb-2"
                  >
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center mr-3">
                        <BookOpen className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{dept.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Added{' '}
                          {new Date(dept.createdAt || Date.now()).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  No departments found
                </div>
              )}
            </div>
          </CardContent>
          <div className="flex justify-center p-4 border-t border-border/50">
            <Link to="/departments">
              <Button variant="outline" size="sm">See All Departments</Button>
            </Link>
          </div>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Recent Batches</CardTitle>
            <CardDescription>Latest batches added to the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardData.batches.length > 0 ? (
                dashboardData.batches.slice(0, 3).map((batch) => (
                  <div
                    key={batch._id}
                    className="flex items-center justify-between border-b pb-2"
                  >
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center mr-3">
                        <CalendarDays className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">Batch {batch.year}</p>
                        <p className="text-sm text-muted-foreground">
                          {batch.department?.name || 'Unknown'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  No batches found
                </div>
              )}
            </div>
          </CardContent>
          <div className="flex justify-center p-4 border-t border-border/50">
            <Link to="/batches">
              <Button variant="outline" size="sm">See All Batches</Button>
            </Link>
          </div>
        </Card>
      </div>
    </MainLayout>
  );
};

export default AdminDashboard;