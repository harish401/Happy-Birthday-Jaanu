// import React, { useState, useEffect, useRef } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { useAuth } from '@/contexts/AuthContext';
// import { useToast } from '@/components/ui/use-toast';
// import MainLayout from '@/components/layout/MainLayout';
// import {
//   Card,
//   CardContent,
//   CardHeader,
//   CardTitle,
//   CardFooter,
// } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
// import { Label } from '@/components/ui/label';
// import { AlertCircle, Clock, Maximize, Minimize, AlertTriangle } from 'lucide-react';
// import examService from '@/lib/examService';
// import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogFooter,
// } from '@/components/ui/dialog';

// const TakeExam = () => {
//   const { examScheduleId } = useParams();
//   const { user } = useAuth();
//   const navigate = useNavigate();
//   const { toast } = useToast();

//   // State variables
//   const [attempt, setAttempt] = useState(null);
//   const [questions, setQuestions] = useState([]);
//   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
//   const [answers, setAnswers] = useState({});
//   const [isLoading, setIsLoading] = useState(true);
//   const [remainingTime, setRemainingTime] = useState(0);
//   const [showWarning, setShowWarning] = useState(false);
//   const [examFinished, setExamFinished] = useState(false);
//   const [totalQuestions, setTotalQuestions] = useState(0);
//   const [isFullscreen, setIsFullscreen] = useState(false);
//   const [showCountdown, setShowCountdown] = useState(true);
//   const [countdownValue, setCountdownValue] = useState(3);
//   const [showLeaveWarning, setShowLeaveWarning] = useState(false);
//   const [examStarted, setExamStarted] = useState(false);

//   // Refs
//   const fullscreenRef = useRef(null);

//   // Start exam or load existing attempt
//   const startExam = async () => {
//     setIsLoading(true);
//     try {
//       const response = await examService.startExam(examScheduleId, { studentId: '6814bbaa21464388e6831260' });
//       setAttempt(response);
//       await loadAllQuestions(response._id);
//       setShowCountdown(true);
//       const countdownInterval = setInterval(() => {
//         setCountdownValue((prev) => {
//           if (prev <= 1) {
//             clearInterval(countdownInterval);
//             setShowCountdown(false);
//             setExamStarted(true);
//             return 0;
//           }
//           return prev - 1;
//         });
//       }, 1000);
//     } catch (error) {
//       console.error('Error starting exam:', error.response?.data || error.message);
//       if (error.response?.status === 403 && error.response?.data?.message === 'You have already completed this exam') {
//         toast({
//           title: 'Exam Completed',
//           description: 'You have already completed this exam.',
//           variant: 'destructive',
//         });
//         navigate('/student-exams');
//       } else {
//         toast({
//           title: 'Error',
//           description: error.response?.data?.message || 'Failed to start exam',
//           variant: 'destructive',
//         });
//         navigate('/student-exams');
//       }
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Load all questions for the exam
//   const loadAllQuestions = async (attemptId) => {
//     try {
//       const firstQuestion = await examService.getCurrentQuestion(attemptId);
//       if (firstQuestion.finished) {
//         handleFinishExam();
//         return;
//       }
//       setTotalQuestions(firstQuestion.totalQuestions);
//       setRemainingTime(firstQuestion.remainingTime);
//       const allQuestions = Array(firstQuestion.totalQuestions).fill(null);
//       const newAnswers = {};
//       // Load all questions
//       for (let i = 0; i < firstQuestion.totalQuestions; i++) {
//         const questionData = await examService.getQuestionByIndex(attemptId, i);
//         if (questionData.finished) {
//           handleFinishExam();
//           return;
//         }
//         allQuestions[i] = questionData.question;
//         if (questionData.userAnswer) {
//           newAnswers[questionData.question._id] = questionData.userAnswer;
//         }
//       }
//       setQuestions(allQuestions);
//       setAnswers(newAnswers);
//       setCurrentQuestionIndex(0);
//     } catch (error) {
//       console.error('Error loading questions:', error.response?.data || error.message);
//       toast({
//         title: 'Error',
//         description: 'Failed to load exam questions',
//         variant: 'destructive',
//       });
//     }
//   };

