import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import MainLayout from '@/components/layout/MainLayout';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  PlayCircle,
  XCircle,
  History,
} from 'lucide-react';
import examService from '@/lib/examService';
import studentService from '@/lib/studentService';

const StudentExams = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [schedules, setSchedules] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [studentData, setStudentData] = useState(null);
  
  useEffect(() => {
    const fetchStudentProfile = async () => {
      if (!user || user.role !== 'student') return;
      setIsLoading(true);
      try {
        const data = await studentService.getStudentByUserId(user._id);
        setStudentData(data);
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to fetch student profile',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchStudentProfile();
  }, [user, toast]);

  useEffect(() => {
    const fetchSchedules = async () => {
      if (!studentData || !studentData._id) return;
      setIsLoading(true);
      try {
        const response = await examService.getExamSchedulesForStudent(studentData._id);
        setSchedules(response);
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to fetch exam schedules',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    if (studentData) {
      fetchSchedules();
    }
  }, [studentData, toast]);

  const handleExamAction = (schedule) => {
    switch(schedule.studentStatus) {
      case 'not-started':
      case 'in-progress':
        navigate(`/student-exams/take/${schedule._id}`);
        break;
      case 'completed':
      case 'expired':
        navigate(`/student-exams/results/${schedule.attemptId}`);
        break;
      default:
        toast({
          title: 'Cannot Take Exam',
          description: 'This exam is not available',
          variant: 'destructive',
        });
    }
  };

  const handleViewHistory = () => {
    navigate('/student-exams/history');
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'not-started': return <Clock className="h-5 w-5 text-blue-500" />;
      case 'in-progress': return <PlayCircle className="h-5 w-5 text-yellow-500" />;
      case 'completed': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'expired': return <AlertCircle className="h-5 w-5 text-orange-500" />;
      case 'missed': return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit'
    });
  };

  return (
    <MainLayout requiredRole="student" className="font-poppins">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">My Exams</h1>
        <p className="text-muted-foreground">View and take your scheduled exams and past results.</p>
      </div>

      <div className="flex justify-end mb-6">
        <Button onClick={handleViewHistory} className="flex items-center gap-2">
          <History className="h-4 w-4" />
          View Exam History
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : schedules.length === 0 ? (
          <div className="col-span-full text-center py-8">
            <div className="text-muted-foreground mb-2">No scheduled exams found</div>
            <Button variant="outline">Check back later</Button>
          </div>
        ) : (
          schedules.map((schedule) => (
            <Card key={schedule._id} className="transition-all hover:shadow-lg">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">{schedule.questionPaper?.title}</CardTitle>
                    <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {formatDate(schedule.startTime)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full">
                    {getStatusIcon(schedule.studentStatus)}
                    <span className="text-sm font-medium">
                      {schedule.studentStatus === 'not-started' ? 'Not Started' : 
                       schedule.studentStatus === 'in-progress' ? 'In Progress' : 
                       schedule.studentStatus === 'completed' ? 'Completed' : 
                       schedule.studentStatus === 'expired' ? 'Expired' : 
                       schedule.studentStatus === 'missed' ? 'Missed' : 'Unknown'}
                    </span>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Start Time</div>
                      <div className="font-medium">{formatTime(schedule.startTime)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">End Time</div>
                      <div className="font-medium">{formatTime(schedule.endTime)}</div>
                    </div>
                  </div>
                  
                  {schedule.studentStatus === 'in-progress' && (
                    <div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>Progress</span>
                        <span>50%</span>
                      </div>
                      <Progress value={50} className="h-2" />
                    </div>
                  )}
                  
                  <Button 
                    onClick={() => handleExamAction(schedule)}
                    className="w-full mt-2"
                    variant={schedule.studentStatus === 'in-progress' ? 'default' : 'outline'}
                  >
                    {schedule.studentStatus === 'not-started' ? 'Start Exam' : 
                     schedule.studentStatus === 'in-progress' ? 'Continue Exam' : 
                     schedule.studentStatus === 'completed' ? 'View Results' : 
                     schedule.studentStatus === 'expired' ? 'View Results' : 
                     schedule.studentStatus === 'missed' ? 'Exam Missed' : 'View Details'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </MainLayout>
  );
};

export default StudentExams;