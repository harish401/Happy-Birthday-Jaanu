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
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
        // Fetch the student profile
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
        // Use the new endpoint that includes student-specific status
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
        navigate(`/student-exams/take/${schedule._id}`);
        break;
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

  const renderActionButton = (schedule) => {
    switch(schedule.studentStatus) {
      case 'not-started':
        return (
          <Button onClick={() => handleExamAction(schedule)}>
            Start Exam
          </Button>
        );
      case 'in-progress':
        return (
          <Button onClick={() => handleExamAction(schedule)} variant="secondary">
            Resume Exam
          </Button>
        );
      case 'completed':
        return (
          <Button onClick={() => handleExamAction(schedule)} variant="outline">
            View Results
          </Button>
        );
      case 'expired':
        return (
          <Button onClick={() => handleExamAction(schedule)} variant="outline">
            View Results
          </Button>
        );
      case 'missed':
        return (
          <Button disabled variant="ghost">
            Missed
          </Button>
        );
      default:
        return (
          <Button disabled>
            Unavailable
          </Button>
        );
    }
  };

  return (
    <MainLayout requiredRole="student">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-1">My Exams</h1>
        <p className="text-muted-foreground">View and take your scheduled exams and past results.</p>
      </div>

      <div className="flex justify-end mb-4">
        <Button onClick={handleViewHistory} variant="outline">
          View Exam History
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Scheduled Exams</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Exam Title</TableHead>
                <TableHead>Start Time</TableHead>
                <TableHead>End Time</TableHead>
                <TableHead>Admin Status</TableHead>
                <TableHead>Your Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6}>Loading...</TableCell>
                </TableRow>
              ) : schedules.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>No scheduled exams found</TableCell>
                </TableRow>
              ) : (
                schedules.map((schedule) => (
                  <TableRow key={schedule._id}>
                    <TableCell>{schedule.questionPaper?.title}</TableCell>
                    <TableCell>{new Date(schedule.startTime).toLocaleString()}</TableCell>
                    <TableCell>{new Date(schedule.endTime).toLocaleString()}</TableCell>
                    <TableCell>{schedule.status}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded text-xs ${getStatusClass(schedule.studentStatus)}`}>
                        {formatStatus(schedule.studentStatus)}
                      </span>
                    </TableCell>
                    <TableCell>
                      {renderActionButton(schedule)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </MainLayout>
  );
};

// Helper functions for formatting status
const formatStatus = (status) => {
  switch(status) {
    case 'not-started': return 'Not Started';
    case 'in-progress': return 'In Progress';
    case 'completed': return 'Completed';
    case 'expired': return 'Expired';
    case 'missed': return 'Missed';
    default: return 'Unknown';
  }
};

const getStatusClass = (status) => {
  switch(status) {
    case 'not-started': return 'bg-blue-100 text-blue-800';
    case 'in-progress': return 'bg-yellow-100 text-yellow-800';
    case 'completed': return 'bg-green-100 text-green-800';
    case 'expired': return 'bg-orange-100 text-orange-800';
    case 'missed': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export default StudentExams;