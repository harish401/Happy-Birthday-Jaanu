import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { getSameTypeComparison, downloadSameTypeComparisonPDF } from '@/lib/assestmentService';
import studentService from '@/lib/studentService';
import MainLayout from '@/components/layout/MainLayout';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertCircle,
  Loader2,
  Search,
  Download,
  User,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Award,
  FileText,
  CheckCircle2,
  XCircle,
  BarChart3,
  Minus,
  FileSpreadsheet,
  ChartBar
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from 'recharts';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Dialog } from '@/components/ui/dialog';

// Error Boundary Component
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="h-8 w-8 text-destructive mb-4" />
          <h3 className="text-lg font-medium mb-1">Something went wrong</h3>
          <p className="text-sm text-muted-foreground">Error: {this.state.error.message}</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}

const COLORS = {
  first: '#0088FE',
  latest: '#00C49F',
  improvement: '#FFBB28',
  decline: '#FF8042',
};

const ITEMS_PER_PAGE = 10;

export default function AdminStudentReports() {
  const { toast } = useToast();
  const navigate = useNavigate();

  // State for student search and selection
  const [searchTerm, setSearchTerm] = useState('');
  const [allStudents, setAllStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false); // Control custom drawer

  // State for report data
  const [activeTab, setActiveTab] = useState('pre');
  const [comparisonData, setComparisonData] = useState({ pre: null, post: null });
  const [loadingReport, setLoadingReport] = useState({ pre: false, post: false });
  const [downloading, setDownloading] = useState({ pre: false, post: false });

  // Refs for chart containers
  const barChartRef = useRef(null);
  const lineChartRef = useRef(null);
  const radarChartRef = useRef(null);

  // Fetch all students on component mount
  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      try {
        const students = await studentService.getAll();
        setAllStudents(students);
        setFilteredStudents(students);
      } catch (error) {
        console.error('Error fetching students:', error);
        toast({
          title: 'Error',
          description: 'Failed to fetch students',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, [toast]);

  // Handle search with client-side filtering
  const handleSearch = () => {
    if (!searchTerm.trim()) {
      setFilteredStudents(allStudents);
      setCurrentPage(1);
      return;
    }

    setSearching(true);
    const searchLower = searchTerm.toLowerCase();
    const filtered = allStudents.filter(student =>
      student.name.toLowerCase().includes(searchLower) ||
      student.email.toLowerCase().includes(searchLower) ||
      student._id.toLowerCase().includes(searchLower)
    );
    setFilteredStudents(filtered);
    setCurrentPage(1);
    setSearching(false);
  };

  // Handle pagination
  const totalPages = Math.ceil(filteredStudents.length / ITEMS_PER_PAGE);
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Select a student and load their reports, open drawer
  const handleSelectStudent = (student) => {
    setSelectedStudent(student);
    setSearchTerm('');
    setFilteredStudents(allStudents);
    setCurrentPage(1);
    setIsDrawerOpen(true); // Open custom drawer
    loadComparisonData(student._id, 'pre');
    loadComparisonData(student._id, 'post');
  };

  // Load comparison data for a student
  const loadComparisonData = async (studentId, type) => {
    if (!studentId) return;

    setLoadingReport(prev => ({ ...prev, [type]: true }));
    try {
      const data = await getSameTypeComparison(studentId, type);
      const normalizedData = {
        type: data.type,
        attemptsCount: data.attemptsCount,
        labels: data.labels,
        firstAttempt: { score: data.overall?.a || 0, interpretation: data.overall?.aInterpretation || 'N/A' },
        latestAttempt: { score: data.overall?.b || 0, interpretation: data.overall?.bInterpretation || 'N/A' },
        improvement: {
          scoreDifference: data.overall?.improvement || 0,
          percentageChange: data.overall?.a ? (data.overall.improvement / data.overall.a) * 100 : 0,
          status: data.overall?.improvement > 0 ? 'improved' : data.overall?.improvement < 0 ? 'declined' : 'no_change'
        },
        sections: data.sections.reduce((acc, section) => ({
          ...acc,
          [section.sectionKey]: {
            firstAttempt: { score: section.a || 0, interpretation: section.aInterpretation || 'N/A' },
            latestAttempt: { score: section.b || 0, interpretation: section.bInterpretation || 'N/A' },
            improvement: section.improvement || 0
          }
        }), {})
      };
      setComparisonData(prev => ({ ...prev, [type]: normalizedData }));
    } catch (error) {
      console.error(`Error loading ${type} assessment data:`, error);
      setComparisonData(prev => ({
        ...prev,
        [type]: { error: error.response?.data?.message || 'Failed to load report' }
      }));
    } finally {
      setLoadingReport(prev => ({ ...prev, [type]: false }));
    }
  };

  // Download PDF report
  const handleDownloadPDF = async (type) => {
    if (!selectedStudent) return;

    setDownloading(prev => ({ ...prev, [type]: true }));
    try {
      const blob = await downloadSameTypeComparisonPDF(selectedStudent._id, type);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${selectedStudent.name.replace(/\s+/g, '_')}_${type.toUpperCase()}_Comparison_Report.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(`Error downloading ${type} report:`, error);
      toast({
        title: 'Error',
        description: `Failed to download ${type.toUpperCase()} report`,
        variant: 'destructive',
      });
    } finally {
      setDownloading(prev => ({ ...prev, [type]: false }));
    }
  };

  // Download detailed PDF with charts and stats
  const handleDownloadDetailedPDF = async (type) => {
    const data = comparisonData[type];
    if (!data || data.error) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 10;
    let yOffset = margin;

    // Add title
    doc.setFontSize(18);
    doc.text(`Detailed ${data.type.toUpperCase()} Report for ${selectedStudent.name}`, margin, yOffset);
    yOffset += 10;

    // Add summary stats
    doc.setFontSize(12);
    doc.text(`Attempt 1 Score: ${data.firstAttempt.score.toFixed(1)}/100 (${data.firstAttempt.interpretation})`, margin, yOffset);
    yOffset += 7;
    doc.text(`Attempt 5 Score: ${data.latestAttempt.score.toFixed(1)}/100 (${data.latestAttempt.interpretation})`, margin, yOffset);
    yOffset += 7;
    doc.text(`Improvement: ${data.improvement.scoreDifference.toFixed(1)} points (${data.improvement.percentageChange.toFixed(1)}%)`, margin, yOffset);
    yOffset += 7;
    doc.text(`Status: ${data.improvement.status}`, margin, yOffset);
    yOffset += 10;

    // Add section-wise stats
    doc.text('Section-wise Statistics:', margin, yOffset);
    yOffset += 7;
    Object.entries(data.sections).forEach(([sectionKey, section], index) => {
      if (yOffset > pageHeight - margin - 20) {
        doc.addPage();
        yOffset = margin;
      }
      doc.text(`${sectionKey.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}:`, margin, yOffset);
      yOffset += 7;
      doc.text(`  Attempt 1: ${section.firstAttempt.score.toFixed(1)} (${section.firstAttempt.interpretation})`, margin, yOffset);
      yOffset += 7;
      doc.text(`  Attempt 5: ${section.latestAttempt.score.toFixed(1)} (${section.latestAttempt.interpretation})`, margin, yOffset);
      yOffset += 7;
      doc.text(`  Improvement: ${section.improvement.toFixed(1)} points`, margin, yOffset);
      yOffset += 10;
    });

    // Capture and add charts
    const addChartToPDF = async (ref, chartName) => {
      if (ref.current) {
        const canvas = await html2canvas(ref.current, { scale: 2 });
        const imgData = canvas.toDataURL('image/png');
        const imgProps = doc.getImageProperties(imgData);
        const imgWidth = pageWidth - 2 * margin;
        const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

        if (yOffset + imgHeight > pageHeight - margin) {
          doc.addPage();
          yOffset = margin;
        }

        doc.addImage(imgData, 'PNG', margin, yOffset, imgWidth, imgHeight);
        yOffset += imgHeight + 10;
      }
    };

    await addChartToPDF(barChartRef, 'Bar Chart');
    await addChartToPDF(lineChartRef, 'Line Chart');
    await addChartToPDF(radarChartRef, 'Radar Chart');

    // Save the PDF
    doc.save(`${selectedStudent.name.replace(/\s+/g, '_')}_${type.toUpperCase()}_Detailed_Report.pdf`);
  };

  // Render improvement indicator
  const renderImprovement = (current, previous) => {
    if (current === undefined || previous === undefined || isNaN(current) || isNaN(previous)) return <span>N/A</span>;

    const diff = current - previous;
    const percentage = previous > 0 ? (diff / previous) * 100 : 100;
    const isImprovement = diff >= 0;

    return (
      <div className="flex items-center gap-1">
        {isImprovement ? (
          <TrendingUp className="h-4 w-4 text-green-500" />
        ) : (
          <TrendingDown className="h-4 w-4 text-red-500" />
        )}
        <span className={`text-sm font-medium ${isImprovement ? 'text-green-600' : 'text-red-600'}`}>
          {Math.abs(diff).toFixed(1)} points ({isImprovement ? '+' : ''}{percentage.toFixed(1)}%)
        </span>
      </div>
    );
  };

  // Render charts for comparison
  const renderComparisonCharts = (data) => {
    if (!data || !data.sections) return <div className="text-center text-muted-foreground">No comparison data available</div>;

    const chartData = Object.entries(data.sections).map(([sectionKey, section]) => ({
      name: sectionKey.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      first: section.firstAttempt.score,
      latest: section.latestAttempt.score,
    }));

    return (
      <div className="space-y-6">
        {/* Grouped Bar Chart */}
        <div ref={barChartRef} className="h-64">
          <h4 className="text-md font-semibold mb-2">Grouped Bar Chart</h4>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} label={{ value: 'Score (%)', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value) => `${value.toFixed(1)}%`} />
              <Legend />
              <Bar dataKey="first" name={data.labels.a} fill={COLORS.first} />
              <Bar dataKey="latest" name={data.labels.b} fill={COLORS.latest} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Line Chart */}
        <div ref={lineChartRef} className="h-64">
          <h4 className="text-md font-semibold mb-2">Line Chart</h4>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} label={{ value: 'Score (%)', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value) => `${value.toFixed(1)}%`} />
              <Legend />
              <Line type="monotone" dataKey="first" name={data.labels.a} stroke={COLORS.first} />
              <Line type="monotone" dataKey="latest" name={data.labels.b} stroke={COLORS.latest} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Radar Chart */}
        <div ref={radarChartRef} className="h-64">
          <h4 className="text-md font-semibold mb-2">Radar Chart</h4>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={chartData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="name" />
              <PolarRadiusAxis angle={30} domain={[0, 100]} />
              <Tooltip formatter={(value) => `${value.toFixed(1)}%`} />
              <Legend />
              <Radar name={data.labels.a} dataKey="first" stroke={COLORS.first} fill={COLORS.first} fillOpacity={0.6} />
              <Radar name={data.labels.b} dataKey="latest" stroke={COLORS.latest} fill={COLORS.latest} fillOpacity={0.6} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  // Render drawer content
  const renderDrawerContent = (type) => {
    const data = comparisonData[type];
    const isLoading = loadingReport[type];
    const isDownloading = downloading[type];
    const typeLabel = type === 'pre' ? 'Pre-Assessment' : 'Post-Assessment';

    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Loading {typeLabel} data...</p>
        </div>
      );
    }

    if (data?.error) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="h-8 w-8 text-destructive mb-4" />
          <h3 className="text-lg font-medium mb-1">Unable to load {typeLabel} data</h3>
          <p className="text-sm text-muted-foreground">
            {data.error || 'An error occurred while loading the report.'}
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => loadComparisonData(selectedStudent._id, type)}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      );
    }

    if (!data) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <FileText className="h-8 w-8 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-1">No {typeLabel} Data</h3>
          <p className="text-sm text-muted-foreground mb-4">
            This student hasn't completed any {typeLabel.toLowerCase()}s yet.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-6 p-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{data.labels.a}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {data.firstAttempt.score.toFixed(1)}/100
              </div>
              <p className="text-xs text-muted-foreground">
                {data.firstAttempt.interpretation}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{data.labels.b}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {data.latestAttempt.score.toFixed(1)}/100
              </div>
              <p className="text-xs text-muted-foreground">
                {data.latestAttempt.interpretation}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Improvement</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {data.improvement.scoreDifference > 0 ? '+' : ''}{data.improvement.scoreDifference.toFixed(1)} points
              </div>
              {renderImprovement(data.latestAttempt.score, data.firstAttempt.score)}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
            </CardHeader>
            <CardContent>
              {data.improvement.status === 'improved' ? (
                <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Improved
                </Badge>
              ) : data.improvement.status === 'declined' ? (
                <Badge variant="destructive" className="bg-red-100 text-red-800 hover:bg-red-100">
                  <TrendingDown className="h-3 w-3 mr-1" />
                  Declined
                </Badge>
              ) : (
                <Badge variant="outline">No Change</Badge>
              )}
            </CardContent>
          </Card>
        </div>
        {renderComparisonCharts(data)}
        <div className="flex justify-end space-x-2">
          <Button
            onClick={() => handleDownloadPDF(activeTab)}
            disabled={downloading[activeTab]}
          >
            {downloading[activeTab] ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Downloading...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Download {activeTab.toUpperCase()} Report (PDF)
              </>
            )}
          </Button>
          <Button
            onClick={() => handleDownloadDetailedPDF(activeTab)}
            disabled={downloading[activeTab]}
          >
            <Download className="mr-2 h-4 w-4" />
            Download Detailed Report (PDF)
          </Button>
        </div>
      </div>
    );
  };

  return (
    <MainLayout>
      <ErrorBoundary>
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Student Assessment Reports</h1>
              <p className="text-muted-foreground">
                View and compare student assessment attempts
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Find Student</CardTitle>
              <CardDescription>
                Search for a student to view their assessment reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                  <p className="text-muted-foreground">Loading students...</p>
                </div>
              ) : (
                <>
                  <div className="flex flex-col md:flex-row gap-2 mb-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="search"
                        placeholder="Search by student name, ID, or email..."
                        className="w-full pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      />
                      {searching && (
                        <Loader2 className="absolute right-2.5 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />
                      )}
                    </div>
                    <Button onClick={handleSearch} disabled={searching}>
                      {searching ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Searching...
                        </>
                      ) : (
                        <>
                          <Search className="mr-2 h-4 w-4" />
                          Search
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Paginated Student List */}
                  {filteredStudents.length > 0 ? (
                    <>
                      <div className="space-y-2">
                        {paginatedStudents.map((student) => (
                          <div
                            key={student._id}
                            className="flex cursor-pointer items-center p-3 hover:bg-accent hover:text-accent-foreground rounded-md"
                            onClick={() => handleSelectStudent(student)}
                          >
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                              <User className="h-5 w-5 text-primary" />
                            </div>
                            <div className="ml-3 flex-1">
                              <p className="text-sm font-medium">{student.name}</p>
                              <p className="text-xs text-muted-foreground">{student.email}</p>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {student.batch?.name || 'No batch'}
                            </div>
                          </div>
                        ))}
                      </div>
                      {/* Pagination Controls */}
                      <div className="flex items-center justify-between mt-4">
                        <div className="text-sm text-muted-foreground">
                          Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
                          {Math.min(currentPage * ITEMS_PER_PAGE, filteredStudents.length)} of{' '}
                          {filteredStudents.length} students
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                          >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                          >
                            Next
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      No students found matching your search.
                    </div>
                  )}
                </>
              )}

              {selectedStudent && !isDrawerOpen && (
                <div className="mt-4 rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <User className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-lg font-medium">{selectedStudent.name}</h3>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <span>{selectedStudent.email}</span>
                          {selectedStudent.batch?.name && (
                            <>
                              <span className="mx-2">•</span>
                              <GraduationCap className="mr-1 h-3.5 w-3.5" />
                              <span>{selectedStudent.batch.name}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedStudent(null);
                      }}
                    >
                      Change Student
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
    
          {/* Custom Right-Side Drawer */}
          {isDrawerOpen && selectedStudent && (
            <Dialog>
            <div className="fixed top-0 right-0 h-full  bg-background shadow-lg p-6 overflow-y-auto transform transition-transform duration-300 ease-in-out z-50"
                 style={{ transform: isDrawerOpen ? 'translateX(0)' : 'translateX(100%)' }}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Assessment Comparison for {selectedStudent.name}</h2>
                <Button variant="ghost" size="sm" onClick={() => {
                  setIsDrawerOpen(false);
                  setSelectedStudent(null);
                }}>
                  <span>Close</span>
                </Button>
              </div>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="w-full rounded-none border-b bg-transparent p-0">
                  <TabsTrigger
                    value="pre"
                    className="relative h-10 rounded-none border-b-2 border-transparent px-4 data-[state=active]:border-primary data-[state=active]:shadow-none"
                    disabled={loadingReport.pre}
                  >
                    Pre-Assessment
                    {loadingReport.pre && (
                      <Loader2 className="ml-2 h-3 w-3 animate-spin" />
                    )}
                  </TabsTrigger>
                  <TabsTrigger
                    value="post"
                    className="relative h-10 rounded-none border-b-2 border-transparent px-4 data-[state=active]:border-primary data-[state=active]:shadow-none"
                    disabled={loadingReport.post}
                  >
                    Post-Assessment
                    {loadingReport.post && (
                      <Loader2 className="ml-2 h-3 w-3 animate-spin" />
                    )}
                  </TabsTrigger>
                </TabsList>
                <div className="p-4">
                  <TabsContent value="pre">
                    {renderDrawerContent('pre')}
                  </TabsContent>
                  <TabsContent value="post">
                    {renderDrawerContent('post')}
                  </TabsContent>
                </div>
              </Tabs>
            </div>
            </Dialog>
          )}
        </div>
        
      </ErrorBoundary>
    </MainLayout>
  );
}