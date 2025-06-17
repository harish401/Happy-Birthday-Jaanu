import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import studentService from '@/lib/studentService';
import examService from '@/lib/examService';
import departmentService from '@/lib/departmentService';
import { Loader2, ArrowLeft, CheckCircle, XCircle, Clock, CreditCard, Calendar, AlertCircle, DollarSign, Plus,FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const StudentsSummary = () => {
  const { studentId } = useParams(); // Get studentId from URL
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
  const [examResults, setExamResults] = useState([]);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isLoadingExamResults, setIsLoadingExamResults] = useState(false);
  const [isAssignExamDialogOpen, setIsAssignExamDialogOpen] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    questionPaper: '',
    startTime: '',
    endTime: '',
  });
  const [questionPapers, setQuestionPapers] = useState([]);
  const [isLoadingQuestionPapers, setIsLoadingQuestionPapers] = useState(false);

  // Helper function to determine if student is fully paid
  const isStudentFullyPaid = (student) => {
    if (!student?.paymentDetails) return false;
    return student.paymentDetails.remainingBalance === 0 && student.paymentDetails.totalDue > 0;
  };

  // Helper function to calculate next payment date
  const calculateNextPaymentDate = (student) => {
    if (!student) return null;
    
    // If already fully paid, no next payment needed
    if (isStudentFullyPaid(student)) return null;
    
    // If no remaining balance, no payment needed
    if (!student.paymentDetails?.remainingBalance || student.paymentDetails.remainingBalance <= 0) {
      return null;
    }
    
    // If nextPaymentDate already exists, use it
    if (student.nextPaymentDate) {
      return new Date(student.nextPaymentDate);
    }
    
    // Calculate based on enrollment date + 30 days for first payment
    const enrollmentDate = new Date(student.createdAt);
    const nextPayment = new Date(enrollmentDate);
    nextPayment.setDate(nextPayment.getDate() + 30);
    
    return nextPayment;
  };

  // Helper function to get payment status with enhanced logic
  const getPaymentStatus = (student) => {
    if (!student?.paymentDetails) {
      return { status: 'unknown', color: 'gray', text: 'Unknown' };
    }

    const { totalDue, remainingBalance, totalPaid } = student.paymentDetails;
    
    // If no fee is set
    if (totalDue === 0) {
      return { status: 'no-fee', color: 'blue', text: 'No Fee Required' };
    }
    
    // If fully paid
    if (remainingBalance === 0) {
      return { status: 'paid', color: 'green', text: 'Fully Paid' };
    }
    
    // If partially paid
    if (totalPaid > 0 && remainingBalance > 0) {
      return { status: 'partial', color: 'yellow', text: 'Partially Paid' };
    }
    
    // If no payment made
    if (totalPaid === 0) {
      const nextPayment = calculateNextPaymentDate(student);
      if (nextPayment && nextPayment < new Date()) {
        return { status: 'overdue', color: 'red', text: 'Payment Overdue' };
      }
      return { status: 'pending', color: 'orange', text: 'Payment Pending' };
    }
    
    return { status: 'pending', color: 'orange', text: 'Payment Pending' };
  };

  // Helper function to get payment status badge
  const getPaymentStatusBadge = (student) => {
    const paymentStatus = getPaymentStatus(student);
    
    const badgeClasses = {
      'paid': 'bg-green-100 text-green-800 border-green-200',
      'partial': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'pending': 'bg-orange-100 text-orange-800 border-orange-200',
      'overdue': 'bg-red-100 text-red-800 border-red-200',
      'no-fee': 'bg-blue-100 text-blue-800 border-blue-200',
      'unknown': 'bg-gray-100 text-gray-800 border-gray-200'
    };

    const icons = {
      'paid': <CheckCircle className="h-3 w-3 mr-1" />,
      'partial': <Clock className="h-3 w-3 mr-1" />,
      'pending': <Clock className="h-3 w-3 mr-1" />,
      'overdue': <AlertCircle className="h-3 w-3 mr-1" />,
      'no-fee': <CreditCard className="h-3 w-3 mr-1" />,
      'unknown': <XCircle className="h-3 w-3 mr-1" />
    };

    return (
      <Badge className={`${badgeClasses[paymentStatus.status]} flex items-center`}>
        {icons[paymentStatus.status]}
        {paymentStatus.text}
      </Badge>
    );
  };

  // Helper function to format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  // Fetch question papers
  const fetchQuestionPapers = async () => {
    setIsLoadingQuestionPapers(true);
    try {
      const deptResponse = await departmentService.getAll();
      const allPapers = [];
      for (const dept of deptResponse) {
        const papers = await examService.getQuestionPapersByDepartment(dept._id);
        allPapers.push(...papers);
      }
      setQuestionPapers(allPapers);
    } catch (error) {
      console.error('Failed to fetch question papers:', error);
      toast({
        title: 'Error',
        description: 'Failed to load question papers',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingQuestionPapers(false);
    }
  };

  useEffect(() => {
    const fetchStudentData = async () => {
      setIsLoadingDetail(true);
      try {
        // Fetch student details by userId
        const studentData = await studentService.getStudentByUserId(studentId);
        setSelectedStudentDetail(studentData);
        // Fetch exam results
        await fetchExamResults(studentData);
        // Fetch question papers for assign exam dialog
        await fetchQuestionPapers();
      } catch (error) {
        console.error('Failed to fetch student details:', error);
        toast({
          title: 'Error',
          description: 'Failed to load student details',
          variant: 'destructive',
        });
      } finally {
        setIsLoadingDetail(false);
      }
    };
    fetchStudentData();
  }, [studentId, toast]);

  const fetchExamResults = async (studentData) => {
    setIsLoadingExamResults(true);
    try {
      const examResults = [];
      // Check if studentData.exams exists and is an array
      if (studentData.exams && Array.isArray(studentData.exams) && studentData.exams.length > 0) {
        // Fetch exam schedules for the student
        const scheduleDataArray = await examService.getExamSchedulesForStudent(studentData._id);
        // Ensure scheduleDataArray is an array
        if (Array.isArray(scheduleDataArray)) {
          for (const scheduleData of scheduleDataArray) {
            try {
              if (scheduleData.attemptId) {
                // Fetch detailed exam results for the attemptId
                const resultData = await examService.getExamResults(scheduleData.attemptId);
                examResults.push({
                  schedule: scheduleData,
                  result: resultData,
                });
              } else {
                // Exam scheduled but not attempted
                examResults.push({
                  schedule: scheduleData,
                  result: null,
                });
              }
            } catch (examError) {
              console.error(`Failed to fetch exam details for schedule ${scheduleData._id}:`, examError);
            }
          }
        } else {
          console.error('Schedule data is not an array:', scheduleDataArray);
        }
      }
      setExamResults(examResults);
    } catch (error) {
      console.error('Failed to fetch exam results:', error);
      toast({
        title: 'Error',
        description: 'Failed to load exam results',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingExamResults(false);
    }
  };

  const handleAssignExam = async () => {
    if (!newSchedule.questionPaper || !newSchedule.startTime || !newSchedule.endTime) {
      toast({
        title: 'Error',
        description: 'Please fill all required fields',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await examService.scheduleExam({
        questionPaper: newSchedule.questionPaper,
        startTime: new Date(newSchedule.startTime).toISOString(),
        endTime: new Date(newSchedule.endTime).toISOString(),
        schedulingType: 'specific',
        specificStudents: [selectedStudentDetail._id],
        batches: [],
      });
      // Refresh exam results to show the new schedule
      await fetchExamResults(selectedStudentDetail);
      setIsAssignExamDialogOpen(false);
      setNewSchedule({ questionPaper: '', startTime: '', endTime: '' });
      toast({
        title: 'Success',
        description: 'Exam assigned successfully',
      });
    } catch (error) {
      console.error('Failed to assign exam:', error);
      toast({
        title: 'Error',
        description: `Failed to assign exam: ${error.message}`,
        variant: 'destructive',
      });
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <Badge variant="success" className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Completed</Badge>;
      case 'in-progress':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800"><Clock className="h-3 w-3 mr-1" />In Progress</Badge>;
      case 'scheduled':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800"><Clock className="h-3 w-3 mr-1" />Scheduled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getAnswerStatusIcon = (isCorrect, selectedAnswer) => {
    if (selectedAnswer === 'Not answered') {
      return <XCircle className="h-4 w-4 text-gray-400" />;
    }
    return isCorrect ? 
      <CheckCircle className="h-4 w-4 text-green-600" /> : 
      <XCircle className="h-4 w-4 text-red-600" />;
  };

  return (
    <MainLayout requiredRole="admin">
      <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header with Back Button */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate('/students')}
              className="text-primary hover:text-primary-700"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to Students
            </Button>
            <h1 className="text-3xl font-heading font-bold">
              {selectedStudentDetail ? `${selectedStudentDetail.name}'s Summary` : 'Student Summary'}
            </h1>
          </div>
        </div>

        {/* Main Content */}
        {isLoadingDetail ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : selectedStudentDetail ? (
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 gap-2 bg-muted p-1 rounded-lg">
              <TabsTrigger value="profile" className="text-sm">Profile</TabsTrigger>
              <TabsTrigger value="payments" className="text-sm">Payments</TabsTrigger>
              <TabsTrigger value="exams" className="text-sm">Exam History</TabsTrigger>
              <TabsTrigger value="classrooms" className="text-sm">Classrooms</TabsTrigger>
              <TabsTrigger value="activity" className="text-sm">Activity</TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Basic Information</CardTitle>
                  <CardDescription>Student's personal and academic details</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Name</Label>
                      <p className="text-base font-medium">{selectedStudentDetail.name}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Email</Label>
                      <p className="text-base">{selectedStudentDetail.email}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Phone</Label>
                      <p className="text-base">{selectedStudentDetail.phone || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">WhatsApp</Label>
                      <p className="text-base">{selectedStudentDetail.whatsappNumber || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Qualification</Label>
                      <p className="text-base">{selectedStudentDetail.qualification || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Address</Label>
                      <p className="text-base">{selectedStudentDetail.address || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Department</Label>
                      <p className="text-base">{selectedStudentDetail.department?.name || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Batch</Label>
                      <p className="text-base">{selectedStudentDetail.batch?.year || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Student ID</Label>
                      <p className="text-base font-mono">{selectedStudentDetail.userId}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Payment Status</Label>
                      <div className="mt-1">
                        {getPaymentStatusBadge(selectedStudentDetail)}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Terms Accepted</Label>
                      <p className="text-base">
                        {selectedStudentDetail.termsAndConditions ? (
                          <Badge className="bg-green-100 text-green-800">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Yes
                          </Badge>
                        ) : (
                          <Badge className="bg-red-100 text-red-800">
                            <XCircle className="h-3 w-3 mr-1" />
                            No
                          </Badge>
                        )}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Joined Date</Label>
                      <p className="text-base">
                        {new Date(selectedStudentDetail.createdAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Enhanced Payments Tab */}
            <TabsContent value="payments" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Payment Details
                  </CardTitle>
                  <CardDescription>Complete payment information and history</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Payment Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <Card className="p-4 border-l-4 border-l-blue-500">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground">Total Fee</p>
                            <p className="text-2xl font-bold text-blue-600">
                              {formatCurrency(selectedStudentDetail.paymentDetails?.totalFee || selectedStudentDetail.fee)}
                            </p>
                          </div>
                          <DollarSign className="h-8 w-8 text-blue-500" />
                        </div>
                      </Card>

                      <Card className="p-4 border-l-4 border-l-green-500">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground">Total Discount</p>
                            <p className="text-2xl font-bold text-green-600">
                              {formatCurrency(selectedStudentDetail.paymentDetails?.totalDiscount || selectedStudentDetail.discount)}
                            </p>
                          </div>
                          <div className="bg-green-100 p-2 rounded-full">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          </div>
                        </div>
                      </Card>

                      <Card className="p-4 border-l-4 border-l-purple-500">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground">Amount Paid</p>
                            <p className="text-2xl font-bold text-purple-600">
                              {formatCurrency(selectedStudentDetail.paymentDetails?.totalPaid || 0)}
                            </p>
                          </div>
                          <CreditCard className="h-8 w-8 text-purple-500" />
                        </div>
                      </Card>

                      <Card className="p-4 border-l-4 border-l-orange-500">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground">Remaining Balance</p>
                            <p className="text-2xl font-bold text-orange-600">
                              {formatCurrency(selectedStudentDetail.paymentDetails?.remainingBalance || 
                                ((selectedStudentDetail.fee || 0) - (selectedStudentDetail.discount || 0)))}
                            </p>
                          </div>
                          <AlertCircle className="h-8 w-8 text-orange-500" />
                        </div>
                      </Card>
                    </div>

                    {/* Payment Status and Next Payment */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card className="p-6">
                        <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                          <CheckCircle className="h-5 w-5" />
                          Payment Status
                        </h4>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Current Status:</span>
                            {getPaymentStatusBadge(selectedStudentDetail)}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Is Fully Paid:</span>
                            <Badge className={isStudentFullyPaid(selectedStudentDetail) ? 
                              "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                              {isStudentFullyPaid(selectedStudentDetail) ? 'Yes' : 'No'}
                            </Badge>
                          </div>
                          {selectedStudentDetail.paymentDetails?.totalDue > 0 && (
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-muted-foreground">Payment Progress:</span>
                              <div className="flex-1 mx-3">
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div 
                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                                    style={{ 
                                      width: `${Math.min(100, (selectedStudentDetail.paymentDetails?.totalPaid || 0) / selectedStudentDetail.paymentDetails?.totalDue * 100)}%` 
                                    }}
                                  ></div>
                                </div>
                              </div>
                              <span className="text-sm font-medium">
                                {Math.round((selectedStudentDetail.paymentDetails?.totalPaid || 0) / selectedStudentDetail.paymentDetails?.totalDue * 100)}%
                              </span>
                            </div>
                          )}
                        </div>
                      </Card>

                      <Card className="p-6">
                        <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                          <Calendar className="h-5 w-5" />
                          Payment Schedule
                        </h4>
                        <div className="space-y-3">
                          {calculateNextPaymentDate(selectedStudentDetail) ? (
                            <>
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Next Payment Due:</span>
                                <span className="text-sm font-medium">
                                  {calculateNextPaymentDate(selectedStudentDetail).toLocaleDateString('en-IN', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Days Remaining:</span>
                                <Badge className={
                                  Math.ceil((calculateNextPaymentDate(selectedStudentDetail) - new Date()) / (1000 * 60 * 60 * 24)) < 0
                                    ? "bg-red-100 text-red-800"
                                    : Math.ceil((calculateNextPaymentDate(selectedStudentDetail) - new Date()) / (1000 * 60 * 60 * 24)) <= 7
                                    ? "bg-yellow-100 text-yellow-800"
                                    : "bg-green-100 text-green-800"
                                }>
                                  {Math.ceil((calculateNextPaymentDate(selectedStudentDetail) - new Date()) / (1000 * 60 * 60 * 24))} days
                                </Badge>
                              </div>
                            </>
                          ) : (
                            <div className="text-center text-muted-foreground">
                              <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                              <p className="text-sm">
                                {isStudentFullyPaid(selectedStudentDetail) 
                                  ? "All payments completed" 
                                  : "No payment required"}
                              </p>
                            </div>
                          )}
                        </div>
                      </Card>
                    </div>

                    {/* Payment History */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Payment History</CardTitle>
                        <CardDescription>Transaction records and payment timeline</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {selectedStudentDetail.paymentDetails?.payments && selectedStudentDetail.paymentDetails.payments.length > 0 ? (
                          <div className="space-y-4">
                            {selectedStudentDetail.paymentDetails.payments.map((payment, index) => (
                              <Card key={index} className="p-4 border-l-4 border-l-blue-500">
                                <div className="flex items-center justify-between">
                                  <div className="space-y-1">
                                    <p className="font-medium">
                                      Payment #{payment.transactionId || index + 1}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                      {new Date(payment.date).toLocaleDateString('en-IN', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                      })}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-lg font-bold text-green-600">
                                      {formatCurrency(payment.amount)}
                                    </p>
                                    <Badge className="bg-green-100 text-green-800">
                                      {payment.method || 'Paid'}
                                    </Badge>
                                  </div>
                                </div>
                              </Card>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-muted-foreground">
                            <CreditCard className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                            <p className="text-lg font-medium mb-2">No Payment History</p>
                            <p className="text-sm">No payments have been recorded for this student yet</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Exam History Tab */}
            <TabsContent value="exams" className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-xl">Complete Exam History</CardTitle>
                      <CardDescription>Detailed exam attempts with question analysis</CardDescription>
                    </div>
                    <Button
                      onClick={() => setIsAssignExamDialogOpen(true)}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Assign Exam
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoadingExamResults ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-12 w-12 animate-spin text-primary" />
                    </div>
                  ) : examResults.length > 0 ? (
                    <div className="space-y-6">
                      {examResults.map((examData, index) => (
                        <Card key={index} className="border-l-4 border-l-blue-500">
                          <CardHeader>
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                              <div>
                                <CardTitle className="text-lg">
                                  {examData.schedule.questionPaper?.title || `Exam ${index + 1}`}
                                </CardTitle>
                                <CardDescription>
                                  Duration: {examData.schedule.questionPaper?.duration || 0} minutes
                                </CardDescription>
                              </div>
                              <div className="text-right">
                                {getStatusBadge(examData.schedule.status)}
                                <p className="text-sm text-muted-foreground mt-1">
                                  {new Date(examData.schedule.startTime).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            {examData.result ? (
                              <div className="space-y-6">
                                {/* Exam Summary */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
                                  <div className="text-center">
                                    <div className="text-2xl font-bold text-blue-600">
                                      {examData.result.score}
                                    </div>
                                    <p className="text-sm text-muted-foreground">Score</p>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-2xl font-bold">
                                      {examData.result.totalScore}
                                    </div>
                                    <p className="text-sm text-muted-foreground">Total</p>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-2xl font-bold text-green-600">
                                      {examData.result.percentage}%
                                    </div>
                                    <p className="text-sm text-muted-foreground">Percentage</p>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-2xl font-bold text-purple-600">
                                      {Math.floor((new Date(examData.result.endTime) - new Date(examData.result.startTime)) / 60000)}
                                    </div>
                                    <p className="text-sm text-muted-foreground">Minutes</p>
                                  </div>
                                </div>
                                {/* Question-wise Analysis */}
                                <div className="space-y-4">
                                  <h4 className="font-semibold text-lg">Question-wise Analysis</h4>
                                  <div className="space-y-3">
                                    {examData.result.answers.map((answer, qIndex) => (
                                      <Card key={qIndex} className="p-4">
                                        <div className="space-y-3">
                                          <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                              <div className="flex items-center gap-2 mb-2">
                                                <span className="text-sm font-medium text-muted-foreground">
                                                  Q{qIndex + 1}:
                                                </span>
                                                {getAnswerStatusIcon(answer.isCorrect, answer.selectedAnswer)}
                                              </div>
                                              <p className="text-sm font-medium mb-2">
                                                {answer.text}
                                              </p>
                                            </div>
                                          </div>
                                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                            <div>
                                              <Label className="text-xs font-medium text-muted-foreground">
                                                Student Answer:
                                              </Label>
                                              <p className={`font-medium ${
                                                answer.selectedAnswer === 'Not answered' 
                                                  ? 'text-gray-500' 
                                                  : answer.isCorrect 
                                                    ? 'text-green-600' 
                                                    : 'text-red-600'
                                              }`}>
                                                {answer.selectedAnswer}
                                              </p>
                                            </div>
                                            {answer.correctAnswer && (
                                              <div>
                                                <Label className="text-xs font-medium text-muted-foreground">
                                                  Correct Answer:
                                                </Label>
                                                <p className="font-medium text-green-600">
                                                  {answer.correctAnswer}
                                                </p>
                                              </div>
                                            )}
                                          </div>
                                          <div className="flex justify-end">
                                            {answer.selectedAnswer === 'Not answered' ? (
                                              <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                                                Not Answered
                                              </Badge>
                                            ) : answer.isCorrect ? (
                                              <Badge variant="success" className="bg-green-100 text-green-800">
                                                Correct
                                              </Badge>
                                            ) : (
                                              <Badge variant="destructive" className="bg-red-100 text-red-800">
                                                Incorrect
                                              </Badge>
                                            )}
                                          </div>
                                        </div>
                                      </Card>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="text-center py-8 text-muted-foreground">
                                <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                                <p className="text-lg font-medium">Exam Scheduled</p>
                                <p className="text-sm">Student hasn't attempted this exam yet</p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <p className="text-lg font-medium mb-2">No Exam History</p>
                      <p className="text-sm">This student hasn't been assigned any exams yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Classrooms Tab */}
            <TabsContent value="classrooms" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Assigned Classrooms</CardTitle>
                  <CardDescription>Videos and learning materials accessible to this student</CardDescription>
                </CardHeader>
                <CardContent>
                  {selectedStudentDetail.classrooms && selectedStudentDetail.classrooms.length > 0 ? (
                    <div className="space-y-4">
                      {selectedStudentDetail.classrooms.map((classroom, index) => (
                        <Card key={index} className="border-l-4 border-l-green-500">
                          <CardHeader>
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                              <div>
                                <CardTitle className="text-lg">{classroom.name}</CardTitle>
                                <CardDescription>
                                  {classroom.department?.name || 'General'} - {classroom.batch?.year}
                                </CardDescription>
                              </div>
                              <Badge variant="outline">
                                {classroom.videos?.length || 0} Videos
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent>
                            {classroom.videos && classroom.videos.length > 0 ? (
                              <div className="space-y-2">
                                <h5 className="font-medium text-sm">Available Videos:</h5>
                                <div className="space-y-2">
                                  {classroom.videos.map((video, vIndex) => (
                                    <div key={vIndex} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                      <div>
                                        <p className="text-sm font-medium">{video.title}</p>
                                        <p className="text-xs text-muted-foreground">
                                          Uploaded: {new Date(video.uploadedAt).toLocaleDateString()}
                                        </p>
                                      </div>
                                      <Badge variant={video.status === 'active' ? 'success' : 'secondary'}>
                                        {video.status}
                                      </Badge>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : (
                              <p className="text-sm text-muted-foreground">No videos available</p>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <p className="text-lg font-medium mb-2">No Classrooms Assigned</p>
                      <p className="text-sm">This student hasn't been assigned to any classrooms yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Activity Tab */}
            <TabsContent value="activity" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Student Activity</CardTitle>
                  <CardDescription>Recent activities and engagement history</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Enquiries Section */}
                    {selectedStudentDetail.enquiries && selectedStudentDetail.enquiries.length > 0 && (
                      <div>
                        <h5 className="font-medium text-base mb-2">Enquiries</h5>
                        <Badge variant="outline">
                          {selectedStudentDetail.enquiries.length} Total Enquiries
                        </Badge>
                      </div>
                    )}

                    {/* Account Information */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Account Created</Label>
                        <p className="text-base">
                          {new Date(selectedStudentDetail.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Last Updated</Label>
                        <p className="text-base">
                          {new Date(selectedStudentDetail.updatedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Terms Accepted</Label>
                        <p className="text-base">
                          {selectedStudentDetail.termsAndConditions ? (
                            <Badge variant="success">Yes</Badge>
                          ) : (
                            <Badge variant="destructive">No</Badge>
                          )}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Total Exams</Label>
                        <p className="text-base">
                          <Badge variant="outline">
                            {selectedStudentDetail.exams?.length || 0} Exams
                          </Badge>
                        </p>
                      </div>
                    </div>

                    {/* Exam Activity Summary */}
                    {examResults.length > 0 && (
                      <div className="mt-6">
                        <h5 className="font-medium text-base mb-3">Exam Performance Summary</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <Card className="p-4">
                            <div className="text-center">
                              <div className="text-xl font-bold text-blue-600">
                                {examResults.filter(e => e.result).length}
                              </div>
                              <p className="text-sm text-muted-foreground">Completed</p>
                            </div>
                          </Card>
                          <Card className="p-4">
                            <div className="text-center">
                              <div className="text-xl font-bold text-yellow-600">
                                {examResults.filter(e => !e.result).length}
                              </div>
                              <p className="text-sm text-muted-foreground">Pending</p>
                            </div>
                          </Card>
                          <Card className="p-4">
                            <div className="text-center">
                              <div className="text-xl font-bold text-green-600">
                                {examResults.filter(e => e.result).length > 0 
                                  ? Math.round(
                                      examResults
                                        .filter(e => e.result)
                                        .reduce((acc, e) => acc + parseFloat(e.result.percentage), 0) / 
                                      examResults.filter(e => e.result).length
                                    ) 
                                  : 0}%
                              </div>
                              <p className="text-sm text-muted-foreground">Avg Score</p>
                            </div>
                          </Card>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        ) : (
          <div className="text-center py-12">
            <p className="text-lg font-medium text-muted-foreground">Failed to load student details</p>
          </div>
        )}

        {/* Assign Exam Dialog */}
        <Dialog open={isAssignExamDialogOpen} onOpenChange={setIsAssignExamDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-blue-600" />
                Assign Exam to {selectedStudentDetail?.name}
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div>
                <Label htmlFor="questionPaper" className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-600" />
                  Question Paper
                </Label>
                <Select
                  value={newSchedule.questionPaper}
                  onValueChange={(value) => setNewSchedule({ ...newSchedule, questionPaper: value })}
                >
                  <SelectTrigger id="questionPaper">
                    <SelectValue placeholder="Select Question Paper" />
                  </SelectTrigger>
                  <SelectContent>
                    {isLoadingQuestionPapers ? (
                      <SelectItem value="loading">Loading...</SelectItem>
                    ) : questionPapers.length === 0 ? (
                      <SelectItem value="no-papers">No question papers available</SelectItem>
                    ) : (
                      questionPapers.map((paper) => (
                        <SelectItem key={paper._id} value={paper._id}>
                          {paper.title}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="startTime" className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-green-600" />
                  Start Time
                </Label>
                <Input
                  id="startTime"
                  type="datetime-local"
                  value={newSchedule.startTime}
                  onChange={(e) => setNewSchedule({ ...newSchedule, startTime: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="endTime" className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-red-600" />
                  End Time
                </Label>
                <Input
                  id="endTime"
                  type="datetime-local"
                  value={newSchedule.endTime}
                  onChange={(e) => setNewSchedule({ ...newSchedule, endTime: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAssignExamDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAssignExam} disabled={isLoadingQuestionPapers}>
                Assign Exam
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
};

export default StudentsSummary;