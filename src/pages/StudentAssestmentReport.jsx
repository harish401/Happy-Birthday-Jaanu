import React, { useEffect, useState } from 'react';
import { getStudentReport, getSameTypeComparison, downloadSameTypeComparisonPDF } from '@/lib/assestmentService';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import studentService from '@/lib/studentService';
import MainLayout from '@/components/layout/MainLayout';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  AlertCircle, 
  Loader2, 
  TrendingUp, 
  TrendingDown, 
  Award, 
  Download, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  BarChart3,
  RefreshCw,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  FileSpreadsheet,
  ChartBar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import api from '@/lib/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';

export default function StudentAssestmentReport() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [studentId, setStudentId] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [comparisonData, setComparisonData] = useState({ pre: null, post: null });
  const [loadingComparison, setLoadingComparison] = useState({ pre: false, post: false });
  const [showComparisonModal, setShowComparisonModal] = useState(false);

  // First, fetch the student ID
  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const student = await studentService.getStudentByUserId(user._id);
        setStudentId(student._id);
        setError('');
      } catch (e) {
        setError('Failed to load student data');
        setLoading(false);
      }
    };

    if (user?._id) {
      fetchStudent();
    } else {
      setLoading(false);
      setError('User not authenticated');
    }
  }, [user]);

  // Then fetch the report when studentId is available
  useEffect(() => {
    if (!studentId) return;

    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await getStudentReport(studentId);
        if (!mounted) return;
        setData(res);
        setError('');
      } catch (e) {
        setError(e?.response?.data?.message || 'Failed to load report');
      } finally {
        setLoading(false);
      }
    })();
    
    return () => { mounted = false; };
  }, [studentId]);

  // Fetch comparison data for pre and post
  useEffect(() => {
    if (!studentId || activeTab !== 'comparison') return;

    const fetchComparisons = async () => {
      // Fetch pre comparison
      setLoadingComparison(prev => ({ ...prev, pre: true }));
      try {
        const preComp = await getSameTypeComparison('me', 'pre');
        setComparisonData(prev => ({ ...prev, pre: preComp }));
      } catch (e) {
        setComparisonData(prev => ({ ...prev, pre: { error: e?.response?.data?.message || 'No data' } }));
      } finally {
        setLoadingComparison(prev => ({ ...prev, pre: false }));
      }

      // Fetch post comparison
      setLoadingComparison(prev => ({ ...prev, post: true }));
      try {
        const postComp = await getSameTypeComparison('me', 'post');
        setComparisonData(prev => ({ ...prev, post: postComp }));
      } catch (e) {
        setComparisonData(prev => ({ ...prev, post: { error: e?.response?.data?.message || 'No data' } }));
      } finally {
        setLoadingComparison(prev => ({ ...prev, post: false }));
      }
    };

    fetchComparisons();
  }, [studentId, activeTab]);

  const { toast } = useToast();

  const handleDownloadComparisonPDF = async (type) => {
    try {
      setDownloading(true);
      const blob = await downloadSameTypeComparisonPDF('me', type);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}-comparison-${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast({
        title: 'Success',
        description: 'Comparison report downloaded successfully',
      });
    } catch (e) {
      toast({
        title: 'Error',
        description: 'Failed to download comparison report',
        variant: 'destructive',
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      setDownloading(true);
      const response = await api.get('/assessments/reports/student/me/pdf', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `assessment-report-${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast({
        title: 'Success',
        description: 'PDF downloaded successfully',
      });
    } catch (e) {
      toast({
        title: 'Error',
        description: 'Failed to download PDF',
        variant: 'destructive',
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadExcel = async () => {
    try {
      setDownloading(true);
      const response = await api.get('/assessments/reports/student/me/xlsx', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `assessment-report-${Date.now()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast({
        title: 'Success',
        description: 'Excel file downloaded successfully',
      });
    } catch (e) {
      toast({
        title: 'Error',
        description: 'Failed to download Excel',
        variant: 'destructive',
      });
    } finally {
      setDownloading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <MainLayout requiredRole="student">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading your report...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Error state
  if (error) {
    return (
      <MainLayout requiredRole="student">
        <Alert variant="destructive" className="max-w-2xl mx-auto mt-8">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </MainLayout>
    );
  }

  // Helper functions for UI
  const getInterpretationColor = (interpretation) => {
    switch (interpretation?.toLowerCase()) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-200';
      case 'good': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'average': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-red-600 bg-red-50 border-red-200';
    }
  };

  const getImprovementIcon = (improvement) => {
    if (improvement > 0) return <ArrowUpRight className="h-5 w-5 text-green-600" />;
    if (improvement < 0) return <ArrowDownRight className="h-5 w-5 text-red-600" />;
    return <Minus className="h-5 w-5 text-gray-400" />;
  };

  // Pre vs Post Comparison View
  if (data.sections && data.overall) {
    return (
      <MainLayout requiredRole="student">
        <div className="max-w-7xl mx-auto space-y-8 p-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h1 className="text-4xl font-bold tracking-tight">Assessment Report</h1>
              <p className="text-lg text-muted-foreground">Pre vs Post Assessment Comparison</p>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="default"
                onClick={() => setActiveTab('comparison')}
                className="gap-2"
              >
                <ChartBar className="h-4 w-4" />
                Comparison Report
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleDownloadPDF} disabled={downloading}>
                  <Download className="h-4 w-4 mr-2" />
                  PDF
                </Button>
                <Button variant="outline" onClick={handleDownloadExcel} disabled={downloading}>
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Excel
                </Button>
              </div>
            </div>
          </div>

          {/* Overall Performance Card */}
          <Card className="border-2 shadow-lg">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                  <Award className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Overall Performance</CardTitle>
                  <CardDescription>Your complete assessment journey</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                <Card className="bg-slate-50">
                  <CardContent className="p-6">
                    <p className="text-sm font-medium text-muted-foreground mb-3">Pre Assessment</p>
                    <div className="space-y-3">
                      <div className="flex items-baseline gap-3">
                        <span className="text-4xl font-bold">{data.overall.pre}%</span>
                      </div>
                      <Badge className={cn("text-xs", getInterpretationColor(data.overall.preInterpretation))}>
                        {data.overall.preInterpretation}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-blue-50">
                  <CardContent className="p-6">
                    <p className="text-sm font-medium text-muted-foreground mb-3">Post Assessment</p>
                    <div className="space-y-3">
                      <div className="flex items-baseline gap-3">
                        <span className="text-4xl font-bold">{data.overall.post}%</span>
                      </div>
                      <Badge className={cn("text-xs", getInterpretationColor(data.overall.postInterpretation))}>
                        {data.overall.postInterpretation}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card className={data.overall.improvement > 0 ? "bg-green-50" : "bg-red-50"}>
                  <CardContent className="p-6">
                    <p className="text-sm font-medium text-muted-foreground mb-3">Improvement</p>
                    <div className="flex items-center gap-3">
                      {getImprovementIcon(data.overall.improvement)}
                      <span className={cn(
                        "text-4xl font-bold",
                        data.overall.improvement > 0 ? "text-green-600" : "text-red-600"
                      )}>
                        {data.overall.improvement > 0 ? '+' : ''}{data.overall.improvement}%
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground font-medium">Overall Progress</span>
                  <span className="font-bold">{data.overall.post}%</span>
                </div>
                <Progress value={data.overall.post} className="h-4" />
              </div>

              {data.qualified !== undefined && (
                <Alert className={cn(
                  "border-2",
                  data.qualified ? 'border-green-200 bg-green-50' : 'border-amber-200 bg-amber-50'
                )}>
                  {data.qualified ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      <AlertTitle className="text-green-800">Qualified!</AlertTitle>
                      <AlertDescription className="text-green-700">
                        Congratulations! You've met the qualification threshold of {data.threshold}% in all sections.
                      </AlertDescription>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-5 w-5 text-amber-600" />
                      <AlertTitle className="text-amber-800">Not Yet Qualified</AlertTitle>
                      <AlertDescription className="text-amber-700">
                        You need to score at least {data.threshold}% in all sections to qualify. Keep practicing!
                      </AlertDescription>
                    </>
                  )}
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Section-wise Comparison */}
          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-3">
                <BarChart3 className="h-6 w-6 text-primary" />
                <div>
                  <CardTitle className="text-xl">Section-wise Performance</CardTitle>
                  <CardDescription>Detailed breakdown by section</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {data.sections.map((section, idx) => (
                <div key={idx}>
                  {idx > 0 && <Separator className="my-6" />}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-lg">{section.sectionKey}</h3>
                      {section.qualified !== undefined && (
                        section.qualified ? (
                          <Badge className="bg-green-100 text-green-800 border-green-200">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Qualified
                          </Badge>
                        ) : (
                          <Badge className="bg-red-100 text-red-800 border-red-200">
                            <XCircle className="h-3 w-3 mr-1" />
                            Not Qualified
                          </Badge>
                        )
                      )}
                    </div>
                    
                    <div className="grid md:grid-cols-3 gap-4">
                      <Card className="bg-gradient-to-br from-slate-50 to-white">
                        <CardContent className="p-4">
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Pre Assessment</p>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold">{section.pre}%</span>
                            <Badge variant="outline" className={cn("text-xs", getInterpretationColor(section.preInterpretation))}>
                              {section.preInterpretation}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="bg-gradient-to-br from-blue-50 to-white">
                        <CardContent className="p-4">
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Post Assessment</p>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold">{section.post}%</span>
                            <Badge variant="outline" className={cn("text-xs", getInterpretationColor(section.postInterpretation))}>
                              {section.postInterpretation}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className={cn(
                        "bg-gradient-to-br",
                        section.improvement > 0 ? "from-green-50 to-white" : section.improvement < 0 ? "from-red-50 to-white" : "from-gray-50 to-white"
                      )}>
                        <CardContent className="p-4">
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Improvement</p>
                          <div className="flex items-center gap-2">
                            {getImprovementIcon(section.improvement)}
                            <span className={cn(
                              "text-2xl font-bold",
                              section.improvement > 0 ? "text-green-600" : section.improvement < 0 ? "text-red-600" : "text-gray-600"
                            )}>
                              {section.improvement > 0 ? '+' : ''}{section.improvement}%
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

const handleSameTypeComparison = () => {
  navigate('/same-type-comparison');
}
  // Pre Only View
  if (data.preOnly) {
    return (
      <MainLayout requiredRole="student">
        <div className="max-w-6xl mx-auto space-y-8 p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight">Pre Assessment Report</h1>
              <p className="text-lg text-muted-foreground">Your initial assessment results</p>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="default"
                onClick={handleSameTypeComparison}
                className="gap-2"
              >
                <ChartBar className="h-4 w-4" />
                Comparison Report
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleDownloadPDF} disabled={downloading}>
                  <Download className="h-4 w-4 mr-2" />
                  PDF
                </Button>
                <Button variant="outline" onClick={handleDownloadExcel} disabled={downloading}>
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Excel
                </Button>
              </div>
            </div>
          </div>

          <Card className="border-2 shadow-lg">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                  <FileText className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl">Overall Score</CardTitle>
                  <CardDescription>Pre Assessment Performance</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-baseline gap-4">
                <span className="text-2xl font-bold">{data.preOnly.overallPercentage}%</span>
                <Badge className={cn("text-sm", getInterpretationColor(data.preOnly.overallInterpretation))}>
                  {data.preOnly.overallInterpretation}
                </Badge>
              </div>
              <Progress value={data.preOnly.overallPercentage} className="h-4" />
              <p className="text-sm text-muted-foreground font-medium">
                Score: {data.preOnly.overallScore} / {data.preOnly.overallMax} points
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl">Section-wise Scores</CardTitle>
              <CardDescription>Performance breakdown by section</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {data.preOnly.sectionScores.map((section, idx) => (
                <div key={idx}>
                  {idx > 0 && <Separator className="my-6" />}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-lg">{section.sectionKey}</h3>
                      <Badge className={cn("text-xs", getInterpretationColor(section.interpretation))}>
                        {section.interpretation}
                      </Badge>
                    </div>
                    <div className="flex items-baseline gap-3">
                      <span className="text-2xl font-bold">{section.percentage}%</span>
                      <span className="text-sm text-muted-foreground">
                        ({section.total} / {section.max} points)
                      </span>
                    </div>
                    <Progress value={section.percentage} className="h-3" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  // Post Only View
  if (data.postOnly) {
    return (
      <MainLayout requiredRole="student">
        <div className="max-w-6xl mx-auto space-y-8 p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h1 className="text-4xl font-bold tracking-tight">Post Assessment Report</h1>
              <p className="text-lg text-muted-foreground">Your final assessment results</p>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="default"
                onClick={handleDownloadComparisonPDF}
                className="gap-2"
              >
                <ChartBar className="h-4 w-4" />
                Comparison Report
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleDownloadPDF} disabled={downloading}>
                  <Download className="h-4 w-4 mr-2" />
                  PDF
                </Button>
                <Button variant="outline" onClick={handleDownloadExcel} disabled={downloading}>
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Excel
                </Button>
              </div>
            </div>
          </div>

          <Card className="border-2 shadow-lg">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                  <FileText className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Overall Score</CardTitle>
                  <CardDescription>Post Assessment Performance</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-baseline gap-4">
                <span className="text-5xl font-bold">{data.postOnly.overallPercentage}%</span>
                <Badge className={cn("text-sm", getInterpretationColor(data.postOnly.overallInterpretation))}>
                  {data.postOnly.overallInterpretation}
                </Badge>
              </div>
              <Progress value={data.postOnly.overallPercentage} className="h-4" />
              <p className="text-sm text-muted-foreground font-medium">
                Score: {data.postOnly.overallScore} / {data.postOnly.overallMax} points
              </p>
              
              {data.qualified !== undefined && (
                <Alert className={cn(
                  "border-2",
                  data.qualified ? 'border-green-200 bg-green-50' : 'border-amber-200 bg-amber-50'
                )}>
                  {data.qualified ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      <AlertTitle className="text-green-800">Qualified!</AlertTitle>
                      <AlertDescription className="text-green-700">
                        Congratulations! You've met the qualification threshold of {data.threshold}% in all sections.
                      </AlertDescription>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-5 w-5 text-amber-600" />
                      <AlertTitle className="text-amber-800">Not Yet Qualified</AlertTitle>
                      <AlertDescription className="text-amber-700">
                        You need to score at least {data.threshold}% in all sections to qualify.
                      </AlertDescription>
                    </>
                  )}
                </Alert>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl">Section-wise Scores</CardTitle>
              <CardDescription>Performance breakdown by section</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {data.postOnly.sectionScores.map((section, idx) => (
                <div key={idx}>
                  {idx > 0 && <Separator className="my-6" />}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-lg">{section.sectionKey}</h3>
                      <div className="flex items-center gap-2">
                        {section.qualified !== undefined && (
                          section.qualified ? (
                            <Badge className="bg-green-100 text-green-800 text-xs border-green-200">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Passed
                            </Badge>
                          ) : (
                            <Badge className="bg-red-100 text-red-800 text-xs border-red-200">
                              <XCircle className="h-3 w-3 mr-1" />
                              Failed
                            </Badge>
                          )
                        )}
                        <Badge className={cn("text-xs", getInterpretationColor(section.interpretation))}>
                          {section.interpretation}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-baseline gap-3">
                      <span className="text-3xl font-bold">{section.percentage}%</span>
                      <span className="text-sm text-muted-foreground">
                        ({section.total} / {section.max} points)
                      </span>
                    </div>
                    <Progress value={section.percentage} className="h-3" />
                    {section.threshold && (
                      <div className="text-sm text-muted-foreground">
                        Minimum required: {section.threshold}%
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  const renderComparisonView = (type, compData) => {
    if (loadingComparison[type]) {
      return (
        <Card className="border-dashed">
          <CardContent className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </CardContent>
        </Card>
      );
    }

    if (compData?.error || compData?.message) {
      return (
        <Alert className="border-amber-200 bg-amber-50">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertTitle>No Comparison Available</AlertTitle>
          <AlertDescription>
            {compData?.message || compData?.error || `You need at least 2 ${type} assessment attempts to see comparison.`}
          </AlertDescription>
        </Alert>
      );
    }

    if (!compData) return null;


  }
  return (
    <MainLayout requiredRole="student">
      <div className="max-w-6xl mx-auto space-y-6 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Assessment Reports</h1>
            <p className="text-muted-foreground">View your assessment results and progress</p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="comparison">
              <RefreshCw className="h-4 w-4 mr-2" />
              Progress Tracking
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-6">
            {loading ? (
              <div className="flex items-center justify-center min-h-[40vh]">
                <div className="text-center space-y-4">
                  <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                  <p className="text-muted-foreground">Loading your report...</p>
                </div>
              </div>
            ) : error ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : !data ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>No Assessment Data</AlertTitle>
                <AlertDescription>
                  You haven't completed any assessments yet.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-6">
                {/* Render existing overview content based on data type */}
                {data.sections && data.overall && (
                  // Pre vs Post comparison view (existing code)
                  <div>Pre vs Post view content here</div>
                )}
                {data.preOnly && (
                  // Pre only view (existing code)
                  <div>Pre only view content here</div>
                )}
                {data.postOnly && (
                  // Post only view (existing code)  
                  <div>Post only view content here</div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="comparison" className="space-y-6 mt-6">
            <div className="space-y-8">
              {/* Pre Assessment Comparison */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  <h2 className="text-xl font-bold">Pre-Assessment Progress</h2>
                </div>
                {renderComparisonView('pre', comparisonData.pre)}
              </div>

              <Separator className="my-8" />

              {/* Post Assessment Comparison */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="h-5 w-5 text-green-600" />
                  <h2 className="text-xl font-bold">Post-Assessment Progress</h2>
                </div>
                {renderComparisonView('post', comparisonData.post)}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}