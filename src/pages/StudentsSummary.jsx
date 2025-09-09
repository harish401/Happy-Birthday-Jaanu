import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import studentService from '@/lib/studentService';
import examService from '@/lib/examService';
import departmentService from '@/lib/departmentService';
import classroomService from '@/lib/classroomService';
import { Loader2, ArrowLeft, CheckCircle, XCircle, Clock, CreditCard, Calendar, AlertCircle, DollarSign, Plus, FileText, Film, Search, Trash2 } from 'lucide-react';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const StudentsSummary = () => {
  const { studentId } = useParams();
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
  // State for video assignment
  const [isAssignVideoDialogOpen, setIsAssignVideoDialogOpen] = useState(false);
  const [vimeoVideos, setVimeoVideos] = useState([]);
  const [classrooms, setClassrooms] = useState([]); // NEW: State for classrooms
  const [selectedAssignment, setSelectedAssignment] = useState({
    classroomId: '',
    videoId: '',
  });
  const [isLoadingVideos, setIsLoadingVideos] = useState(false);
  const [isLoadingClassrooms, setIsLoadingClassrooms] = useState(false); // NEW: Loading state for classrooms
  const [videoSearch, setVideoSearch] = useState('');
  const [videoPage, setVideoPage] = useState(1);
  const [selectedDateRange, setSelectedDateRange] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });
  const [isLoadingMoreVideos, setIsLoadingMoreVideos] = useState(false);
  const [hasMoreVideos, setHasMoreVideos] = useState(true);
  const VIDEOS_PER_PAGE = 10;
  
  // State for exam deletion
  const [isDeleteExamDialogOpen, setIsDeleteExamDialogOpen] = useState(false);
  const [examToDelete, setExamToDelete] = useState(null);
  const [isDeletingExam, setIsDeletingExam] = useState(false);
  
  // Filter videos based on search and pagination
  const filteredVideos = useMemo(() => {
    if (!vimeoVideos) return [];
    
    let filtered = vimeoVideos.filter(video => 
      video.title.toLowerCase().includes(videoSearch.toLowerCase())
    );
    
    // Sort by creation date (newest first)
    filtered.sort((a, b) => new Date(b.createdTime) - new Date(a.createdTime));
    
    return filtered;
  }, [vimeoVideos, videoSearch]);
  
  const paginatedVideos = useMemo(() => {
    const startIndex = 0;
    const endIndex = videoPage * VIDEOS_PER_PAGE;
    return filteredVideos.slice(startIndex, endIndex);
  }, [filteredVideos, videoPage]);
  
  const loadMoreVideos = () => {
    if (paginatedVideos.length < filteredVideos.length) {
      setVideoPage(prev => prev + 1);
    }
  };
  // Helper functions
  const isStudentFullyPaid = (student) => {
    if (!student?.paymentDetails) return false;
    return student.paymentDetails.remainingBalance === 0 && student.paymentDetails.totalDue > 0;
  };

  const calculateNextPaymentDate = (student) => {
    if (!student) return null;
    if (isStudentFullyPaid(student)) return null;
    if (!student.paymentDetails?.remainingBalance || student.paymentDetails.remainingBalance <= 0) {
      return null;
    }
    if (student.nextPaymentDate) {
      return new Date(student.nextPaymentDate);
    }
    const enrollmentDate = new Date(student.createdAt);
    const nextPayment = new Date(enrollmentDate);
    nextPayment.setDate(nextPayment.getDate() + 30);
    return nextPayment;
  };

  const getPaymentStatus = (student) => {
    if (!student?.paymentDetails) {
      return { status: 'unknown', color: 'gray', text: 'Unknown' };
    }
    const { totalDue, remainingBalance, totalPaid } = student.paymentDetails;
    if (totalDue === 0) {
      return { status: 'no-fee', color: 'blue', text: 'No Fee Required' };
    }
    if (remainingBalance === 0) {
      return { status: 'paid', color: 'green', text: 'Fully Paid' };
    }
    if (totalPaid > 0 && remainingBalance > 0) {
      return { status: 'partial', color: 'yellow', text: 'Partially Paid' };
    }
    if (totalPaid === 0) {
      const nextPayment = calculateNextPaymentDate(student);
      if (nextPayment && nextPayment < new Date()) {
        return { status: 'overdue', color: 'red', text: 'Payment Overdue' };
      }
      return { status: 'pending', color: 'orange', text: 'Payment Pending' };
    }
    return { status: 'pending', color: 'orange', text: 'Payment Pending' };
  };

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
 
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  // Fetch Vimeo videos
  const fetchVimeoVideos = async () => {
    try {
      setIsLoadingMoreVideos(true);
      const response = await classroomService.getVimeoVideos(videoPage, 50);
      if (videoPage === 1) {
        setVimeoVideos(response.videos || response);
      } else {
        setVimeoVideos((prev) => [...prev, ...(response.videos || response)]);
      }
      setHasMoreVideos(response.pagination?.hasMore || response.length === 50);
    } catch (error) {
      console.error('Failed to fetch Vimeo videos:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to load Vimeo videos',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingMoreVideos(false);
    }
  };

  // NEW: Fetch all classrooms
  const fetchClassrooms = async () => {
    setIsLoadingClassrooms(true);
    try {
      const response = await classroomService.getAllClassrooms();
      console.log('Classrooms response:', response);
      
      let classroomList = [];
      if (Array.isArray(response)) {
        classroomList = response;
      } else if (response && Array.isArray(response.data)) {
        classroomList = response.data;
      } else if (response && Array.isArray(response.classrooms)) {
        classroomList = response.classrooms;
      } else {
        console.warn('Unexpected classrooms response format:', response);
        toast({
          title: 'Warning',
          description: 'No classrooms found in response',
          variant: 'default',
        });
      }

      setClassrooms(classroomList);
    } catch (error) {
      console.error('Failed to fetch classrooms:', error);
      toast({
        title: 'Error',
        description: 'Failed to load classrooms',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingClassrooms(false);
    }
  };

  // Fetch student data and initialize
  useEffect(() => {
    const fetchStudentData = async () => {
      setIsLoadingDetail(true);
      try {
        const studentData = await studentService.getStudentByUserId(studentId);
        setSelectedStudentDetail(studentData);
        await fetchExamResults(studentData);
        await fetchQuestionPapers();
        await fetchVimeoVideos();
        await fetchClassrooms(); // NEW: Fetch classrooms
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
  }, [studentId,  videoPage, toast]);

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

  // Fetch exam results
  const fetchExamResults = async (studentData) => {
    setIsLoadingExamResults(true);
    try {
      const examResults = [];
      console.log('Fetching exam schedules for student:', studentData._id);
      
      // Always try to fetch exam schedules for the student, regardless of studentData.exams
      const scheduleDataArray = await examService.getExamSchedulesForStudent(studentData._id);
      console.log('Exam schedules response:', scheduleDataArray);
      
      if (Array.isArray(scheduleDataArray) && scheduleDataArray.length > 0) {
        console.log(`Found ${scheduleDataArray.length} exam schedules`);
        for (const scheduleData of scheduleDataArray) {
          try {
            if (scheduleData.attemptId) {
              console.log('Fetching results for attempt:', scheduleData.attemptId);
              try {
                const resultData = await examService.getExamResults(scheduleData.attemptId);
                console.log('Result data received:', resultData);
                examResults.push({
                  schedule: scheduleData,
                  result: resultData,
                });
              } catch (resultError) {
                console.error('Failed to fetch result data:', resultError);
                examResults.push({
                  schedule: scheduleData,
                  result: null,
                });
              }
            } else {
              console.log('No attempt ID for schedule:', scheduleData._id);
              examResults.push({
                schedule: scheduleData,
                result: null,
              });
            }
            console.log('Added exam to results, current length:', examResults.length);
          } catch (examError) {
            console.error(`Failed to fetch exam details for schedule ${scheduleData._id}:`, examError);
            // Still add the schedule even if result fetch fails
            examResults.push({
              schedule: scheduleData,
              result: null,
            });
            console.log('Added exam to results after error, current length:', examResults.length);
          }
        }
      } else {
        console.log('No exam schedules found for student:', studentData._id);
      }
      
      console.log('Final exam results:', examResults);
      console.log('Final exam results length:', examResults.length);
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

  // Updated handleAssignVideo
  const handleAssignVideo = async () => {
    console.log('Selected assignment:', selectedAssignment);
    if (!selectedAssignment.classroomId || !selectedAssignment.videoId) {
      toast({
        title: 'Error',
        description: 'Please select a classroom and a video',
        variant: 'destructive',
      });
      return;
    }
  
    // Validate date range
    const startDate = new Date(selectedDateRange.startDate);
    const endDate = new Date(selectedDateRange.endDate);
    
    if (startDate >= endDate) {
      toast({
        title: 'Error',
        description: 'End date must be after start date',
        variant: 'destructive',
      });
      return;
    }
  
    try {
      // First, check if video exists in classroom
      const classroom = await classroomService.getClassroomById(selectedAssignment.classroomId);
      const videoExists = classroom.videos?.some(video => video.videoId === selectedAssignment.videoId);
  
      if (!videoExists) {
        // Add video to classroom if it doesn't exist
        await classroomService.addVideoToClassroom(selectedAssignment.classroomId, {
          videoId: selectedAssignment.videoId,
          title: paginatedVideos.find(video => video.videoId === selectedAssignment.videoId)?.title || '',
          schedulingType: 'specific',
          specificStudents: [selectedStudentDetail._id],
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        });
      } else {
        // Update existing video schedule
        await classroomService.updateVideoSchedule(
          selectedAssignment.classroomId,
          selectedAssignment.videoId,
          {
            title: paginatedVideos.find(video => video.videoId === selectedAssignment.videoId)?.title || '',
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
            schedulingType: 'specific',
            specificStudents: [selectedStudentDetail._id],
            batches: [],
            departments: [],
          }
        );
      }
  
      const updatedStudentData = await studentService.getStudentByUserId(studentId);
      setSelectedStudentDetail(updatedStudentData);
      await fetchVimeoVideos();
      setIsAssignVideoDialogOpen(false);
      setSelectedAssignment({ classroomId: '', videoId: '' });
      setVideoSearch('');
      setVideoPage(1);
      
      toast({
        title: 'Success',
        description: 'Video assigned successfully',
      });
    } catch (error) {
      console.error('Failed to assign video:', error);
      toast({
        title: 'Error',
        description: `Failed to assign video: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    }
  };
  
  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };
  
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Handle assign exam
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
      await examService.scheduleExam({
        questionPaper: newSchedule.questionPaper,
        startTime: new Date(newSchedule.startTime).toISOString(),
        endTime: new Date(newSchedule.endTime).toISOString(),
        schedulingType: 'specific',
        specificStudents: [selectedStudentDetail._id],
        batches: [],
      });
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

  // Handle delete exam
  const handleDeleteExam = (examData) => {
    setExamToDelete(examData);
    setIsDeleteExamDialogOpen(true);
  };

  // Confirm delete exam
  const confirmDeleteExam = async () => {
    if (!examToDelete) return;

    try {
      setIsDeletingExam(true);
      
      // Use delete API if exam hasn't been attempted, otherwise cancel
      if (examToDelete.result) {
        // If exam has results, use cancel instead of delete
        await examService.cancelExamSchedule(examToDelete.schedule._id);
        toast({
          title: 'Success',
          description: 'Exam has been cancelled successfully.',
        });
      } else {
        // If no results, delete the schedule completely
        await examService.deleteExamSchedule(examToDelete.schedule._id);
        toast({
          title: 'Success',
          description: 'Exam schedule has been deleted successfully.',
        });
      }
      
      // Refresh exam results
      await fetchExamResults(selectedStudentDetail);
      
      setIsDeleteExamDialogOpen(false);
      setExamToDelete(null);
    } catch (error) {
      console.error('Failed to delete/cancel exam:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to delete exam. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsDeletingExam(false);
    }
  };

  // Status badge and answer status icon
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

            <TabsContent value="classrooms" className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-xl flex items-center gap-2">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <svg className="h-5 w-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                          </svg>
                        </div>
                        Assigned Classrooms
                      </CardTitle>
                      <CardDescription>Classroom access and enrollment details</CardDescription>
                    </div>
                    <Button
                      onClick={() => setIsAssignVideoDialogOpen(true)}
                      className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Assign Video
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {selectedStudentDetail.classrooms && selectedStudentDetail.classrooms.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedStudentDetail.classrooms.map((classroom, index) => (
                        <Card key={index} className="border-l-4 border-l-green-500 hover:shadow-md transition-shadow">
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div>
                                <CardTitle className="text-lg text-green-700">{classroom.name}</CardTitle>
                                <CardDescription className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    {classroom.department?.name || 'General'}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">•</span>
                                  <span className="text-xs text-muted-foreground">
                                    Batch: {classroom.batch?.year || 'N/A'}
                                  </span>
                                </CardDescription>
                              </div>
                              <div className="text-right">
                                <Badge className="bg-green-100 text-green-800">
                                  <div className="flex items-center gap-1">
                                    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                    {classroom.videos?.length || 0} Videos
                                  </div>
                                </Badge>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Status:</span>
                                <Badge variant="success" className="bg-green-50 text-green-700 border-green-200">
                                  Active
                                </Badge>
                              </div>
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Access Level:</span>
                                <span className="font-medium">Full Access</span>
                              </div>
                              {classroom.description && (
                                <div className="text-sm">
                                  <span className="text-muted-foreground">Description:</span>
                                  <p className="mt-1 text-sm">{classroom.description}</p>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <div className="p-4 bg-green-50 rounded-full w-16 h-16 mx-auto mb-4">
                        <svg className="h-6 w-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <p className="text-lg font-medium mb-2">No Classrooms Assigned</p>
                      <p className="text-sm">This student hasn't been assigned to any classrooms yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-t-4 border-t-purple-600">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <svg className="h-5 w-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 2 0 01-5.656 0M9 10h1m4 0h1m-5 4h-6m-4a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                      </svg>
                    </div>
                    Video Learning History
                  </CardTitle>
                  <CardDescription>Recent video engagement and watch history</CardDescription>
                </CardHeader>
                <CardContent>
                  {selectedStudentDetail.videoHistory && selectedStudentDetail.videoHistory.length > 0 ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                        <Card className="bg-gradient-to-r from-purple-50 to-purple-100">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-purple-600">
                              {selectedStudentDetail.videoHistory.length}
                            </div>
                            <p className="text-sm text-purple-700">Total Videos</p>
                          </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-r from-blue-50 to-blue-100">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-blue-600">
                              {Math.round(selectedStudentDetail.videoHistory.reduce((acc, video) => acc + (video.duration || 0), 0) / 60)} min
                            </div>
                            <p className="text-sm text-blue-700">Watch Time</p>
                          </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-r from-indigo-50 to-indigo-100">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-indigo-600">
                              {selectedStudentDetail.videoHistory.filter(v => v.status === 'active').length}
                            </div>
                            <p className="text-sm text-indigo-700">Active Videos</p>
                          </CardContent>
                        </Card>
                      </div>
                      <div className="space-y-3">
                        <h4 className="font-semibold text-base flex items-center gap-2">
                          <svg className="h-4 w-4 text-purple-600">
                            <path strokeLinecap="round" stroke="currentColor" fill="none" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447-.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          Recent Videos Watched
                        </h4>
                        {selectedStudentDetail.videoHistory.map((video, index) => (
                          <Card key={index} className="hover:shadow-md transition-all duration-200">
                            <CardContent className="p-4">
                              <div className="flex items-start gap-4">
                                <div className="flex-shrink-0">
                                  {video.thumbnail ? (
                                    <img 
                                      src={video.thumbnail} 
                                      alt={video.title}
                                      className="w-32 h-12 object-cover rounded-lg border-2 border-purple-200"
                                    />
                                  ) : (
                                    <div className="w-20 h-12 bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg flex items-center justify-center border-2">
                                      <svg className="h-6 w-6 text-purple-500">
                                        <path strokeLinecap="round" stroke="currentColor" fill="none" strokeLinejoin="round" strokeWidth="500" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-5-0m-4h-6m-2a2 h-4 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                                      </svg>
                                    </div>
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between mb-2">
                                    <div className="flex-1">
                                      <h5 className="font-medium text-base text-gray-900 truncate">
                                        {video.title}
                                      </h5>
                                      <p className="text-sm text-muted-foreground mt-1">
                                        Classroom: {video.classroomName}
                                      </p>
                                    </div>
                                    <Badge 
                                      className={`ml-2 ${
                                        video.status === 'active' 
                                          ? 'bg-green-100 text-green-800 border-green-200' 
                                          : 'bg-gray-100 text-gray-800 border-gray-200'
                                      }`}
                                    >
                                      {video.status}
                                    </Badge>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-muted-foreground">
                                    <div className="flex items-center gap-1">
                                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                      </svg>
                                      Duration: {Math.floor((video.duration || 0) / 60)}:{((video.duration || 0) % 60).toString().padStart(2, '0')}
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                      </svg>
                                      Uploaded: {new Date(video.uploadedAt).toLocaleDateString('en-IN')}
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                      </svg>
                                      Video ID: {video.videoId}
                                    </div>
                                  </div>
                                  {video.startDate && video.endDate && (
                                    <div className="mt-3 p-2 bg-purple-50 rounded-lg border border-purple-200">
                                      <div className="flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2 text-purple-700">
                                          <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                          </svg>
                                          Schedule: {new Date(video.startDate).toLocaleString('en-IN', {
                                            month: 'short',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                          })} - {new Date(video.endDate).toLocaleString('en-IN', {
                                            hour: '2-digit',
                                            minute: '2-digit'
                                          })}
                                        </div>
                                        <Badge variant="outline" className="text-xs bg-white">
                                          {Math.round((new Date(video.endDate) - new Date(video.startDate)) / (1000 * 60))} min session
                                        </Badge>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <div className="p-4 bg-purple-50 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                        <svg className="h-8 w-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <p className="text-lg font-medium mb-2">No Video History</p>
                      <p className="text-sm">This student hasn't watched any videos yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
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
                              <div className="flex items-center gap-2">
                                <div className="text-right">
                                  {getStatusBadge(examData.schedule.status)}
                                  <p className="text-sm text-muted-foreground mt-1">
                                    {new Date(examData.schedule.startTime).toLocaleString()}
                                  </p>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteExam(examData)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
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
                                {/* <div className="space-y-4">
                                  <h4 className="font-semibold text-lg">Question-wise Analysis</h4>
                                  <div className="space-y-3">
                                    {examData?.result?.answers?.map((answer, qIndex) => (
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
                                </div> */}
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
            <TabsContent value="activity" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Student Activity</CardTitle>
                  <CardDescription>Recent activities and engagement history</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {selectedStudentDetail.enquiries && selectedStudentDetail.enquiries.length > 0 && (
                      <div>
                        <h5 className="font-medium text-base mb-2">Enquiries</h5>
                        <Badge variant="outline">
                          {selectedStudentDetail.enquiries.length} Total Enquiries
                        </Badge>
                      </div>
                    )}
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

        <Dialog open={isAssignVideoDialogOpen} onOpenChange={setIsAssignVideoDialogOpen}>
  <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden">
    <DialogHeader>
      <DialogTitle className="flex items-center gap-2">
        <Plus className="h-5 w-5 text-purple-600" />
        Assign Video to {selectedStudentDetail?.name}
      </DialogTitle>
    </DialogHeader>
    
    <div className="grid gap-6 py-4 overflow-y-auto max-h-[calc(90vh-200px)]">
      {/* Classroom Selection */}
      <div>
        <Label htmlFor="classroomId" className="flex items-center gap-2 mb-2">
          <svg className="h-4 w-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          Classroom
        </Label>
        <Select
          value={selectedAssignment.classroomId}
          onValueChange={(value) => setSelectedAssignment(prev => ({ ...prev, classroomId: value }))}
        >
          <SelectTrigger id="classroomId">
            <SelectValue placeholder="Select Classroom" />
          </SelectTrigger>
          <SelectContent>
            {isLoadingClassrooms ? (
              <SelectItem value="loading">Loading...</SelectItem>
            ) : classrooms.length === 0 ? (
              <SelectItem value="no-classrooms">No classrooms available</SelectItem>
            ) : (
              classrooms.map((classroom) => (
                <SelectItem key={classroom.id} value={classroom._id}>
                  {classroom.name}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </div>

      {/* Date Range Selection */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="startDate" className="flex items-center gap-2 mb-2">
            <Calendar className="h-4 w-4 text-purple-600" />
            Start Date
          </Label>
          <input
            type="date"
            id="startDate"
            value={selectedDateRange.startDate}
            onChange={(e) => setSelectedDateRange(prev => ({ ...prev, startDate: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <div>
          <Label htmlFor="endDate" className="flex items-center gap-2 mb-2">
            <Calendar className="h-4 w-4 text-purple-600" />
            End Date
          </Label>
          <input
            type="date"
            id="endDate"
            value={selectedDateRange.endDate}
            onChange={(e) => setSelectedDateRange(prev => ({ ...prev, endDate: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* Video Selection */}
      <div>
        <Label className="flex items-center gap-2 mb-2">
          <Film className="h-4 w-4 text-purple-600" />
          Video
        </Label>
        
        {/* Video Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search videos..."
            value={videoSearch}
            onChange={(e) => {
              setVideoSearch(e.target.value);
              setVideoPage(1); // Reset pagination when searching
            }}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        {/* Video List */}
        <div className="border border-gray-200 rounded-md max-h-64 overflow-y-auto">
          {isLoadingVideos ? (
            <div className="p-4 text-center text-gray-500">Loading videos...</div>
          ) : paginatedVideos.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              {videoSearch ? 'No videos found matching your search' : 'No videos available'}
            </div>
          ) : (
            <>
              {paginatedVideos.map((video) => (
                <div
                  key={video.videoId}
                  className={`p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                    selectedAssignment.videoId === video.videoId ? 'bg-purple-50 border-purple-200' : ''
                  }`}
                  onClick={() => {
                    console.log('Selected video:', video);
                    setSelectedAssignment(prev => ({
                      ...prev,
                      videoId: video.videoId,
                    }));
                  }}
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-16 h-9 object-cover rounded"
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iMzYiIHZpZXdCb3g9IjAgMCA2NCAzNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjM2IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yNiAyMkwyNiAxNEwzMiAxOEwyNiAyMloiIGZpbGw9IiM5Q0EzQUYiLz4KPC9zdmc+';
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm text-gray-900 truncate">
                        {video.title}
                      </h4>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span>{formatDuration(video.duration)}</span>
                        <span>•</span>
                        <span>{formatDate(video.createdTime)}</span>
                      </div>
                    </div>
                    {selectedAssignment.videoId === video.videoId && (
                      <div className="w-4 h-4 bg-purple-600 rounded-full flex items-center justify-center">
                        <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 8 8">
                          <path d="M3 0l1.5 1.5-1.5 1.5-.5-.5 1-1-1-1 .5-.5z"/>
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {/* Load More Button */}
              {paginatedVideos.length < filteredVideos.length && (
                <div className="p-3 text-center border-t">
                  <button
                    onClick={loadMoreVideos}
                    className="text-purple-600 hover:text-purple-800 text-sm font-medium"
                    disabled={isLoadingMoreVideos}
                  >
                    {isLoadingMoreVideos ? 'Loading...' : `Load More (${filteredVideos.length - paginatedVideos.length} remaining)`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>

    <DialogFooter>
      <Button 
        variant="outline" 
        onClick={() => {
          setIsAssignVideoDialogOpen(false);
          setVideoSearch('');
          setVideoPage(1);
          setSelectedDateRange({
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          });
        }}
      >
        Cancel
      </Button>
      <Button
        onClick={handleAssignVideo}
        disabled={
          isLoadingClassrooms || 
          isLoadingVideos || 
          !selectedAssignment.classroomId || 
          !selectedAssignment.videoId ||
          new Date(selectedDateRange.startDate) >= new Date(selectedDateRange.endDate)
        }
      >
        Assign Video
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>

        {/* Delete Exam Confirmation Dialog */}
        <Dialog open={isDeleteExamDialogOpen} onOpenChange={setIsDeleteExamDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-600">
                <AlertCircle className="h-5 w-5" />
                {examToDelete?.result ? 'Cancel Exam' : 'Delete Exam'}
              </DialogTitle>
              <DialogDescription>
                {examToDelete?.result 
                  ? 'This exam has been attempted and will be cancelled. The results will be preserved but the exam will be marked as cancelled.'
                  : 'This action cannot be undone. This will permanently delete the exam schedule.'
                }
              </DialogDescription>
            </DialogHeader>
            
            {examToDelete && (
              <div className="py-4">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="space-y-2">
                    <h4 className="font-medium text-red-900">
                      {examToDelete.schedule.questionPaper?.title || 'Exam'}
                    </h4>
                    <p className="text-sm text-red-700">
                      Scheduled: {new Date(examToDelete.schedule.startTime).toLocaleString()}
                    </p>
                    <p className="text-sm text-red-700">
                      Duration: {examToDelete.schedule.questionPaper?.duration || 0} minutes
                    </p>
                    <div className="mt-2">
                      {getStatusBadge(examToDelete.schedule.status)}
                    </div>
                    {examToDelete.result && (
                      <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                        <p className="text-xs text-yellow-800">
                          <strong>Note:</strong> This exam has been completed with a score of {examToDelete.result.score}/{examToDelete.result.totalScore} ({examToDelete.result.percentage}%)
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => setIsDeleteExamDialogOpen(false)}
                disabled={isDeletingExam}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDeleteExam}
                disabled={isDeletingExam}
                className="gap-2"
              >
                {isDeletingExam ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {examToDelete?.result ? 'Cancelling...' : 'Deleting...'}
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    {examToDelete?.result ? 'Cancel Exam' : 'Delete Exam'}
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
};

export default StudentsSummary;