//   // Submit the current answer
//   const handleSubmitAnswer = async () => {
//     if (!attempt || !questions[currentQuestionIndex]) return;
//     const currentAnswer = answers[questions[currentQuestionIndex]._id];
//     if (!currentAnswer) {
//       toast({
//         title: 'No Answer Selected',
//         description: 'Please select an answer before submitting.',
//         variant: 'destructive',
//       });
//       return;
//     }
//     try {
//       await examService.submitAnswer(attempt._id, {
//         questionId: questions[currentQuestionIndex]._id,
//         answer: currentAnswer,
//       });
//       toast({
//         title: 'Answer Saved',
//         description: `Answer for question ${currentQuestionIndex + 1} saved.`,
//         variant: 'default',
//       });
//       if (currentQuestionIndex < totalQuestions - 1) {
//         handleNextQuestion();
//       }
//     } catch (error) {
//       console.error('Error submitting answer:', error.response?.data || error.message);
//       toast({
//         title: 'Error',
//         description: 'Failed to submit answer',
//         variant: 'destructive',
//       });
//     }
//   };

//   // Move to next question
//   const handleNextQuestion = () => {
//     if (currentQuestionIndex < totalQuestions - 1) {
//       setCurrentQuestionIndex(currentQuestionIndex + 1);
//     }
//   };

//   // Move to previous question
//   const handlePrevQuestion = () => {
//     if (currentQuestionIndex > 0) {
//       setCurrentQuestionIndex(currentQuestionIndex - 1);
//     }
//   };

//   // Navigate to a specific question
//   const goToQuestion = (index) => {
//     if (index >= 0 && index < totalQuestions) {
//       setCurrentQuestionIndex(index);
//     }
//   };

//   // Finish the exam
//   const handleFinishExam = async () => {
//     if (!attempt) return;
//     try {
//       const results = await examService.finishExam(attempt._id);
//       setExamFinished(true);
//       if (document.fullscreenElement) {
//         await document.exitFullscreen();
//       }
//       navigate('/student-exams/results', { state: { results } });
//     } catch (error) {
//       console.error('Error finishing exam:', error.response?.data || error.message);
//       toast({
//         title: 'Error',
//         description: 'Failed to finish exam',
//         variant: 'destructive',
//       });
//     }
//   };

//   // Format time MM:SS
//   const formatTime = (seconds) => {
//     const minutes = Math.floor(seconds / 60);
//     const remainingSeconds = seconds % 60;
//     return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
//   };

//   // Update selected answer
//   const handleAnswerChange = (value) => {
//     setAnswers({
//       ...answers,
//       [questions[currentQuestionIndex]._id]: value,
//     });
//   };

//   // Toggle fullscreen
//   const toggleFullscreen = async () => {
//     if (!document.fullscreenElement) {
//       try {
//         await fullscreenRef.current.requestFullscreen();
//         setIsFullscreen(true);
//       } catch (error) {
//         console.error('Failed to enter fullscreen:', error);
//       }
//     } else {
//       await document.exitFullscreen();
//       setIsFullscreen(false);
//     }
//   };

//   // Handle browser navigation
//   const handleBeforeUnload = (e) => {
//     if (!examFinished && examStarted) {
//       e.preventDefault();
//       e.returnValue = '';
//     }
//   };

//   // Handle tab/window switch
//   const handleVisibilityChange = () => {
//     if (document.visibilityState === 'hidden' && examStarted && !examFinished) {
//       setShowLeaveWarning(true);
//     }
//   };

//   // Handle fullscreen change
//   const handleFullscreenChange = () => {
//     setIsFullscreen(!!document.fullscreenElement);
//     if (!document.fullscreenElement && examStarted && !examFinished) {
//       setShowLeaveWarning(true);
//     }
//   };

//   // Mount effect
//   useEffect(() => {
//     if (user) {
//       startExam();
//     }
//     document.addEventListener('visibilitychange', handleVisibilityChange);
//     document.addEventListener('fullscreenchange', handleFullscreenChange);
//     window.addEventListener('beforeunload', handleBeforeUnload);
//     return () => {
//       document.removeEventListener('visibilitychange', handleVisibilityChange);
//       document.removeEventListener('fullscreenchange', handleFullscreenChange);
//       window.removeEventListener('beforeunload', handleBeforeUnload);
//     };
//   }, [user, examStarted, examFinished]);

