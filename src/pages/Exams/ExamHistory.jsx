import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import examService from '@/lib/examService';
import { format } from 'date-fns';

const ExamHistory = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await examService.getExamHistory(user._id);
        setHistory(data);
      } catch (error) {
        console.error('Failed to fetch exam history:', error);
        toast({
          title: 'Error',
          description: 'Failed to load exam history',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (user?._id) {
      fetchHistory();
    }
  }, [user, toast]);

  const handleViewResults = (attemptId) => {
    navigate(`/student-exams/results/${attemptId}`);
  };

  if (isLoading) {
    return (
      <MainLayout requiredRole="student">
        <div className="flex h-[calc(100vh-6rem)] items-center justify-center">
          <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
          <p className="ml-3">Loading exam history...</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout requiredRole="student">
      <div className="container mx-auto p-4">
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold mb-1">Exam History</h1>
          <p className="text-muted-foreground">View results of all your past exams.</p>
        </div>

        {history.length === 0 ? (
          <p className="text-center text-muted-foreground">No exam history available.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {history.map((exam) => (
              <Card key={exam.attemptId} className="shadow-md hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle>{exam.questionPaper.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-2">
                    <strong>Start:</strong> {exam.startTime ? format(new Date(exam.startTime), 'PPp') : 'N/A'}
                  </p>
                  <p className="text-sm text-muted-foreground mb-2">
                    <strong>End:</strong> {exam.endTime ? format(new Date(exam.endTime), 'PPp') : 'N/A'}
                  </p>
                  <p className="text-sm text-muted-foreground mb-2">
                    <strong>Duration:</strong> {exam.questionPaper.duration} minutes
                  </p>
                  <p className="text-sm text-muted-foreground mb-2">
                    <strong>Status:</strong> {exam.status}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    <strong>Score:</strong> {exam.score}/{exam.questionPaper.totalQuestions} ({exam.percentage}%)
                  </p>
                  {(exam.status === 'completed' || exam.status === 'expired') && (
                    <Button
                      onClick={() => handleViewResults(exam.attemptId)}
                      className="w-full"
                      variant="outline"
                    >
                      View Results
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default ExamHistory;