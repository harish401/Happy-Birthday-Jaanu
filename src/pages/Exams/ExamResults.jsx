// ExamResults.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import examService from '@/lib/examService';
import { useToast } from '@/components/ui/use-toast';

const ExamResults = () => {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      setIsLoading(true);
      try {
        // Add this function to your examService.js
        const data = await examService.getExamResults(resultId);
        setResults(data);
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to fetch exam results',
          variant: 'destructive',
        });
        navigate('/student-exams');
      } finally {
        setIsLoading(false);
      }
    };

    if (resultId) {
      fetchResults();
    }
  }, [resultId, navigate, toast]);

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex h-[calc(100vh-6rem)] items-center justify-center">
          <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
          <p className="ml-3">Loading results...</p>
        </div>
      </MainLayout>
    );
  }

  if (!results) {
    return (
      <MainLayout>
        <div className="flex h-[calc(100vh-6rem)] items-center justify-center">
          <p className="text-red-500">No results available</p>
        </div>
      </MainLayout>
    );
  }

  // Calculate time taken
  const startTime = new Date(results.startTime);
  const endTime = new Date(results.endTime);
  const timeTaken = Math.floor((endTime - startTime) / 1000 / 60); // in minutes

  return (
    <MainLayout requiredRole="student">
      <div className="container mx-auto py-6">
        <h1 className="text-3xl font-heading font-bold mb-6">Exam Results</h1>
        
        {/* Summary Card */}
        <Card className="shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="text-center md:text-left mb-4 md:mb-0">
                <h3 className="text-xl font-medium">{results.questionPaper.title}</h3>
                <p className="text-muted-foreground">
                  Completed on {new Date(results.endTime).toLocaleDateString()} at {new Date(results.endTime).toLocaleTimeString()}
                </p>
              </div>
              
              <div className="flex flex-col items-center">
                <div className="flex items-center mb-2">
                  <Clock className="mr-2 h-5 w-5 text-muted-foreground" />
                  <span>Time taken: {timeTaken} minutes</span>
                </div>
                <div className="text-3xl font-bold flex items-center">
                  <span className={results.percentage >= 60 ? "text-green-600" : "text-red-600"}>
                    {results.score} / {results.totalScore}
                  </span>
                  <span className="text-lg ml-2">({results.percentage}%)</span>
                </div>
              </div>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
              <div 
                className={`h-2.5 rounded-full ${
                  results.percentage >= 75 ? "bg-green-600" : 
                  results.percentage >= 50 ? "bg-yellow-500" : 
                  "bg-red-500"
                }`} 
                style={{ width: `${results.percentage}%` }}
              ></div>
            </div>
          </CardContent>
        </Card>
        
        {/* Detailed Answers */}
        <Card className="shadow-lg mb-6">
          <CardHeader>
            <CardTitle className="text-2xl">Detailed Results</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Question</TableHead>
                  <TableHead>Your Answer</TableHead>
                  <TableHead>Correct Answer</TableHead>
                  <TableHead className="w-20">Result</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.answers.map((answer, index) => (
                  <TableRow key={answer.questionId} className={answer.isCorrect ? "bg-green-50" : "bg-red-50"}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{answer.text}</TableCell>
                    <TableCell className={answer.selectedAnswer === "Not answered" ? "text-amber-500 italic" : ""}>
                      {answer.selectedAnswer}
                    </TableCell>
                    <TableCell>{answer.correctAnswer}</TableCell>
                    <TableCell>
                      {answer.isCorrect ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-500" />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        
        <div className="flex justify-center">
          <Button
            onClick={() => navigate('/student-exams')}
            className="bg-primary hover:bg-primary-dark"
          >
            Back to Exams
          </Button>
        </div>
      </div>
    </MainLayout>
  );
};

export default ExamResults;