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
  ClipboardCheck,
  CheckCircle,
  XCircle,
  Clock,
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
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import dashboardService from '@/lib/dashboardService';
import { getBatchPreOverview, downloadBatchPDF, downloadBatchExcel, downloadStudentPDF, downloadStudentExcel } from '@/lib/assestmentService';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Download,FileText } from 'lucide-react';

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
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedBatch, setSelectedBatch] = useState('mine');
  const [preAssessmentData, setPreAssessmentData] = useState(null);
  const [loadingPreAssessment, setLoadingPreAssessment] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(25);
  const [downloadingBatch, setDownloadingBatch] = useState(false);
  const [downloadingStudent, setDownloadingStudent] = useState(null);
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

  // Fetch pre-assessment data when tab changes
  useEffect(() => {
    if (activeTab === 'pre-assessment' && selectedBatch) {
      const fetchPreAssessmentData = async () => {
        setLoadingPreAssessment(true);
        try {
          const data = await getBatchPreOverview(selectedBatch, currentPage, pageSize);
          setPreAssessmentData(data);
        } catch (error) {
          console.error('Failed to fetch pre-assessment data:', error);
          toast({
            title: 'Error',
            description: 'Failed to load pre-assessment data',
            variant: 'destructive',
          });
        } finally {
          setLoadingPreAssessment(false);
        }
      };
      fetchPreAssessmentData();
    }
  }, [activeTab, selectedBatch, currentPage, pageSize, toast]);

  // Reset page when batch changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedBatch]);

  // Download handlers
  const handleDownloadBatchPDF = async () => {
    try {
      setDownloadingBatch(true);
      const blob = await downloadBatchPDF(selectedBatch);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `batch-${selectedBatch}-report-${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast({
        title: 'Success',
        description: 'Batch report downloaded successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to download batch report',
        variant: 'destructive',
      });
    } finally {
      setDownloadingBatch(false);
    }
  };

  const handleDownloadBatchExcel = async () => {
    try {
      setDownloadingBatch(true);
      const blob = await downloadBatchExcel(selectedBatch);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `batch-${selectedBatch}-report-${Date.now()}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast({
        title: 'Success',
        description: 'Batch report downloaded successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to download batch report',
        variant: 'destructive',
      });
    } finally {
      setDownloadingBatch(false);
    }
  };

  const handleDownloadStudentPDF = async (studentId, studentName) => {
    try {
      setDownloadingStudent(studentId);
      const blob = await downloadStudentPDF(studentId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${studentName}-report-${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast({
        title: 'Success',
        description: `${studentName}'s report downloaded successfully`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to download student report',
        variant: 'destructive',
      });
    } finally {
      setDownloadingStudent(null);
    }
  };

  const handleDownloadStudentExcel = async (studentId, studentName) => {
    try {
      setDownloadingStudent(studentId);
      const blob = await downloadStudentExcel(studentId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${studentName}-report-${Date.now()}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast({
        title: 'Success',
        description: `${studentName}'s report downloaded successfully`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to download student report',
        variant: 'destructive',
      });
    } finally {
      setDownloadingStudent(null);
    }
  };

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

  // Pre-assessment chart data transformations
  const getCompletionData = () => {
    if (!preAssessmentData) return [];
    return [
      { name: 'Completed', value: preAssessmentData.counts.preCompleted, fill: '#10B981' },
      { name: 'Not Completed', value: preAssessmentData.counts.totalStudents - preAssessmentData.counts.preCompleted, fill: '#EF4444' },
    ];
  };

  const getDistributionData = () => {
    if (!preAssessmentData?.overallDistribution?.pre) return [];
    const dist = preAssessmentData.overallDistribution.pre;
    return [
      { range: '0-39%', count: dist['0_39'] || 0, fill: '#EF4444' },
      { range: '40-59%', count: dist['40_59'] || 0, fill: '#F59E0B' },
      { range: '60-79%', count: dist['60_79'] || 0, fill: '#3B82F6' },
      { range: '80-100%', count: dist['80_100'] || 0, fill: '#10B981' },
    ];
  };

  const getSectionAveragesData = () => {
    if (!preAssessmentData?.sectionAverages) return [];
    return preAssessmentData.sectionAverages.map((section, idx) => ({
      name: section.sectionKey.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      average: section.preAvg,
      fill: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'][idx % 5],
    }));
  };

  const handleClickcompare = () => {
    navigate('/admin-student-reports');
  };

  return (
    <MainLayout requiredRole="admin">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-1">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.name}! Here's an overview of your school.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="pre-assessment">
            <ClipboardCheck className="h-4 w-4 mr-2" />
            Pre-Assessment
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">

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
        </TabsContent>

        <TabsContent value="pre-assessment" className="space-y-6">
          {/* Batch Selector */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Pre-Assessment Dashboard</CardTitle>
                  <CardDescription>View pre-assessment analytics for your batches</CardDescription>
                </div>
                <div className="flex items-center gap-3">
                  {preAssessmentData?.downloads && (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDownloadBatchPDF}
                        disabled={downloadingBatch}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Batch PDF
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDownloadBatchExcel}
                        disabled={downloadingBatch}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Batch Excel
                      </Button>
                    </div>
                  )}
                  <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Select batch" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mine">My Batch</SelectItem>
                      {dashboardData.batches.map((batch) => (
                        <SelectItem key={batch._id} value={batch._id}>
                          Batch {batch.year} - {batch.department?.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
          </Card>

          {loadingPreAssessment ? (
            <div className="flex h-[400px] items-center justify-center">
              <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
          ) : preAssessmentData ? (
            <>
              {/* Stats Cards */}
              <div className="grid gap-6 md:grid-cols-3">
                <Card>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-medium">Total Students</CardTitle>
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{preAssessmentData.counts.totalStudents}</div>
                    <p className="text-sm text-muted-foreground mt-1">In this batch</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-medium">Started</CardTitle>
                      <Clock className="h-5 w-5 text-blue-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{preAssessmentData.counts.preStarted}</div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {((preAssessmentData.counts.preStarted / preAssessmentData.counts.totalStudents) * 100).toFixed(1)}% of students
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-medium">Completed</CardTitle>
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{preAssessmentData.counts.preCompleted}</div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {((preAssessmentData.counts.preCompleted / preAssessmentData.counts.totalStudents) * 100).toFixed(1)}% completion rate
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Charts */}
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Completion Status</CardTitle>
                    <CardDescription>Students who completed pre-assessment</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div style={{ height: '300px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={getCompletionData()}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            outerRadius={100}
                            dataKey="value"
                          >
                            {getCompletionData().map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Score Distribution</CardTitle>
                    <CardDescription>Distribution of pre-assessment scores</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div style={{ height: '300px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={getDistributionData()}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="range" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                            {getDistributionData().map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Section Averages */}
              <Card>
                <CardHeader>
                  <CardTitle>Section-wise Averages</CardTitle>
                  <CardDescription>Average scores by assessment section</CardDescription>
                </CardHeader>
                <CardContent>
                  <div style={{ height: '300px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={getSectionAveragesData()} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" domain={[0, 100]} />
                        <YAxis dataKey="name" type="category" width={150} />
                        <Tooltip />
                        <Bar dataKey="average" radius={[0, 8, 8, 0]}>
                          {getSectionAveragesData().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Student List */}
              <Card>
                <div className="px-2 flex items-center justify-between">
                <CardHeader>
                  <CardTitle>Student Performance</CardTitle>
                  <CardDescription>Individual student pre-assessment results</CardDescription>
                  
                </CardHeader>
                <Button onClick={handleClickcompare}>
                Comparision Reports
                  </Button>
                  </div>
                <CardContent>
             
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Student Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Overall Score</TableHead>
                          <TableHead className="text-right">Completed At</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {preAssessmentData.students.slice(0, 10).map((student) => (
                          <TableRow key={student.studentId}>
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell>{student.email}</TableCell>
                            <TableCell>
                              {student.status === 'pre_completed' ? (
                                <Badge className="bg-green-100 text-green-800">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Completed
                                </Badge>
                              ) : student.status === 'not_started' ? (
                                <Badge variant="outline">
                                  <XCircle className="h-3 w-3 mr-1" />
                                  Not Started
                                </Badge>
                              ) : (
                                <Badge className="bg-blue-100 text-blue-800">
                                  <Clock className="h-3 w-3 mr-1" />
                                  In Progress
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              {student.pre?.overall ? (
                                <span className="font-semibold">{student.pre.overall.toFixed(1)}%</span>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right text-sm text-muted-foreground">
                              {student.pre?.completedAt
                                ? new Date(student.pre.completedAt).toLocaleDateString()
                                : '-'}
                            </TableCell>
                            <TableCell className="text-right">
                              {student.status === 'pre_completed' && (
                                <div className="flex justify-end gap-1">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleDownloadStudentPDF(student.studentId, student.name)}
                                    disabled={downloadingStudent === student.studentId}
                                  >
                                    <Download className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleDownloadStudentExcel(student.studentId, student.name)}
                                    disabled={downloadingStudent === student.studentId}
                                  >
                                    <FileText className="h-3 w-3" />
                                  </Button>
                                </div>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  {preAssessmentData.pagination && (
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, preAssessmentData.pagination.total)} of {preAssessmentData.pagination.total} students
                      </p>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                          disabled={currentPage === 1}
                        >
                          Previous
                        </Button>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">
                            Page {currentPage} of {preAssessmentData.pagination.totalPages}
                          </span>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(prev => Math.min(preAssessmentData.pagination.totalPages, prev + 1))}
                          disabled={currentPage === preAssessmentData.pagination.totalPages}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="flex h-[400px] items-center justify-center">
                <div className="text-center">
                  <ClipboardCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No pre-assessment data available</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </MainLayout>
  );
};

export default AdminDashboard;