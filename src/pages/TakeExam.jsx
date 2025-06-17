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
// import { AlertCircle, Clock, Maximize, Minimize, AlertTriangle, BookmarkIcon, Eye } from 'lucide-react';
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
// import {
//   Sheet,
//   SheetContent,
//   SheetHeader,
//   SheetTitle,
//   SheetTrigger,
// } from '@/components/ui/sheet';
// import studentService from '@/lib/studentService';

// const TakeExam = () => {
//   const { examScheduleId } = useParams();
//   const { user } = useAuth();
//   const navigate = useNavigate();
//   const { toast } = useToast();

//   // State variables
//   const [attempt, setAttempt] = useState(null);
//   const [questions, setQuestions] = useState([]);
//   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
//   const [answers, setAnswers] = useState({}); // Now handles sub-question answers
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
  
//   // New state for marked for review
//   const [markedForReview, setMarkedForReview] = useState(new Set());
//   const [showReviewSheet, setShowReviewSheet] = useState(false);
//   const [markedQuestions, setMarkedQuestions] = useState([]);

//   // Refs
//   const fullscreenRef = useRef(null);

//   // Start exam or load existing attempt
//   const startExam = async () => {
//     setIsLoading(true);
//     try {
//       const data = await studentService.getStudentByUserId(user._id);
//       const userId = data._id;
//       console.log('Starting exam with scheduleId:', examScheduleId, 'userId:', userId);
//       const response = await examService.startExam(examScheduleId, { studentId: userId });
//       console.log('Start exam response:', response);
//       setAttempt(response.attempt._id);
//       await loadAllQuestions(response.attempt._id);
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
//       console.log('Loading questions for attemptId:', attemptId);
//       const firstQuestion = await examService.getQuestionByIndex(attemptId, 0);
//       console.log('First question response:', firstQuestion);
//       if (firstQuestion.finished) {
//         console.log('Exam finished, redirecting to results');
//         handleFinishExam();
//         return;
//       }
//       setTotalQuestions(firstQuestion.totalQuestions);
//       setRemainingTime(firstQuestion.remainingTime);
      
//       // Initialize marked for review from first question response
//       if (firstQuestion.markedForReviewCount) {
//         await loadMarkedForReviewQuestions(attemptId);
//       }
      
//       const allQuestions = Array(firstQuestion.totalQuestions).fill(null);
//       const newAnswers = {};
//       const newMarkedForReview = new Set();
      
//       for (let i = 0; i < firstQuestion.totalQuestions; i++) {
//         console.log(`Fetching question index ${i} for attemptId: ${attemptId}`);
//         try {
//           const questionData = await examService.getQuestionByIndex(attemptId, i);
//           console.log(`Question ${i} data:`, questionData);
//           if (questionData.finished) {
//             console.log('Exam finished at question index:', i);
//             handleFinishExam();
//             return;
//           }
//           allQuestions[i] = questionData.question;
          
//           // Track marked for review status
//           if (questionData.isMarkedForReview) {
//             newMarkedForReview.add(questionData.question._id);
//           }
          
//           if (questionData.question.subQuestions && questionData.question.subQuestions.length > 0) {
//             questionData.question.subQuestions.forEach((subQuestion) => {
//               if (subQuestion.userAnswer) {
//                 newAnswers[subQuestion._id] = subQuestion.userAnswer;
//               }
//             });
//           } else {
//             if (questionData.userAnswer) {
//               newAnswers[questionData.question._id] = questionData.userAnswer;
//             }
//           }
//         } catch (error) {
//           console.error(`Failed to fetch question index ${i}:`, error.response?.data || error.message);
//           throw error;
//         }
//       }
//       setQuestions(allQuestions);
//       setAnswers(newAnswers);
//       setMarkedForReview(newMarkedForReview);
//       setCurrentQuestionIndex(0);
//     } catch (error) {
//       console.error('Error loading questions:', error.response?.data || error.message);
//       toast({
//         title: 'Error',
//         description: error.response?.data?.message || 'Failed to load exam questions',
//         variant: 'destructive',
//       });
//       navigate('/student-exams');
//     }
//   };

//   // Load marked for review questions
//   const loadMarkedForReviewQuestions = async (attemptId) => {
//     try {
//       const response = await examService.getMarkedForReviewQuestions(attemptId);
//       setMarkedQuestions(response.markedQuestions);
//       const markedSet = new Set(response.markedQuestions.map(q => q.questionId));
//       setMarkedForReview(markedSet);
//     } catch (error) {
//       console.error('Error loading marked questions:', error);
//     }
//   };

