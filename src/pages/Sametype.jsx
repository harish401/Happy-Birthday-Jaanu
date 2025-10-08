import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Loader2, 
  TrendingUp, 
  TrendingDown, 
  Download, 
  BarChart3,
  AlertCircle,
  CheckCircle2,
  Info,
  FileText,
  PieChart,
  Activity
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  PieChart as RechartsPie,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
  ComposedChart
} from 'recharts';
import { getSameTypeComparison } from '@/lib/assestmentService';
import studentService from '@/lib/studentService';
import { cn } from '@/lib/utils';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const COLORS = {
  first: '#9CA3AF',
  latest: '#3B82F6',
  improvement: '#10B981',
  decline: '#EF4444',
  neutral: '#6B7280'
};

const CHART_COLORS = ['#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#06B6D4'];

export default function SameTypeComparison() {
  const { user } = useAuth();
  const { toast } = useToast();
  const reportRef = useRef(null);
  const [studentId, setStudentId] = useState(null);
  const [selectedType, setSelectedType] = useState('pre');
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [comparisonData, setComparisonData] = useState(null);
  const [error, setError] = useState('');
  const [showDetailedReport, setShowDetailedReport] = useState(false);

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const student = await studentService.getStudentByUserId(user._id);
        setStudentId(student._id);
      } catch (e) {
        toast({
          title: 'Error',
          description: 'Failed to load student data',
          variant: 'destructive',
        });
      }
    };
    if (user?._id) fetchStudent();
  }, [user, toast]);

  useEffect(() => {
    if (!studentId) return;
    
    const fetchComparison = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getSameTypeComparison(studentId, selectedType);
        setComparisonData(data);
      } catch (e) {
        const errorMsg = e?.response?.data?.message || 'Failed to load comparison data';
        setError(errorMsg);
        if (e?.response?.data?.count !== undefined) {
          setComparisonData(null);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchComparison();
  }, [studentId, selectedType, toast]);

 
  const handleDownloadDetailedPDF = async () => {
    if (!studentId) return;
    
    setDownloading(true);
    try {
      const blob = await downloadSameTypeComparisonPDF(studentId, selectedType);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `comparison-${selectedType}-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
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

  const getImprovementBadge = (improvement) => {
    if (improvement > 0) {
      return (
        <Badge className="bg-green-100 text-green-800 border-green-300">
          <TrendingUp className="w-3 h-3 mr-1" />
          +{improvement.toFixed(1)}%
        </Badge>
      );
    } else if (improvement < 0) {
      return (
        <Badge className="bg-red-100 text-red-800 border-red-300">
          <TrendingDown className="w-3 h-3 mr-1" />
          {improvement.toFixed(1)}%
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-gray-100 text-gray-800 border-gray-300">
          No Change
        </Badge>
      );
    }
  };

  const getInterpretationColor = (interpretation) => {
    const colors = {
      'Excellent': 'text-green-600 bg-green-50',
      'Good': 'text-blue-600 bg-blue-50',
      'Average': 'text-yellow-600 bg-yellow-50',
      'Below Average': 'text-orange-600 bg-orange-50',
      'Poor': 'text-red-600 bg-red-50',
    };
    return colors[interpretation] || 'text-gray-600 bg-gray-50';
  };

  const prepareChartData = () => {
    if (!comparisonData) return null;

    const barChartData = comparisonData.sections.map(section => ({
      name: section.sectionKey.replace(/_/g, ' '),
      [comparisonData.labels.a]: section.a,
      [comparisonData.labels.b]: section.b,
      improvement: section.improvement
    }));

    const radarChartData = comparisonData.sections.map(section => ({
      subject: section.sectionKey.replace(/_/g, ' ').substring(0, 15),
      [comparisonData.labels.a]: section.a,
      [comparisonData.labels.b]: section.b
    }));

    const pieChartData = [
      { name: comparisonData.labels.a, value: comparisonData.overall.a },
      { name: comparisonData.labels.b, value: comparisonData.overall.b }
    ];

    const improvementData = comparisonData.sections
      .map(section => ({
        name: section.sectionKey.replace(/_/g, ' '),
        improvement: section.improvement,
        color: section.improvement > 0 ? COLORS.improvement : section.improvement < 0 ? COLORS.decline : COLORS.neutral
      }))
      .sort((a, b) => b.improvement - a.improvement);

    return { barChartData, radarChartData, pieChartData, improvementData };
  };

  const chartData = prepareChartData();

  if (loading) {
    return (
      <MainLayout requiredRole="student">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto" />
            <p className="text-gray-600">Loading comparison data...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout requiredRole="student">
      <div className="min-h-screen  py-8 px-4">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-xl font-bold ">Assessment Progress</h1>
              <p className="text-gray-600 mt-1">Compare your first and latest attempts</p>
            </div>
            <div className="flex gap-3">
              {comparisonData && (
                <>
                  <Button 
                    onClick={() => setShowDetailedReport(!showDetailedReport)}
                    variant="outline"
                    className="border-blue-300 text-blue-700 hover:bg-blue-50"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    {showDetailedReport ? 'Hide' : 'Show'} Detailed Report
                  </Button>
                  <Button 
                    onClick={handleDownloadDetailedPDF}
                    disabled={downloading}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    {downloading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Download PDF
                      </>
                    )}
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Type Selector */}
          <Tabs value={selectedType} onValueChange={setSelectedType} className="w-full">
            <TabsContent value={selectedType} className="mt-6 space-y-6">
              {error && !comparisonData ? (
                <Card className="border-orange-200 bg-orange-50">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <Info className="h-5 w-5 text-orange-600 mt-0.5" />
                      <div>
                        <p className="font-medium text-orange-900">Not Enough Data</p>
                        <p className="text-sm text-orange-700 mt-1">{error}</p>
                        <p className="text-sm text-orange-600 mt-2">
                          You need to complete at least 2 attempts of the {selectedType}-assessment to view comparisons.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : comparisonData ? (
                <>
                  {/* Main Report Content */}
                  <div ref={reportRef} className="space-y-6  p-6 rounded-lg">
                    {/* Report Header */}
                    <div className="text-center border-b pb-4">
                      {/* <h2 className="text-2xl font-bold text-gray-900">Assessment Progress Report</h2> */}
                      <p className="text-gray-600 mt-1">{selectedType.toUpperCase()} Assessment Comparison</p>
                      <p className="text-sm text-gray-500 mt-2">Generated on {new Date().toLocaleDateString()}</p>
                    </div>

                    {/* Overall Comparison */}
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-xl">Overall Performance</CardTitle>
                            <CardDescription>
                              Comparing {comparisonData.labels?.a} vs {comparisonData.labels?.b}
                            </CardDescription>
                          </div>
                          <Badge variant="outline" className="text-lg px-4 py-2">
                            {comparisonData.attemptsCount} Total Attempts
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-3 gap-6">
                          <div className="text-center p-6 bg-gray-50 rounded-xl">
                            <p className="text-sm font-medium text-gray-600 mb-2">
                              {comparisonData.labels.a}
                            </p>
                            <p className="text-4xl font-bold text-gray-900 mb-2">
                              {comparisonData.overall.a.toFixed(1)}%
                            </p>
                            <Badge className={cn("px-3 py-1", getInterpretationColor(comparisonData.overall.aInterpretation))}>
                              {comparisonData.overall.aInterpretation}
                            </Badge>
                          </div>

                          <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl">
                            <BarChart3 className="h-8 w-8 text-blue-600 mb-2" />
                            <p className="text-sm font-medium text-gray-600 mb-2">Improvement</p>
                            {getImprovementBadge(comparisonData.overall.improvement)}
                          </div>

                          <div className="text-center p-6 bg-blue-50 rounded-xl">
                            <p className="text-sm font-medium text-blue-600 mb-2">
                              {comparisonData.labels.b}
                            </p>
                            <p className="text-4xl font-bold text-blue-900 mb-2">
                              {comparisonData.overall.b.toFixed(1)}%
                            </p>
                            <Badge className={cn("px-3 py-1", getInterpretationColor(comparisonData.overall.bInterpretation))}>
                              {comparisonData.overall.bInterpretation}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Charts Grid */}
                    {showDetailedReport && chartData && (
                      <>
                        {/* Bar Chart - Section Comparison */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <BarChart3 className="h-5 w-5" />
                              Section-wise Score Comparison
                            </CardTitle>
                            <CardDescription>Direct comparison of scores across all sections</CardDescription>
                          </CardHeader>
                          <CardContent>
                            <ResponsiveContainer width="100%" height={400}>
                              <BarChart data={chartData.barChartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                                <YAxis domain={[0, 100]} />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey={comparisonData.labels.a} fill={COLORS.first} radius={[8, 8, 0, 0]} />
                                <Bar dataKey={comparisonData.labels.b} fill={COLORS.latest} radius={[8, 8, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </CardContent>
                        </Card>

                        {/* Radar Chart */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <Activity className="h-5 w-5" />
                              Performance Radar
                            </CardTitle>
                            <CardDescription>360° view of your strengths and areas for improvement</CardDescription>
                          </CardHeader>
                          <CardContent>
                            <ResponsiveContainer width="100%" height={400}>
                              <RadarChart data={chartData.radarChartData}>
                                <PolarGrid />
                                <PolarAngleAxis dataKey="subject" />
                                <PolarRadiusAxis domain={[0, 100]} />
                                <Radar name={comparisonData.labels.a} dataKey={comparisonData.labels.a} stroke={COLORS.first} fill={COLORS.first} fillOpacity={0.3} />
                                <Radar name={comparisonData.labels.b} dataKey={comparisonData.labels.b} stroke={COLORS.latest} fill={COLORS.latest} fillOpacity={0.5} />
                                <Legend />
                                <Tooltip />
                              </RadarChart>
                            </ResponsiveContainer>
                          </CardContent>
                        </Card>

                        {/* Area Chart - Improvement Trend */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <TrendingUp className="h-5 w-5" />
                              Improvement Analysis
                            </CardTitle>
                            <CardDescription>Visualizing your progress from first to latest attempt</CardDescription>
                          </CardHeader>
                          <CardContent>
                            <ResponsiveContainer width="100%" height={400}>
                              <AreaChart data={chartData.barChartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                                <YAxis domain={[0, 100]} />
                                <Tooltip />
                                <Legend />
                                <Area type="monotone" dataKey={comparisonData.labels.a} stroke={COLORS.first} fill={COLORS.first} fillOpacity={0.3} />
                                <Area type="monotone" dataKey={comparisonData.labels.b} stroke={COLORS.latest} fill={COLORS.latest} fillOpacity={0.5} />
                              </AreaChart>
                            </ResponsiveContainer>
                          </CardContent>
                        </Card>

                        {/* Improvement Bar Chart */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <TrendingUp className="h-5 w-5" />
                              Section Improvement Ranking
                            </CardTitle>
                            <CardDescription>Which sections improved the most</CardDescription>
                          </CardHeader>
                          <CardContent>
                            <ResponsiveContainer width="100%" height={400}>
                              <BarChart data={chartData.improvementData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" domain={[-50, 50]} />
                                <YAxis dataKey="name" type="category" width={150} />
                                <Tooltip />
                                <Bar dataKey="improvement" radius={[0, 8, 8, 0]}>
                                  {chartData.improvementData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                  ))}
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </CardContent>
                        </Card>

                        {/* Pie Chart */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <PieChart className="h-5 w-5" />
                              Overall Score Distribution
                            </CardTitle>
                            <CardDescription>Visual representation of your scores</CardDescription>
                          </CardHeader>
                          <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                              <RechartsPie>
                                <Pie
                                  data={chartData.pieChartData}
                                  cx="50%"
                                  cy="50%"
                                  labelLine={false}
                                  label={({ name, value }) => `${name}: ${value.toFixed(1)}%`}
                                  outerRadius={100}
                                  fill="#8884d8"
                                  dataKey="value"
                                >
                                  <Cell fill={COLORS.first} />
                                  <Cell fill={COLORS.latest} />
                                </Pie>
                                <Tooltip />
                                <Legend />
                              </RechartsPie>
                            </ResponsiveContainer>
                          </CardContent>
                        </Card>
                      </>
                    )}

                    {/* Section-wise Comparison */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Section-wise Progress Details</CardTitle>
                        <CardDescription>Detailed breakdown by assessment sections</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {comparisonData.sections.map((section, index) => (
                            <div key={section.sectionKey} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                              <div className="flex items-center justify-between mb-4">
                                <h4 className="font-semibold  capitalize">
                                  {index + 1}. {section.sectionKey.replace(/_/g, ' ')}
                                </h4>
                                {getImprovementBadge(section.improvement)}
                              </div>
                              
                              <div className="grid md:grid-cols-2 gap-4">
                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                  <div>
                                    <p className="text-xs text-gray-600 mb-1">{comparisonData.labels.a}</p>
                                    <p className="text-2xl font-bold text-gray-900">{section.a.toFixed(1)}%</p>
                                  </div>
                                  <Badge className={cn("", getInterpretationColor(section.aInterpretation))}>
                                    {section.aInterpretation}
                                  </Badge>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                                  <div>
                                    <p className="text-xs text-blue-600 mb-1">{comparisonData.labels.b}</p>
                                    <p className="text-2xl font-bold text-blue-900">{section.b.toFixed(1)}%</p>
                                  </div>
                                  <Badge className={cn("", getInterpretationColor(section.bInterpretation))}>
                                    {section.bInterpretation}
                                  </Badge>
                                </div>
                              </div>

                              <div className="mt-4">
                                <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                                  <span>Progress</span>
                                  <span>{section.improvement > 0 ? 'Improved' : section.improvement < 0 ? 'Decreased' : 'No Change'}</span>
                                </div>
                                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                  <div 
                                    className={cn(
                                      "h-full transition-all",
                                      section.improvement > 0 ? "bg-gradient-to-r from-green-500 to-emerald-500" :
                                      section.improvement < 0 ? "bg-gradient-to-r from-red-500 to-orange-500" :
                                      "bg-gray-400"
                                    )}
                                    style={{ width: `${Math.min(Math.abs(section.improvement) * 2, 100)}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Summary Card */}
                    <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
                      <CardContent className="pt-6">
                        <div className="flex items-start gap-3">
                          {comparisonData.overall.improvement > 0 ? (
                            <>
                              <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5" />
                              <div>
                                <p className="font-semibold text-green-900 text-lg">Great Progress! 🎉</p>
                                <p className="text-green-700 mt-1">
                                  You've improved your overall score by {comparisonData.overall.improvement.toFixed(1)}% 
                                  from your first attempt. Keep up the excellent work!
                                </p>
                                <ul className="mt-3 space-y-1 text-sm text-green-600">
                                  <li>• Total attempts: {comparisonData.attemptsCount}</li>
                                  <li>• Current performance: {comparisonData.overall.bInterpretation}</li>
                                  <li>• Sections improved: {comparisonData.sections.filter(s => s.improvement > 0).length}/{comparisonData.sections.length}</li>
                                </ul>
                              </div>
                            </>
                          ) : comparisonData.overall.improvement < 0 ? (
                            <>
                              <AlertCircle className="h-6 w-6 text-orange-600 flex-shrink-0 mt-0.5" />
                              <div>
                                <p className="font-semibold text-orange-900 text-lg">Room for Improvement</p>
                                <p className="text-orange-700 mt-1">
                                  Your score decreased by {Math.abs(comparisonData.overall.improvement).toFixed(1)}% 
                                  from your first attempt. Don't worry - Our unique mentors team will help you improve and try again!
                                </p>
                                <ul className="mt-3 space-y-1 text-sm text-orange-600">
                                  <li>• Focus on sections with declining scores</li>
                                  <li>• Review concepts before your next attempt</li>
                                  <li>• You have {comparisonData.attemptsCount} completed attempts</li>
                                </ul>
                              </div>
                            </>
                          ) : (
                            <>
                              <Info className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
                              <div>
                                <p className="font-semibold text-blue-900 text-lg">Consistent Performance</p>
                                <p className="text-blue-700 mt-1">
                                  Your score remained the same. Review challenging areas to improve further.
                                </p>
                              </div>
                            </>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </>
              ) : null}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </MainLayout>
  );
}