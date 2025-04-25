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
import departmentService from '@/lib/departmentService';
import batchService from '@/lib/batchService';
import studentService from '@/lib/studentService';
import staffService from '@/lib/staffService';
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

const Dashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [departments, setDepartments] = useState([]);
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [staffMembers, setStaffMembers] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    totalStudents: 0,
    staffMembers: 0,
    feesCollected: 0,
    pendingPayments: 0,
    pendingStudents: 0,
    studentsTrend: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch departments, batches, and staff
        const [deptData, batchData, staffData] = await Promise.all([
          departmentService.getAll(),
          batchService.getAll(),
          staffService.getAll(),
        ]);
        setDepartments(deptData);
        setBatches(batchData);
        setStaffMembers(staffData);

        // Fetch students and payments for all batches
        const studentPromises = batchData.map((batch) =>
          studentService.getByBatch(batch._id),
        );
        const paymentPromises = batchData.map((batch) =>
          studentService.getBatchPayments(batch._id),
        );
        const studentData = (await Promise.all(studentPromises)).flat();
        const paymentData = await Promise.all(paymentPromises);

        // Process students
        const uniqueStudents = studentData.reduce((acc, student) => {
          acc[student._id] = student;
          return acc;
        }, {});
        const studentList = Object.values(uniqueStudents);
        setStudents(studentList);

        // Process payments
        const allPayments = paymentData
          .flatMap((batchPayments) =>
            batchPayments.students?.map((student) =>
              student.payments?.map((payment) => ({
                studentId: student._id,
                amount: payment.amount,
                status: payment.status,
                date: payment.date,
              })),
            ),
          )
          .flat()
          .filter(Boolean);
        setPayments(allPayments);

        // Calculate dashboard stats
        const totalCollected = allPayments.reduce(
          (sum, payment) => (payment.status === 'paid' ? sum + payment.amount : sum),
          0,
        );
        const pendingAmount = allPayments.reduce(
          (sum, payment) => (payment.status === 'pending' ? sum + payment.amount : sum),
          0,
        );
        const pendingStudentsCount = new Set(
          allPayments
            .filter((payment) => payment.status === 'pending')
            .map((payment) => payment.studentId),
        ).size;

        // Calculate students trend (e.g., % change in students over last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const recentStudents = studentList.filter(
          (student) => new Date(student.createdAt || Date.now()) >= thirtyDaysAgo,
        );
        const previousStudents = studentList.filter(
          (student) => new Date(student.createdAt || Date.now()) < thirtyDaysAgo,
        );
        const studentsTrend =
          previousStudents.length > 0
            ? Math.round(
                ((recentStudents.length - previousStudents.length) /
                  previousStudents.length) *
                  100,
              )
            : 0;

        setDashboardStats({
          totalStudents: studentList.length,
          staffMembers: staffData.length,
          feesCollected: totalCollected,
          pendingPayments: pendingAmount,
          pendingStudents: pendingStudentsCount,
          studentsTrend,
        });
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

    fetchData();
  }, [toast]);

  // Prepare data for charts
  const departmentStudentData = departments.map((dept, index) => ({
    name: dept.name,
    value: students.filter((student) => student.department?._id === dept._id).length,
    color: COLORS[index % COLORS.length],
  }));

  const monthlyFeeData = Array(6)
    .fill()
    .map((_, i) => {
      const month = new Date();
      month.setMonth(month.getMonth() - 5 + i);
      const monthName = month.toLocaleString('default', { month: 'short' });
      const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
      const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);

      const monthPayments = payments.filter(
        (payment) =>
          payment.status === 'paid' &&
          new Date(payment.date) >= monthStart &&
          new Date(payment.date) <= monthEnd,
      );
      const totalAmount = monthPayments.reduce((sum, payment) => sum + payment.amount, 0);

      return {
        name: monthName,
        amount: totalAmount,
      };
    });

  const batchDistributionData = batches.map((batch, index) => ({
    name: `Batch ${batch.year}`,
    students: students.filter((student) => student.batch?._id === batch._id).length,
    color: COLORS[index % COLORS.length],
  }));

  const paymentStatusData = [
    {
      name: 'Status',
      paid: payments.filter((p) => p.status === 'paid').length,
      pending: payments.filter((p) => p.status === 'pending').length,
    },
  ];

  const stats = [
    {
      title: 'Total Students',
      value: dashboardStats.totalStudents.toString(),
      icon: <GraduationCap className="h-4 w-4 text-primary" />,
      description: 'Last 30 days',
      trend: dashboardStats.studentsTrend,
    },
    {
      title: 'Departments',
      value: departments.length.toString(),
      icon: <BookOpen className="h-4 w-4 text-primary" />,
    },
    {
      title: 'Batches',
      value: batches.length.toString(),
      icon: <CalendarDays className="h-4 w-4 text-primary" />,
    },
    {
      title: 'Staff Members',
      value: dashboardStats.staffMembers.toString(),
      icon: <Users className="h-4 w-4 text-primary" />,
    },
    {
      title: 'Total Fees Collected',
      value: `$${dashboardStats.feesCollected.toLocaleString()}`,
      icon: <DollarSign className="h-4 w-4 text-primary" />,
      description: 'This month',
      trend: 5, // Could be calculated dynamically with more payment history
    },
    {
      title: 'Pending Payments',
      value: `$${dashboardStats.pendingPayments.toLocaleString()}`,
      icon: <DollarSign className="h-4 w-4 text-primary" />,
      description: `From ${dashboardStats.pendingStudents} students`,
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
    <MainLayout requiredRole="admin">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-1">Dashboard</h1>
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
                    data={departmentStudentData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {departmentStudentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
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
                  data={monthlyFeeData}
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
                  data={batchDistributionData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="students" fill="#8884d8">
                    {batchDistributionData.map((entry, index) => (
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
                  data={paymentStatusData}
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
              {departments.length > 0 ? (
                departments.slice(0, 5).map((dept) => (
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
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Recent Batches</CardTitle>
            <CardDescription>Latest batches added to the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {batches.length > 0 ? (
                batches.slice(0, 5).map((batch) => (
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
                          {typeof batch.department === 'string'
                            ? batch.department
                            : batch.department?.name}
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
        </Card>
      </div>
    </MainLayout>
  );
};

export default Dashboard;