//   // Toggle mark for review
//   const handleMarkForReview = async (questionId, markForReview) => {
//     if (!attempt) return;
    
//     try {
//       const response = await examService.markForReview(attempt, {
//         questionId,
//         markForReview
//       });
      
//       if (response.success) {
//         const newMarkedForReview = new Set(markedForReview);
//         if (markForReview) {
//           newMarkedForReview.add(questionId);
//         } else {
//           newMarkedForReview.delete(questionId);
//         }
//         setMarkedForReview(newMarkedForReview);
        
//         // Refresh marked questions list
//         await loadMarkedForReviewQuestions(attempt);
        
//         toast({
//           title: 'Success',
//           description: response.message,
//           variant: 'default',
//         });
//       }
//     } catch (error) {
//       console.error('Error marking question for review:', error);
//       toast({
//         title: 'Error',
//         description: 'Failed to mark question for review',
//         variant: 'destructive',
//       });
//     }
//   };

//   // Submit answers for the current question (handles both single and comprehensive questions)
//   const handleSubmitAnswer = async () => {
//     if (!attempt || !questions[currentQuestionIndex]) return;
//     const currentQuestion = questions[currentQuestionIndex];

//     if (currentQuestion.subQuestions && currentQuestion.subQuestions.length > 0) {
//       // For comprehensive questions, check if all sub-questions are answered
//       const allAnswered = currentQuestion.subQuestions.every((subQuestion) => answers[subQuestion._id]);
//       if (!allAnswered) {
//         toast({
//           title: 'Incomplete Answers',
//           description: 'Please answer all sub-questions before submitting.',
//           variant: 'destructive',
//         });
//         return;
//       }
//       try {
//         for (const subQuestion of currentQuestion.subQuestions) {
//           const subQuestionId = subQuestion._id;
//           const answer = answers[subQuestionId];
//           console.log('Submitting sub-question answer:', { questionId: currentQuestion._id, subQuestionId, answer });
//           await examService.submitAnswer(attempt, {
//             questionId: currentQuestion._id,
//             subQuestionId,
//             answer,
//           });
//         }
//         toast({
//           title: 'Answers Saved',
//           description: `Answers for question ${currentQuestionIndex + 1} saved.`,
//           variant: 'default',
//         });
//         if (currentQuestionIndex < totalQuestions - 1) {
//           handleNextQuestion();
//         }
//       } catch (error) {
//         console.error('Error submitting sub-question answers:', error.response?.data || error.message);
//         toast({
//           title: 'Error',
//           description: 'Failed to submit answers',
//           variant: 'destructive',
//         });
//       }
//     } else {
//       // For single questions
//       const currentAnswer = answers[currentQuestion._id];
//       if (!currentAnswer) {
//         toast({
//           title: 'No Answer Selected',
//           description: 'Please select an answer before submitting.',
//           variant: 'destructive',
//         });
//         return;
//       }
//       try {
//         console.log('Submitting answer:', {
//           questionId: currentQuestion._id,
//           answer: currentAnswer,
//         });
//         await examService.submitAnswer(attempt, {
//           questionId: currentQuestion._id,
//           answer: currentAnswer,
//         });
//         toast({
//           title: 'Answer Saved',
//           description: `Answer for question ${currentQuestionIndex + 1} saved.`,
//           variant: 'default',
//         });
//         if (currentQuestionIndex < totalQuestions - 1) {
//           handleNextQuestion();
//         }
//       } catch (error) {
//         console.error('Error submitting answer:', error.response?.data || error.message);
//         toast({
//           title: 'Error',
//           description: 'Failed to submit answer',
//           variant: 'destructive',
//         });
//       }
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
//       setShowReviewSheet(false); // Close review sheet when navigating
//     }
//   };

//   // Finish the exam
//   const handleFinishExam = async () => {
//     if (!attempt) return;
//     try {
//       console.log('Finishing exam for attemptId:', attempt);
//       const results = await examService.finishExam(attempt);
//       console.log('Finish exam results:', results);
//       setExamFinished(true);
//       if (document.fullscreenElement) {
//         await document.exitFullscreen();
//       }
//       navigate(`/exam-attempts/${attempt}/results`);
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