//   // Fullscreen effect
//   useEffect(() => {
//     if (examStarted && !isFullscreen && !showCountdown) {
//       toggleFullscreen();
//     }
//   }, [examStarted, isFullscreen, showCountdown]);

//   // Timer effect
//   useEffect(() => {
//     if (!attempt || remainingTime <= 0 || examFinished) return;
//     const timer = setInterval(() => {
//       setRemainingTime((prev) => {
//         if (prev <= 60 && prev > 0) {
//           setShowWarning(true);
//         }
//         if (prev <= 0) {
//           handleFinishExam();
//           return 0;
//         }
//         return prev - 1;
//       });
//     }, 1000);
//     return () => clearInterval(timer);
//   }, [attempt, remainingTime, examFinished]);

//   // Loading UI
//   if (isLoading) {
//     return (
//       <MainLayout requiredRole="student" hideNavigation={true}>
//         <div className="flex h-[calc(100vh-6rem)] items-center justify-center">
//           <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
//           <p className="ml-3">Loading exam...</p>
//         </div>
//       </MainLayout>
//     );
//   }

//   // Countdown UI
//   if (showCountdown) {
//     return (
//       <MainLayout requiredRole="student" hideNavigation={true}>
//         <div className="flex flex-col h-screen items-center justify-center bg-gradient-to-b from-blue-50 to-blue-100">
//           <div className="text-center">
//             <h1 className="text-3xl font-bold mb-6">Your Exam is About to Begin</h1>
//             <div className="flex flex-col items-center">
//               <div className="w-36 h-36 rounded-full flex items-center justify-center bg-primary text-white text-7xl font-bold mb-8 animate-pulse">
//                 {countdownValue}
//               </div>
//               <p className="text-xl">Please ensure you have no distractions</p>
//               <p className="text-lg text-muted-foreground mt-2">
//                 Don't exit fullscreen or navigate away from this page
//               </p>
//             </div>
//           </div>
//         </div>
//       </MainLayout>
//     );
//   }

//   // Current question
//   const currentQuestion = questions[currentQuestionIndex];

//   return (
//     <div ref={fullscreenRef} className="min-h-screen bg-gray-50">
//       <MainLayout requiredRole="student" hideNavigation={true}>
//         <div className="container mx-auto p-4">
//           {/* Header */}
//           <div className="mb-8 flex items-center justify-between bg-white p-4 rounded-lg shadow">
//             <div>
//               <h1 className="text-3xl font-heading font-bold mb-1">Exam in Progress</h1>
//               <p className="text-muted-foreground">
//                 Question {currentQuestionIndex + 1} of {totalQuestions}
//               </p>
//             </div>
//             <div className="flex items-center gap-4">
//               <div className="flex items-center gap-2 bg-muted p-2 rounded-md">
//                 <Clock className="h-5 w-5" />
//                 <span className="font-mono font-bold">
//                   Time Remaining: {formatTime(remainingTime)}
//                 </span>
//               </div>
//               <Button variant="outline" size="icon" onClick={toggleFullscreen}>
//                 {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
//               </Button>
//             </div>
//           </div>

//           {/* Question navigation */}
//           <div className="mb-6 overflow-x-auto bg-white p-4 rounded-lg shadow">
//             <p className="mb-2 text-sm text-muted-foreground">Navigate to any question:</p>
//             <div className="flex space-x-2 min-w-max">
//               {Array.from({ length: totalQuestions }, (_, i) => (
//                 <Button
//                   key={i}
//                   variant={currentQuestionIndex === i ? 'default' : answers[questions[i]?._id] ? 'outline' : 'ghost'}
//                   className={`w-10 h-10 p-0 ${answers[questions[i]?._id] ? 'border-green-500 bg-green-50' : 'border-gray-300'} ${currentQuestionIndex === i ? 'ring-2 ring-offset-2' : ''}`}
//                   onClick={() => goToQuestion(i)}
//                 >
//                   {i + 1}
//                 </Button>
//               ))}
//             </div>
//           </div>

//           {/* Warning alert */}
//           {showWarning && (
//             <Alert variant="destructive" className="mb-6 animate-pulse">
//               <AlertCircle className="h-4 w-4" />
//               <AlertTitle>Warning</AlertTitle>
//               <AlertDescription>
//                 Less than 1 minute remaining! Your exam will be submitted automatically when time expires.
//               </AlertDescription>
//             </Alert>
//           )}

