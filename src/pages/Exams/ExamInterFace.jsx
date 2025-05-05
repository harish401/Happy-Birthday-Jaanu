import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import toast from 'react-hot-toast';
import examService from '@/lib/examService';

const ExamInterface = () => {
  const { examResponseId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchNextQuestion = async () => {
      setIsLoading(true);
      try {
        const data = await examService.getNextQuestion(examResponseId);
        if (data.question) {
          setCurrentQuestion(data.question);
          setCurrentIndex(data.currentQuestionIndex);
          setTotalQuestions(data.totalQuestions);
          setTimeRemaining(data.timeRemaining);
        } else {
          navigate('/exam-results', { state: { examResponseId } });
        }
      } catch (error) {
        toast.error('Failed to load question');
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchNextQuestion();
  }, [examResponseId, navigate]);

  useEffect(() => {
    if (timeRemaining <= 0) return;
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeRemaining]);

  const handleAnswerSubmit = async () => {
    if (!selectedAnswer) {
      toast.error('Please select an answer');
      return;
    }
    try {
      await examService.submitAnswer(examResponseId, {
        questionId: currentQuestion._id,
        selectedAnswer,
      });
      toast.success('Answer submitted');
      setSelectedAnswer('');
      const data = await examService.getNextQuestion(examResponseId);
      if (data.question) {
        setCurrentQuestion(data.question);
        setCurrentIndex(data.currentQuestionIndex);
        setTotalQuestions(data.totalQuestions);
        setTimeRemaining(data.timeRemaining);
      } else {
        navigate('/exam-results', { state: { examResponseId } });
      }
    } catch (error) {
      toast.error('Failed to submit answer');
      console.error(error);
    }
  };

  const handleSubmitExam = async () => {
    try {
      const results = await examService.submitExam(examResponseId);
      navigate('/exam-results', { state: { results, examResponseId } });
    } catch (error) {
      toast.error('Failed to submit exam');
      console.error(error);
    }
  };

  if (isLoading || !currentQuestion) {
    return (
      <MainLayout>
        <div className="flex h-[calc(100vh-6rem)] items-center justify-center">
          <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout requiredRole="student">
      <div className="container mx-auto py-6">
        <Card className="shadow-lg max-w-3xl mx-auto">
          <CardHeader className="flex justify-between items-center">
            <CardTitle className="text-xl">
              Question {currentIndex + 1} of {totalQuestions}
            </CardTitle>
            <div className="text-lg font-semibold text-red-600">
              Time Remaining: {Math.floor(timeRemaining / 60)}:
              {(timeRemaining % 60).toString().padStart(2, '0')}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-lg font-medium">{currentQuestion.questionText}</div>
            <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer}>
              {currentQuestion.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <RadioGroupItem value={option} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="text-base">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
            <div className="flex justify-between">
              <Button
                onClick={handleAnswerSubmit}
                className="bg-primary hover:bg-primary-dark"
                disabled={isLoading}
              >
                Submit Answer
              </Button>
              <Button
                onClick={handleSubmitExam}
                variant="outline"
                className="border-red-500 text-red-500 hover:bg-red-50"
              >
                Finish Exam
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default ExamInterface;