//   // Update selected answer (handles both single and sub-questions)
//   const handleAnswerChange = (questionId, subQuestionId, value) => {
//     if (subQuestionId) {
//       setAnswers({
//         ...answers,
//         [subQuestionId]: value,
//       });
//     } else {
//       setAnswers({
//         ...answers,
//         [questionId]: value,
//       });
//     }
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

//   // Check if all sub-questions are answered (for navigation button styling)
//   const areAllSubQuestionsAnswered = (question) => {
//     if (!question.subQuestions || question.subQuestions.length === 0) {
//       return answers[question._id];
//     }
//     return question.subQuestions.every((subQuestion) => answers[subQuestion._id]);
//   };

//   // Get question status for styling
//   const getQuestionStatus = (question, index) => {
//     const isAnswered = areAllSubQuestionsAnswered(question);
//     const isMarked = markedForReview.has(question._id);
//     const isCurrent = currentQuestionIndex === index;
    
//     if (isCurrent) return 'current';
//     if (isMarked && isAnswered) return 'marked-answered';
//     if (isMarked) return 'marked';
//     if (isAnswered) return 'answered';
//     return 'unanswered';
//   };

//   // Get button styling based on status
//   const getQuestionButtonClass = (status) => {
//     const baseClass = 'w-10 h-10 p-0 relative';
//     switch (status) {
//       case 'current':
//         return `${baseClass} bg-primary text-white ring-2 ring-offset-2`;
//       case 'marked-answered':
//         return `${baseClass} bg-orange-100 border-orange-500 text-orange-700`;
//       case 'marked':
//         return `${baseClass} bg-yellow-100 border-yellow-500 text-yellow-700`;
//       case 'answered':
//         return `${baseClass} bg-green-100 border-green-500 text-green-700`;
//       default:
//         return `${baseClass} bg-gray-100 border-gray-300 text-gray-700`;
//     }
//   };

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
              
//               {/* Review Sheet Trigger */}
//               <Sheet open={showReviewSheet} onOpenChange={setShowReviewSheet}>
//                 <SheetTrigger asChild>
//                   <Button variant="outline" className="relative">
//                     <Eye className="h-4 w-4 mr-2" />
//                     Review ({markedForReview.size})
//                     {markedForReview.size > 0 && (
//                       <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
//                         {markedForReview.size}
//                       </span>
//                     )}
//                   </Button>
//                 </SheetTrigger>
//                 <SheetContent>
//                   <SheetHeader>
//                     <SheetTitle>Questions Marked for Review</SheetTitle>
//                   </SheetHeader>
//                   <div className="mt-6 space-y-4">
//                     {markedQuestions.length === 0 ? (
//                       <p className="text-muted-foreground text-center py-8">
//                         No questions marked for review yet
//                       </p>
//                     ) : (
//                       markedQuestions.map((markedQ) => (
//                         <div
//                           key={markedQ.questionId}
//                           className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
//                           onClick={() => goToQuestion(markedQ.questionNumber - 1)}
//                         >
//                           <div className="flex justify-between items-start mb-2">
//                             <span className="font-medium text-sm">
//                               Question {markedQ.questionNumber}
//                             </span>
//                             <span className={`text-xs px-2 py-1 rounded-full ${
//                               markedQ.isAnswered 
//                                 ? 'bg-green-100 text-green-700' 
//                                 : 'bg-red-100 text-red-700'
//                             }`}>
//                               {markedQ.isAnswered ? 'Answered' : 'Not Answered'}
//                             </span>
//                           </div>
//                           <p className="text-sm text-gray-600 line-clamp-2">
//                             {markedQ.text}
//                           </p>
//                         </div>
//                       ))
//                     )}
//                   </div>
//                 </SheetContent>
//               </Sheet>
              
//               <Button variant="outline" size="icon" onClick={toggleFullscreen}>
//                 {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
//               </Button>
//             </div>
//           </div>

//           {/* Legend */}
//           <div className="mb-4 bg-white p-3 rounded-lg shadow">
//             <div className="flex flex-wrap gap-4 text-sm">
//               <div className="flex items-center gap-2">
//                 <div className="w-4 h-4 bg-green-100 border border-green-500 rounded"></div>
//                 <span>Answered</span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <div className="w-4 h-4 bg-yellow-100 border border-yellow-500 rounded"></div>
//                 <span>Marked for Review</span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <div className="w-4 h-4 bg-orange-100 border border-orange-500 rounded"></div>
//                 <span>Marked & Answered</span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <div className="w-4 h-4 bg-gray-100 border border-gray-300 rounded"></div>
//                 <span>Not Answered</span>
//               </div>
//             </div>
//           </div>