//           {/* Question card */}
//           {currentQuestion ? (
//             <Card className="mb-6 shadow-lg border-t-4 border-t-primary">
//               <CardHeader>
//                 <CardTitle className="flex justify-between">
//                   <span>Question {currentQuestionIndex + 1}</span>
//                   <span className="text-sm font-normal text-muted-foreground">
//                     {answers[currentQuestion._id] ? 'Answered' : 'Not answered'}
//                   </span>
//                 </CardTitle>
//                 <p className="text-lg font-medium">{currentQuestion.text}</p>
//               </CardHeader>
//               <CardContent>
//                 <RadioGroup
//                   value={answers[currentQuestion._id] || ''}
//                   onValueChange={handleAnswerChange}
//                   className="space-y-4"
//                 >
//                   {currentQuestion.options.map((option, index) => (
//                     <div
//                       key={index}
//                       className={`flex items-center space-x-2 border p-3 rounded-md hover:bg-muted transition-colors ${answers[currentQuestion._id] === option ? 'bg-blue-50 border-blue-300' : ''}`}
//                     >
//                       <RadioGroupItem
//                         value={option}
//                         id={`option-${currentQuestionIndex}-${index}`}
//                       />
//                       <Label
//                         htmlFor={`option-${currentQuestionIndex}-${index}`}
//                         className="flex-grow cursor-pointer"
//                       >
//                         {option}
//                       </Label>
//                     </div>
//                   ))}
//                 </RadioGroup>
//               </CardContent>
//               <CardFooter className="flex justify-between border-t pt-4">
//                 <div>
//                   <Button
//                     variant="outline"
//                     onClick={handlePrevQuestion}
//                     disabled={currentQuestionIndex === 0}
//                   >
//                     Previous
//                   </Button>
//                 </div>
//                 <div className="flex space-x-2">
//                   <Button
//                     onClick={handleSubmitAnswer}
//                     disabled={!answers[currentQuestion._id]}
//                     className="bg-green-600 hover:bg-green-700"
//                   >
//                     Save Answer
//                   </Button>
//                   <Button
//                     variant="outline"
//                     onClick={handleNextQuestion}
//                     disabled={currentQuestionIndex === totalQuestions - 1}
//                   >
//                     Next
//                   </Button>
//                 </div>
//               </CardFooter>
//             </Card>
//           ) : (
//             <Card>
//               <CardContent>
//                 <p>Loading question...</p>
//               </CardContent>
//             </Card>
//           )}

//           {/* Finish button */}
//           <div className="flex justify-center">
//             <Button
//               variant="destructive"
//               onClick={() => setShowLeaveWarning(true)}
//               className="px-8"
//             >
//               Finish Exam
//             </Button>
//           </div>
//         </div>

//         {/* Leave warning dialog */}
//         <Dialog open={showLeaveWarning} onOpenChange={setShowLeaveWarning}>
//           <DialogContent className="sm:max-w-md">
//             <DialogHeader>
//               <DialogTitle className="flex items-center text-red-600">
//                 <AlertTriangle className="h-5 w-5 mr-2" />
//                 Warning: Finishing Exam
//               </DialogTitle>
//               <DialogDescription>
//                 Are you sure you want to finish your exam? Once finished, you cannot return.
//                 {Object.keys(answers).length < totalQuestions && (
//                   <p className="text-red-500 mt-2">
//                     You have only answered {Object.keys(answers).length} out of {totalQuestions} questions.
//                   </p>
//                 )}
//               </DialogDescription>
//             </DialogHeader>
//             <DialogFooter className="flex justify-between sm:justify-between">
//               <Button
//                 variant="outline"
//                 onClick={() => setShowLeaveWarning(false)}
//               >
//                 Return to Exam
//               </Button>
//               <Button
//                 variant="destructive"
//                 onClick={handleFinishExam}
//               >
//                 Finish Exam Now
//               </Button>
//             </DialogFooter>
//           </DialogContent>
//         </Dialog>
//       </MainLayout>
//     </div>
//   );
// };

// export default TakeExam;


import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import MainLayout from '@/components/layout/MainLayout';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { AlertCircle, Clock, Maximize, Minimize, AlertTriangle } from 'lucide-react';
import examService from '@/lib/examService';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