//           {/* Question navigation */}
//           <div className="mb-6 overflow-x-auto bg-white p-4 rounded-lg shadow">
//             <p className="mb-2 text-sm text-muted-foreground">Navigate to any question:</p>
//             <div className="flex space-x-2 min-w-max">
//               {Array.from({ length: totalQuestions }, (_, i) => {
//                 const question = questions[i];
//                 if (!question) return null;
                
//                 const status = getQuestionStatus(question, i);
//                 const isMarked = markedForReview.has(question._id);
                
//                 return (
//                   <Button
//                     key={i}
//                     variant="outline"
//                     className={getQuestionButtonClass(status)}
//                     onClick={() => goToQuestion(i)}
//                   >
//                     {i + 1}
//                     {isMarked && (
//                       <BookmarkIcon className="absolute -top-1 -right-1 h-3 w-3 text-orange-500 fill-current" />
//                     )}
//                   </Button>
//                 );
//               })}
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
//                 <CardTitle className="flex justify-between items-center">
//                   <span>Question {currentQuestionIndex + 1}</span>
//                   <div className="flex items-center gap-2">
//                     <span className="text-sm font-normal text-muted-foreground">
//                       {areAllSubQuestionsAnswered(currentQuestion) ? 'Answered' : 'Not answered'}
//                     </span>
//                     {markedForReview.has(currentQuestion._id) && (
//                       <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full flex items-center gap-1">
//                         <BookmarkIcon className="h-3 w-3 fill-current" />
//                         Marked for Review
//                       </span>
//                     )}
//                   </div>
//                 </CardTitle>
//                 <p className="text-lg font-medium">{currentQuestion.text}</p>
//               </CardHeader>
//               <CardContent>
//                 {currentQuestion.subQuestions && currentQuestion.subQuestions.length > 0 ? (
//                   currentQuestion.subQuestions.map((subQuestion, subIndex) => (
//                     <div key={subQuestion._id} className="mt-6 border-t pt-4">
//                       <h3 className="text-md font-medium mb-4">
//                         Sub-Question {subIndex + 1}: {subQuestion.text}
//                       </h3>
//                       <RadioGroup
//                         value={answers[subQuestion._id] || ''}
//                         onValueChange={(value) => handleAnswerChange(currentQuestion._id, subQuestion._id, value)}
//                         className="space-y-4"
//                       >
//                         {subQuestion.options.map((option, optIndex) => (
//                           <div
//                             key={optIndex}
//                             className={`flex items-center space-x-2 border p-3 rounded-md hover:bg-muted transition-colors ${answers[subQuestion._id] === option ? 'bg-blue-50 border-blue-300' : ''}`}
//                           >
//                             <RadioGroupItem
//                               value={option}
//                               id={`sub-option-${subIndex}-${optIndex}`}
//                             />
//                             <Label
//                               htmlFor={`sub-option-${subIndex}-${optIndex}`}
//                               className="flex-grow cursor-pointer"
//                             >
//                               {option}
//                             </Label>
//                           </div>
//                         ))}
//                       </RadioGroup>
//                     </div>
//                   ))
//                 ) : (
//                   <RadioGroup
//                     value={answers[currentQuestion._id] || ''}
//                     onValueChange={(value) => handleAnswerChange(currentQuestion._id, null, value)}
//                     className="space-y-4"
//                   >
//                     {currentQuestion?.options?.map((option, index) => (
//                       <div
//                         key={index}
//                         className={`flex items-center space-x-2 border p-3 rounded-md hover:bg-muted transition-colors ${answers[currentQuestion._id] === option ? 'bg-blue-50 border-blue-300' : ''}`}
//                       >
//                         <RadioGroupItem
//                           value={option}
//                           id={`option-${currentQuestionIndex}-${index}`}
//                         />
//                         <Label
//                           htmlFor={`option-${currentQuestionIndex}-${index}`}
//                           className="flex-grow cursor-pointer"
//                         >
//                           {option}
//                         </Label>
//                       </div>
//                     ))}
//                   </RadioGroup>
//                 )}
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
//                   {/* Mark for Review Button */}
//                   <Button
//                     variant={markedForReview.has(currentQuestion._id) ? "destructive" : "secondary"}
//                     onClick={() => handleMarkForReview(
//                       currentQuestion._id, 
//                       !markedForReview.has(currentQuestion._id)
//                     )}
//                     className="flex items-center gap-2"
//                   >
//                     <BookmarkIcon className={`h-4 w-4 ${markedForReview.has(currentQuestion._id) ? 'fill-current' : ''}`} />
//                     {markedForReview.has(currentQuestion._id) ? 'Unmark' : 'Mark for Review'}
//                   </Button>