const TakeExam = () => {
  const { examScheduleId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // State variables
  const [attempt, setAttempt] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [remainingTime, setRemainingTime] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [examFinished, setExamFinished] = useState(false);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCountdown, setShowCountdown] = useState(true);
  const [countdownValue, setCountdownValue] = useState(3);
  const [showLeaveWarning, setShowLeaveWarning] = useState(false);
  const [examStarted, setExamStarted] = useState(false);

  // Refs
  const fullscreenRef = useRef(null);

  // Start exam or load existing attempt
  const startExam = async () => {
    setIsLoading(true);
    try {
      console.log('Starting exam with scheduleId:', examScheduleId, 'userId:', '6814bbaa21464388e6831260');
      const response = await examService.startExam(examScheduleId, {  studentId: '6814bbaa21464388e6831260' });
      console.log('Start exam response:', response);
      setAttempt(response);
      await loadAllQuestions(response._id);
      setShowCountdown(true);
      const countdownInterval = setInterval(() => {
        setCountdownValue((prev) => {
          if (prev <= 1) {
            clearInterval(countdownInterval);
            setShowCountdown(false);
            setExamStarted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error) {
      console.error('Error starting exam:', error.response?.data || error.message);
      if (error.response?.status === 403 && error.response?.data?.message === 'You have already completed this exam') {
        toast({
          title: 'Exam Completed',
          description: 'You have already completed this exam.',
          variant: 'destructive',
        });
        navigate('/student-exams');
      } else {
        toast({
          title: 'Error',
          description: error.response?.data?.message || 'Failed to start exam',
          variant: 'destructive',
        });
        navigate('/student-exams');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Load all questions for the exam
  const loadAllQuestions = async (attemptId) => {
    try {
      console.log('Loading questions for attemptId:', attemptId);
      // Use getQuestionByIndex for the first question
      const firstQuestion = await examService.getQuestionByIndex(attemptId, 0);
      console.log('First question response:', firstQuestion);
      if (firstQuestion.finished) {
        console.log('Exam finished, redirecting to results');
        handleFinishExam();
        return;
      }
      setTotalQuestions(firstQuestion.totalQuestions);
      setRemainingTime(firstQuestion.remainingTime);
      const allQuestions = Array(firstQuestion.totalQuestions).fill(null);
      const newAnswers = {};
      // Load all questions
      for (let i = 0; i < firstQuestion.totalQuestions; i++) {
        console.log(`Fetching question index ${i} for attemptId: ${attemptId}`);
        try {
          const questionData = await examService.getQuestionByIndex(attemptId, i);
          console.log(`Question ${i} data:`, questionData);
          if (questionData.finished) {
            console.log('Exam finished at question index:', i);
            handleFinishExam();
            return;
          }
          allQuestions[i] = questionData.question;
          if (questionData.userAnswer) {
            newAnswers[questionData.question._id] = questionData.userAnswer;
          }
        } catch (error) {
          console.error(`Failed to fetch question index ${i}:`, error.response?.data || error.message);
          throw error;
        }
      }
      setQuestions(allQuestions);
      setAnswers(newAnswers);
      setCurrentQuestionIndex(0);
    } catch (error) {
      console.error('Error loading questions:', error.response?.data || error.message);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to load exam questions',
        variant: 'destructive',
      });
      navigate('/student-exams');
    }
  };

  // Submit the current answer
  const handleSubmitAnswer = async () => {
    if (!attempt || !questions[currentQuestionIndex]) return;
    const currentAnswer = answers[questions[currentQuestionIndex]._id];
    if (!currentAnswer) {
      toast({
        title: 'No Answer Selected',
        description: 'Please select an answer before submitting.',
        variant: 'destructive',
      });
      return;
    }
    try {
      console.log('Submitting answer:', {
        questionId: questions[currentQuestionIndex]._id,
        answer: currentAnswer,
      });
      await examService.submitAnswer(attempt._id, {
        questionId: questions[currentQuestionIndex]._id,
        answer: currentAnswer,
      });
      toast({
        title: 'Answer Saved',
        description: `Answer for question ${currentQuestionIndex + 1} saved.`,
        variant: 'default',
      });
      if (currentQuestionIndex < totalQuestions - 1) {
        handleNextQuestion();
      }
    } catch (error) {
      console.error('Error submitting answer:', error.response?.data || error.message);
      toast({
        title: 'Error',
        description: 'Failed to submit answer',
        variant: 'destructive',
      });
    }
  };

  // Move to next question
  const handleNextQuestion = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  // Move to previous question
  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  // Navigate to a specific question
  const goToQuestion = (index) => {
    if (index >= 0 && index < totalQuestions) {
      setCurrentQuestionIndex(index);
    }
  };

  // Finish the exam
  const handleFinishExam = async () => {
    if (!attempt) return;
    try {
      console.log('Finishing exam for attemptId:', attempt._id);
      const results = await examService.finishExam(attempt._id);
      console.log('Finish exam results:', results);
      setExamFinished(true);
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
      navigate(`/student-exams/results/${results._id}`);
    } catch (error) {
      console.error('Error finishing exam:', error.response?.data || error.message);
      toast({
        title: 'Error',
        description: 'Failed to finish exam',
        variant: 'destructive',
      });
    }
  };

  // Format time MM:SS
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Update selected answer
  const handleAnswerChange = (value) => {
    setAnswers({
      ...answers,
      [questions[currentQuestionIndex]._id]: value,
    });
  };

  // Toggle fullscreen
  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      try {
        await fullscreenRef.current.requestFullscreen();
        setIsFullscreen(true);
      } catch (error) {
        console.error('Failed to enter fullscreen:', error);
      }
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Handle browser navigation
  const handleBeforeUnload = (e) => {
    if (!examFinished && examStarted) {
      e.preventDefault();
      e.returnValue = '';
    }
  };

  // Handle tab/window switch
  const handleVisibilityChange = () => {
    if (document.visibilityState === 'hidden' && examStarted && !examFinished) {
      setShowLeaveWarning(true);
    }
  };

  // Handle fullscreen change
  const handleFullscreenChange = () => {
    setIsFullscreen(!!document.fullscreenElement);
    if (!document.fullscreenElement && examStarted && !examFinished) {
      setShowLeaveWarning(true);
    }
  };

  // Mount effect
  useEffect(() => {
    if (user) {
      startExam();
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [user, examStarted, examFinished]);

  // Fullscreen effect
  useEffect(() => {
    if (examStarted && !isFullscreen && !showCountdown) {
      toggleFullscreen();
    }
  }, [examStarted, isFullscreen, showCountdown]);

  // Timer effect
  useEffect(() => {
    if (!attempt || remainingTime <= 0 || examFinished) return;
    const timer = setInterval(() => {
      setRemainingTime((prev) => {
        if (prev <= 60 && prev > 0) {
          setShowWarning(true);
        }
        if (prev <= 0) {
          handleFinishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [attempt, remainingTime, examFinished]);

  // Loading UI
  if (isLoading) {
    return (
      <MainLayout requiredRole="student" hideNavigation={true}>
        <div className="flex h-[calc(100vh-6rem)] items-center justify-center">
          <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
          <p className="ml-3">Loading exam...</p>
        </div>
      </MainLayout>
    );
  }

  // Countdown UI
  if (showCountdown) {
    return (
      <MainLayout requiredRole="student" hideNavigation={true}>
        <div className="flex flex-col h-screen items-center justify-center bg-gradient-to-b from-blue-50 to-blue-100">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-6">Your Exam is About to Begin</h1>
            <div className="flex flex-col items-center">
              <div className="w-36 h-36 rounded-full flex items-center justify-center bg-primary text-white text-7xl font-bold mb-8 animate-pulse">
                {countdownValue}
              </div>
              <p className="text-xl">Please ensure you have no distractions</p>
              <p className="text-lg text-muted-foreground mt-2">
                Don't exit fullscreen or navigate away from this page
              </p>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Current question
  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div ref={fullscreenRef} className="min-h-screen bg-gray-50">
      <MainLayout requiredRole="student" hideNavigation={true}>
        <div className="container mx-auto p-4">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between bg-white p-4 rounded-lg shadow">
            <div>
              <h1 className="text-3xl font-heading font-bold mb-1">Exam in Progress</h1>
              <p className="text-muted-foreground">
                Question {currentQuestionIndex + 1} of {totalQuestions}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-muted p-2 rounded-md">
                <Clock className="h-5 w-5" />
                <span className="font-mono font-bold">
                  Time Remaining: {formatTime(remainingTime)}
                </span>
              </div>
              <Button variant="outline" size="icon" onClick={toggleFullscreen}>
                {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Question navigation */}
          <div className="mb-6 overflow-x-auto bg-white p-4 rounded-lg shadow">
            <p className="mb-2 text-sm text-muted-foreground">Navigate to any question:</p>
            <div className="flex space-x-2 min-w-max">
              {Array.from({ length: totalQuestions }, (_, i) => (
                <Button
                  key={i}
                  variant={currentQuestionIndex === i ? 'default' : answers[questions[i]?._id] ? 'outline' : 'ghost'}
                  className={`w-10 h-10 p-0 ${answers[questions[i]?._id] ? 'border-green-500 bg-green-50' : 'border-gray-300'} ${currentQuestionIndex === i ? 'ring-2 ring-offset-2' : ''}`}
                  onClick={() => goToQuestion(i)}
                >
                  {i + 1}
                </Button>
              ))}
            </div>
          </div>

          {/* Warning alert */}
          {showWarning && (
            <Alert variant="destructive" className="mb-6 animate-pulse">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Warning</AlertTitle>
              <AlertDescription>
                Less than 1 minute remaining! Your exam will be submitted automatically when time expires.
              </AlertDescription>
            </Alert>
          )}

          {/* Question card */}
          {currentQuestion ? (
            <Card className="mb-6 shadow-lg border-t-4 border-t-primary">
              <CardHeader>
                <CardTitle className="flex justify-between">
                  <span>Question {currentQuestionIndex + 1}</span>
                  <span className="text-sm font-normal text-muted-foreground">
                    {answers[currentQuestion._id] ? 'Answered' : 'Not answered'}
                  </span>
                </CardTitle>
                <p className="text-lg font-medium">{currentQuestion.text}</p>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={answers[currentQuestion._id] || ''}
                  onValueChange={handleAnswerChange}
                  className="space-y-4"
                >
                  {currentQuestion.options.map((option, index) => (
                    <div
                      key={index}
                      className={`flex items-center space-x-2 border p-3 rounded-md hover:bg-muted transition-colors ${answers[currentQuestion._id] === option ? 'bg-blue-50 border-blue-300' : ''}`}
                    >
                      <RadioGroupItem
                        value={option}
                        id={`option-${currentQuestionIndex}-${index}`}
                      />
                      <Label
                        htmlFor={`option-${currentQuestionIndex}-${index}`}
                        className="flex-grow cursor-pointer"
                      >
                        {option}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </CardContent>
              <CardFooter className="flex justify-between border-t pt-4">
                <div>
                  <Button
                    variant="outline"
                    onClick={handlePrevQuestion}
                    disabled={currentQuestionIndex === 0}
                  >
                    Previous
                  </Button>
                </div>
                <div className="flex space-x-2">
                  <Button
                    onClick={handleSubmitAnswer}
                    disabled={!answers[currentQuestion._id]}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Save Answer
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleNextQuestion}
                    disabled={currentQuestionIndex === totalQuestions - 1}
                  >
                    Next
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ) : (
            <Card>
              <CardContent>
                <p>Loading question...</p>
              </CardContent>
            </Card>
          )}

          {/* Finish button */}
          <div className="flex justify-center">
            <Button
              variant="destructive"
              onClick={() => setShowLeaveWarning(true)}
              className="px-8"
            >
              Finish Exam
            </Button>
          </div>
        </div>

        {/* Leave warning dialog */}
        <Dialog open={showLeaveWarning} onOpenChange={setShowLeaveWarning}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center text-red-600">
                <AlertTriangle className="h-5 w-5 mr-2" />
                Warning: Finishing Exam
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to finish your exam? Once finished, you cannot return.
                {Object.keys(answers).length < totalQuestions && (
                  <p className="text-red-500 mt-2">
                    You have only answered {Object.keys(answers).length} out of {totalQuestions} questions.
                  </p>
                )}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex justify-between sm:justify-between">
              <Button
                variant="outline"
                onClick={() => setShowLeaveWarning(false)}
              >
                Return to Exam
              </Button>
              <Button
                variant="destructive"
                onClick={handleFinishExam}
              >
                Finish Exam Now
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </MainLayout>
    </div>
  );
};

export default TakeExam;