//                   <Button
//                     onClick={handleSubmitAnswer}
//                     disabled={currentQuestion.subQuestions && currentQuestion.subQuestions.length > 0 ? !currentQuestion.subQuestions.every((sq) => answers[sq._id]) : !answers[currentQuestion._id]}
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
import { AlertCircle, Clock, Maximize, Minimize, AlertTriangle, BookmarkIcon, Eye } from 'lucide-react';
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
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import studentService from '@/lib/studentService';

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
  const [questionsLoaded, setQuestionsLoaded] = useState(false); // New state to track loading
  const [remainingTime, setRemainingTime] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [examFinished, setExamFinished] = useState(false);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCountdown, setShowCountdown] = useState(false); // Start as false
  const [countdownValue, setCountdownValue] = useState(3);
  const [showLeaveWarning, setShowLeaveWarning] = useState(false);
  const [examStarted, setExamStarted] = useState(false);
  
  // State for marked for review
  const [markedForReview, setMarkedForReview] = useState(new Set());
  const [showReviewSheet, setShowReviewSheet] = useState(false);
  const [markedQuestions, setMarkedQuestions] = useState([]);

  // Refs
  const fullscreenRef = useRef(null);

  // Initialize exam - single entry point for all loading
  const initializeExam = async () => {
    setIsLoading(true);
    try {
      const data = await studentService.getStudentByUserId(user._id);
      const userId = data._id;
      console.log('Initializing exam with scheduleId:', examScheduleId, 'userId:', userId);
      
      // Start exam and get attempt
      const response = await examService.startExam(examScheduleId, { studentId: userId });
      console.log('Start exam response:', response);
      setAttempt(response.attempt._id);
      
      // Load all questions immediately after getting attempt
      await loadAllQuestions(response.attempt._id);
      
      // Mark questions as loaded and show countdown
      setQuestionsLoaded(true);
      setShowCountdown(true);
      
      // Start countdown timer
      startCountdownTimer();
      
    } catch (error) {
      console.error('Error initializing exam:', error.response?.data || error.message);
      handleExamError(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Start countdown timer
  const startCountdownTimer = () => {
    const countdownInterval = setInterval(() => {
      setCountdownValue((prev) => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          // Transition to exam start
          setShowCountdown(false);
          setExamStarted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Load all questions - called only once
  const loadAllQuestions = async (attemptId) => {
    try {
      console.log('Loading questions for attemptId:', attemptId);
      const firstQuestion = await examService.getQuestionByIndex(attemptId, 0);
      console.log('First question response:', firstQuestion);
      
      if (firstQuestion.finished) {
        console.log('Exam finished, redirecting to results');
        handleFinishExam();
        return;
      }
      
      setTotalQuestions(firstQuestion.totalQuestions);
      setRemainingTime(firstQuestion.remainingTime);
      
      // Initialize marked for review from first question response
      if (firstQuestion.markedForReviewCount) {
        await loadMarkedForReviewQuestions(attemptId);
      }
      
      const allQuestions = Array(firstQuestion.totalQuestions).fill(null);
      const newAnswers = {};
      const newMarkedForReview = new Set();
      
      // Load all questions in parallel for better performance
      const questionPromises = Array.from({ length: firstQuestion.totalQuestions }, (_, i) => 
        examService.getQuestionByIndex(attemptId, i)
      );
      
      const questionResponses = await Promise.all(questionPromises);
      
      questionResponses.forEach((questionData, i) => {
        console.log(`Question ${i} data:`, questionData);
        
        if (questionData.finished) {
          console.log('Exam finished at question index:', i);
          handleFinishExam();
          return;
        }
        
        allQuestions[i] = questionData.question;
        
        // Track marked for review status
        if (questionData.isMarkedForReview) {
          newMarkedForReview.add(questionData.question._id);
        }
        
        // Process answers
        if (questionData.question.subQuestions && questionData.question.subQuestions.length > 0) {
          questionData.question.subQuestions.forEach((subQuestion) => {
            if (subQuestion.userAnswer) {
              newAnswers[subQuestion._id] = subQuestion.userAnswer;
            }
          });
        } else {
          if (questionData.userAnswer) {
            newAnswers[questionData.question._id] = questionData.userAnswer;
          }
        }
      });
      
      setQuestions(allQuestions);
      setAnswers(newAnswers);
      setMarkedForReview(newMarkedForReview);
      setCurrentQuestionIndex(0);
      
      console.log('All questions loaded successfully');
      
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

  // Handle exam errors
  const handleExamError = (error) => {
    if (error.response?.status === 403 && error.response?.data?.message === 'You have already completed this exam') {
      toast({
        title: 'Exam Completed',
        description: 'You have already completed this exam.',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to start exam',
        variant: 'destructive',
      });
    }
    navigate('/student-exams');
  };

  // Load marked for review questions
  const loadMarkedForReviewQuestions = async (attemptId) => {
    try {
      const response = await examService.getMarkedForReviewQuestions(attemptId);
      setMarkedQuestions(response.markedQuestions);
      const markedSet = new Set(response.markedQuestions.map(q => q.questionId));
      setMarkedForReview(markedSet);
    } catch (error) {
      console.error('Error loading marked questions:', error);
    }
  };

  // Toggle mark for review
  const handleMarkForReview = async (questionId, markForReview) => {
    if (!attempt) return;
    
    try {
      const response = await examService.markForReview(attempt, {
        questionId,
        markForReview
      });
      
      if (response.success) {
        const newMarkedForReview = new Set(markedForReview);
        if (markForReview) {
          newMarkedForReview.add(questionId);
        } else {
          newMarkedForReview.delete(questionId);
        }
        setMarkedForReview(newMarkedForReview);
        
        // Refresh marked questions list
        await loadMarkedForReviewQuestions(attempt);
        
        toast({
          title: 'Success',
          description: response.message,
          variant: 'default',
        });
      }
    } catch (error) {
      console.error('Error marking question for review:', error);
      toast({
        title: 'Error',
        description: 'Failed to mark question for review',
        variant: 'destructive',
      });
    }
  };

  // Submit answers for the current question
  const handleSubmitAnswer = async () => {
    if (!attempt || !questions[currentQuestionIndex]) return;
    const currentQuestion = questions[currentQuestionIndex];

    if (currentQuestion.subQuestions && currentQuestion.subQuestions.length > 0) {
      // For comprehensive questions
      const allAnswered = currentQuestion.subQuestions.every((subQuestion) => answers[subQuestion._id]);
      if (!allAnswered) {
        toast({
          title: 'Incomplete Answers',
          description: 'Please answer all sub-questions before submitting.',
          variant: 'destructive',
        });
        return;
      }
      try {
        for (const subQuestion of currentQuestion.subQuestions) {
          const subQuestionId = subQuestion._id;
          const answer = answers[subQuestionId];
          console.log('Submitting sub-question answer:', { questionId: currentQuestion._id, subQuestionId, answer });
          await examService.submitAnswer(attempt, {
            questionId: currentQuestion._id,
            subQuestionId,
            answer,
          });
        }
        toast({
          title: 'Answers Saved',
          description: `Answers for question ${currentQuestionIndex + 1} saved.`,
          variant: 'default',
        });
        if (currentQuestionIndex < totalQuestions - 1) {
          handleNextQuestion();
        }
      } catch (error) {
        console.error('Error submitting sub-question answers:', error.response?.data || error.message);
        toast({
          title: 'Error',
          description: 'Failed to submit answers',
          variant: 'destructive',
        });
      }
    } else {
      // For single questions
      const currentAnswer = answers[currentQuestion._id];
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
          questionId: currentQuestion._id,
          answer: currentAnswer,
        });
        await examService.submitAnswer(attempt, {
          questionId: currentQuestion._id,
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
      setShowReviewSheet(false);
    }
  };

  // Finish the exam
  const handleFinishExam = async () => {
    if (!attempt) return;
    try {
      console.log('Finishing exam for attemptId:', attempt);
      const results = await examService.finishExam(attempt);
      console.log('Finish exam results:', results);
      setExamFinished(true);
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
      navigate(`/exam-attempts/${attempt}/results`);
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
  const handleAnswerChange = (questionId, subQuestionId, value) => {
    if (subQuestionId) {
      setAnswers({
        ...answers,
        [subQuestionId]: value,
      });
    } else {
      setAnswers({
        ...answers,
        [questionId]: value,
      });
    }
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

  // Event handlers
  const handleBeforeUnload = (e) => {
    if (!examFinished && examStarted) {
      e.preventDefault();
      e.returnValue = '';
    }
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'hidden' && examStarted && !examFinished) {
      setShowLeaveWarning(true);
    }
  };

  const handleFullscreenChange = () => {
    setIsFullscreen(!!document.fullscreenElement);
    if (!document.fullscreenElement && examStarted && !examFinished) {
      setShowLeaveWarning(true);
    }
  };

  // Mount effect - single initialization
  useEffect(() => {
    if (user) {
      initializeExam(); // Single call to initialize everything
    }
    
    // Event listeners
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [user]);

  // Fullscreen effect - only when exam starts
  useEffect(() => {
    if (examStarted && !isFullscreen) {
      toggleFullscreen();
    }
  }, [examStarted]);

  // Timer effect
  useEffect(() => {
    if (!attempt || remainingTime <= 0 || examFinished || !examStarted) return;
    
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
  }, [attempt, remainingTime, examFinished, examStarted]);

  // Loading UI - shown while initializing
  if (isLoading || !questionsLoaded) {
    return (
      <MainLayout requiredRole="student" hideNavigation={true}>
        <div className="flex h-[calc(100vh-6rem)] items-center justify-center">
          <div className="text-center">
            <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-lg">Preparing your exam...</p>
            <p className="text-sm text-muted-foreground mt-2">Loading questions and initializing</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Countdown UI - shown after questions are loaded
  if (showCountdown) {
    return (
      <MainLayout requiredRole="student" hideNavigation={true}>
        <div className="flex flex-col h-screen items-center justify-center bg-gradient-to-b from-blue-50 to-blue-100">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-6">Your Exam is Ready to Begin</h1>
            <div className="flex flex-col items-center">
              <div className="w-36 h-36 rounded-full flex items-center justify-center bg-primary text-white text-7xl font-bold mb-8 animate-pulse">
                {countdownValue}
              </div>
              <p className="text-xl">Get ready! {totalQuestions} questions are loaded</p>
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

  // Check if all sub-questions are answered
  const areAllSubQuestionsAnswered = (question) => {
    if (!question.subQuestions || question.subQuestions.length === 0) {
      return answers[question._id];
    }
    return question.subQuestions.every((subQuestion) => answers[subQuestion._id]);
  };

  // Get question status for styling
  const getQuestionStatus = (question, index) => {
    const isAnswered = areAllSubQuestionsAnswered(question);
    const isMarked = markedForReview.has(question._id);
    const isCurrent = currentQuestionIndex === index;
    
    if (isCurrent) return 'current';
    if (isMarked && isAnswered) return 'marked-answered';
    if (isMarked) return 'marked';
    if (isAnswered) return 'answered';
    return 'unanswered';
  };

  // Get button styling based on status
  const getQuestionButtonClass = (status) => {
    const baseClass = 'w-10 h-10 p-0 relative';
    switch (status) {
      case 'current':
        return `${baseClass} bg-primary text-white ring-2 ring-offset-2`;
      case 'marked-answered':
        return `${baseClass} bg-orange-100 border-orange-500 text-orange-700`;
      case 'marked':
        return `${baseClass} bg-yellow-100 border-yellow-500 text-yellow-700`;
      case 'answered':
        return `${baseClass} bg-green-100 border-green-500 text-green-700`;
      default:
        return `${baseClass} bg-gray-100 border-gray-300 text-gray-700`;
    }
  };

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
              
              {/* Review Sheet */}
              <Sheet open={showReviewSheet} onOpenChange={setShowReviewSheet}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="relative">
                    <Eye className="h-4 w-4 mr-2" />
                    Review ({markedForReview.size})
                    {markedForReview.size > 0 && (
                      <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {markedForReview.size}
                      </span>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Questions Marked for Review</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 space-y-4">
                    {markedQuestions.length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">
                        No questions marked for review yet
                      </p>
                    ) : (
                      markedQuestions.map((markedQ) => (
                        <div
                          key={markedQ.questionId}
                          className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                          onClick={() => goToQuestion(markedQ.questionNumber - 1)}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-medium text-sm">
                              Question {markedQ.questionNumber}
                            </span>
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              markedQ.isAnswered 
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-red-100 text-red-700'
                            }`}>
                              {markedQ.isAnswered ? 'Answered' : 'Not Answered'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {markedQ.text}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </SheetContent>
              </Sheet>
              
              <Button variant="outline" size="icon" onClick={toggleFullscreen}>
                {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Legend */}
          <div className="mb-4 bg-white p-3 rounded-lg shadow">
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-100 border border-green-500 rounded"></div>
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-yellow-100 border border-yellow-500 rounded"></div>
                <span>Marked for Review</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-orange-100 border border-orange-500 rounded"></div>
                <span>Marked & Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-100 border border-gray-300 rounded"></div>
                <span>Not Answered</span>
              </div>
            </div>
          </div>

          {/* Question navigation */}
          <div className="mb-6 overflow-x-auto bg-white p-4 rounded-lg shadow">
            <p className="mb-2 text-sm text-muted-foreground">Navigate to any question:</p>
            <div className="flex space-x-2 min-w-max">
              {Array.from({ length: totalQuestions }, (_, i) => {
                const question = questions[i];
                if (!question) return null;
                
                const status = getQuestionStatus(question, i);
                const isMarked = markedForReview.has(question._id);
                
                return (
                  <Button
                    key={i}
                    variant="outline"
                    className={getQuestionButtonClass(status)}
                    onClick={() => goToQuestion(i)}
                  >
                    {i + 1}
                    {isMarked && (
                      <BookmarkIcon className="absolute -top-1 -right-1 h-3 w-3 text-orange-500 fill-current" />
                    )}
                  </Button>
                );
              })}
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
                <CardTitle className="flex justify-between items-center">
                  <span>Question {currentQuestionIndex + 1}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-normal text-muted-foreground">
                      {areAllSubQuestionsAnswered(currentQuestion) ? 'Answered' : 'Not answered'}
                    </span>
                    {markedForReview.has(currentQuestion._id) && (
                      <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full flex items-center gap-1">
                        <BookmarkIcon className="h-3 w-3 fill-current" />
                        Marked for Review
                      </span>
                    )}
                  </div>
                </CardTitle>
                <p className="text-lg font-medium">{currentQuestion.text}</p>
              </CardHeader>
              <CardContent>
                {currentQuestion.subQuestions && currentQuestion.subQuestions.length > 0 ? (
                  currentQuestion.subQuestions.map((subQuestion, subIndex) => (
                    <div key={subQuestion._id} className="mt-6 border-t pt-4">
                      <h3 className="text-md font-medium mb-4">
                        Sub-Question {subIndex + 1}: {subQuestion.text}
                      </h3>
                      <RadioGroup
                        value={answers[subQuestion._id] || ''}
                        onValueChange={(value) => handleAnswerChange(currentQuestion._id, subQuestion._id, value)}
                        className="space-y-4"
                      >
                        {subQuestion.options.map((option, optIndex) => (
                          <div
                            key={optIndex}
                            className={`flex items-center space-x-2 border p-3 rounded-md hover:bg-muted transition-colors ${answers[subQuestion._id] === option ? 'bg-blue-50 border-blue-300' : ''}`}
                          >
                            <RadioGroupItem
                              value={option}
                              id={`sub-option-${subIndex}-${optIndex}`}
                            />
                            <Label
                              htmlFor={`sub-option-${subIndex}-${optIndex}`}
                              className="flex-grow cursor-pointer"
                            >
                              {option}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  ))
                ) : (
                  <RadioGroup
                    value={answers[currentQuestion._id] || ''}
                    onValueChange={(value) => handleAnswerChange(currentQuestion._id, null, value)}
                    className="space-y-4"
                  >
                    {currentQuestion?.options?.map((option, index) => (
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
                )}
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
                  {/* Mark for Review Button */}
                  <Button
                    variant={markedForReview.has(currentQuestion._id) ? "destructive" : "secondary"}
                    onClick={() => handleMarkForReview(
                      currentQuestion._id, 
                      !markedForReview.has(currentQuestion._id)
                    )}
                    className="flex items-center gap-2"
                  >
                    <BookmarkIcon className={`h-4 w-4 ${markedForReview.has(currentQuestion._id) ? 'fill-current' : ''}`} />
                    {markedForReview.has(currentQuestion._id) ? 'Unmark' : 'Mark for Review'}
                  </Button>

                  <Button
                    onClick={handleSubmitAnswer}
                    disabled={currentQuestion.subQuestions && currentQuestion.subQuestions.length > 0 ? !currentQuestion.subQuestions.every((sq) => answers[sq._id]) : !answers[currentQuestion._id]}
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