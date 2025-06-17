// // ExamResults.jsx
// import React, { useState, useEffect } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import MainLayout from '@/components/layout/MainLayout';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { CheckCircle, XCircle, Clock } from 'lucide-react';
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from '@/components/ui/table';
// import examService from '@/lib/examService';
// import { useToast } from '@/components/ui/use-toast';

// const ExamResults = () => {
//   const { resultId } = useParams();
//   const navigate = useNavigate();
//   const { toast } = useToast();
//   const [results, setResults] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     const fetchResults = async () => {
//       setIsLoading(true);
//       try {
//         // Add this function to your examService.js
//         const data = await examService.getExamResults(resultId);
//         setResults(data);
//       } catch (error) {
//         toast({
//           title: 'Error',
//           description: 'Failed to fetch exam results',
//           variant: 'destructive',
//         });
//         navigate('/student-exams');
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     if (resultId) {
//       fetchResults();
//     }
//   }, [resultId, navigate, toast]);

//   if (isLoading) {
//     return (
//       <MainLayout>
//         <div className="flex h-[calc(100vh-6rem)] items-center justify-center">
//           <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
//           <p className="ml-3">Loading results...</p>
//         </div>
//       </MainLayout>
//     );
//   }

//   if (!results) {
//     return (
//       <MainLayout>
//         <div className="flex h-[calc(100vh-6rem)] items-center justify-center">
//           <p className="text-red-500">No results available</p>
//         </div>
//       </MainLayout>
//     );
//   }

//   // Calculate time taken
//   const startTime = new Date(results.startTime);
//   const endTime = new Date(results.endTime);
//   const timeTaken = Math.floor((endTime - startTime) / 1000 / 60); // in minutes

//   return (
//     <MainLayout requiredRole="student">
//       <div className="container mx-auto py-6">
//         <h1 className="text-3xl font-heading font-bold mb-6">Exam Results</h1>
        
//         {/* Summary Card */}
//         <Card className="shadow-lg mb-8">
//           <CardHeader>
//             <CardTitle className="text-2xl">Summary</CardTitle>
//           </CardHeader>
//           <CardContent className="space-y-6">
//             <div className="flex flex-col md:flex-row justify-between items-center">
//               <div className="text-center md:text-left mb-4 md:mb-0">
//                 <h3 className="text-xl font-medium">{results.questionPaper.title}</h3>
//                 <p className="text-muted-foreground">
//                   Completed on {new Date(results.endTime).toLocaleDateString()} at {new Date(results.endTime).toLocaleTimeString()}
//                 </p>
//               </div>
              
//               <div className="flex flex-col items-center">
//                 <div className="flex items-center mb-2">
//                   <Clock className="mr-2 h-5 w-5 text-muted-foreground" />
//                   <span>Time taken: {timeTaken} minutes</span>
//                 </div>
//                 <div className="text-3xl font-bold flex items-center">
//                   <span className={results.percentage >= 60 ? "text-green-600" : "text-red-600"}>
//                     {results.score} / {results.totalScore}
//                   </span>
//                   <span className="text-lg ml-2">({results.percentage}%)</span>
//                 </div>
//               </div>
//             </div>
            
//             <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
//               <div 
//                 className={`h-2.5 rounded-full ${
//                   results.percentage >= 75 ? "bg-green-600" : 
//                   results.percentage >= 50 ? "bg-yellow-500" : 
//                   "bg-red-500"
//                 }`} 
//                 style={{ width: `${results.percentage}%` }}
//               ></div>
//             </div>
//           </CardContent>
//         </Card>
        
//         {/* Detailed Answers */}
//         <Card className="shadow-lg mb-6">
//           <CardHeader>
//             <CardTitle className="text-2xl">Detailed Results</CardTitle>
//           </CardHeader>
//           <CardContent>
//             <Table>
//               <TableHeader>
//                 <TableRow>
//                   <TableHead className="w-12">#</TableHead>
//                   <TableHead>Question</TableHead>
//                   <TableHead>Your Answer</TableHead>
//                   <TableHead>Correct Answer</TableHead>
//                   <TableHead className="w-20">Result</TableHead>
//                 </TableRow>
//               </TableHeader>
//               <TableBody>
//                 {results.answers.map((answer, index) => (
//                   <TableRow key={answer.questionId} className={answer.isCorrect ? "bg-green-50" : "bg-red-50"}>
//                     <TableCell>{index + 1}</TableCell>
//                     <TableCell>{answer.text}</TableCell>
//                     <TableCell className={answer.selectedAnswer === "Not answered" ? "text-amber-500 italic" : ""}>
//                       {answer.selectedAnswer}
//                     </TableCell>
//                     <TableCell>{answer.correctAnswer}</TableCell>
//                     <TableCell>
//                       {answer.isCorrect ? (
//                         <CheckCircle className="h-5 w-5 text-green-500" />
//                       ) : (
//                         <XCircle className="h-5 w-5 text-red-500" />
//                       )}
//                     </TableCell>
//                   </TableRow>
//                 ))}
//               </TableBody>
//             </Table>
//           </CardContent>
//         </Card>
        
//         <div className="flex justify-center">
//           <Button
//             onClick={() => navigate('/student-exams')}
//             className="bg-primary hover:bg-primary-dark"
//           >
//             Back to Exams
//           </Button>
//         </div>
//       </div>
//     </MainLayout>
//   );
// };

// export default ExamResults;
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Info, 
  Trophy,
  Target,
  BookmarkIcon,
  Eye,
  AlertCircle,
  TrendingUp,
  Award,
  FileText,
  BarChart3
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import examService from '@/lib/examService';
import { useToast } from '@/components/ui/use-toast';

const ExamResults = () => {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [results, setResults] = useState(null);
  const [markedQuestions, setMarkedQuestions] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMarkedQuestions, setIsLoadingMarkedQuestions] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchResults = async () => {
      setIsLoading(true);
      try {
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

  // Fetch marked questions when review tab is activated
  useEffect(() => {
    const fetchMarkedQuestions = async () => {
      if (activeTab === 'review' && results && !markedQuestions) {
        setIsLoadingMarkedQuestions(true);
        try {
          const data = await examService.getMarkedForReviewQuestions(results.attemptId || resultId);
          setMarkedQuestions(data);
          console.log('Marked Questions:', data);
        } catch (error) {
          toast({
            title: 'Error',
            description: 'Failed to fetch marked questions details',
            variant: 'destructive',
          });
        } finally {
          setIsLoadingMarkedQuestions(false);
        }
      }
    };

    fetchMarkedQuestions();
  }, [activeTab, results, markedQuestions, resultId, toast]);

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

  const startTime = new Date(results.startTime);
  const endTime = new Date(results.endTime);
  const timeTaken = Math.floor((endTime - startTime) / 1000 / 60);
  const timeInSeconds = Math.floor((endTime - startTime) / 1000);

  // Calculate statistics
  const totalQuestions = results.answers.length;
  const correctAnswers = results.answers.filter(answer => answer.isCorrect).length;
  const incorrectAnswers = results.answers.filter(answer => !answer.isCorrect && answer.selectedAnswer !== "Not answered").length;
  const unansweredQuestions = results.answers.filter(answer => answer.selectedAnswer === "Not answered").length;
  const markedForReview = markedQuestions ? markedQuestions.totalMarked : 0;
console.log('Marked Questions Count:', markedForReview);
  // Performance metrics
  const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
  const attemptRate = totalQuestions > 0 ? Math.round(((totalQuestions - unansweredQuestions) / totalQuestions) * 100) : 0;
  
  // Grade calculation
  const getGrade = (percentage) => {
    if (percentage >= 90) return { grade: 'A+', color: 'text-green-600', bg: 'bg-green-100' };
    if (percentage >= 80) return { grade: 'A', color: 'text-green-600', bg: 'bg-green-100' };
    if (percentage >= 70) return { grade: 'B+', color: 'text-blue-600', bg: 'bg-blue-100' };
    if (percentage >= 60) return { grade: 'B', color: 'text-blue-600', bg: 'bg-blue-100' };
    if (percentage >= 50) return { grade: 'C', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    if (percentage >= 40) return { grade: 'D', color: 'text-orange-600', bg: 'bg-orange-100' };
    return { grade: 'F', color: 'text-red-600', bg: 'bg-red-100' };
  };

  const gradeInfo = getGrade(results.percentage);

  // Performance status
  const getPerformanceStatus = (percentage) => {
    if (percentage >= 80) return { status: 'Excellent', color: 'text-green-600', icon: Trophy };
    if (percentage >= 70) return { status: 'Good', color: 'text-blue-600', icon: Award };
    if (percentage >= 60) return { status: 'Average', color: 'text-yellow-600', icon: Target };
    return { status: 'Needs Improvement', color: 'text-red-600', icon: TrendingUp };
  };

  const performanceInfo = getPerformanceStatus(results.percentage);
  const PerformanceIcon = performanceInfo.icon;

  return (
    <MainLayout requiredRole="student">
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-heading font-bold">Exam Results</h1>
            <p className="text-muted-foreground">{results.questionPaper.title}</p>
          </div>
          <div className="flex items-center space-x-4">
            <Badge variant="outline" className="text-sm">
              <Clock className="w-4 h-4 mr-1" />
              {timeTaken} min {timeInSeconds % 60}s
            </Badge>
            <Badge className={`${gradeInfo.bg} ${gradeInfo.color} text-lg px-3 py-1`}>
              Grade: {gradeInfo.grade}
            </Badge>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4" />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger value="detailed" className="flex items-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>Detailed Results</span>
            </TabsTrigger>
            <TabsTrigger value="review" className="flex items-center space-x-2">
              <BookmarkIcon className="w-4 h-4" />
              <span>Review Questions ({markedForReview})</span>
            </TabsTrigger>
            <TabsTrigger value="analysis" className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4" />
              <span>Performance Analysis</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Score Summary Card */}
            <Card className="shadow-lg border-t-4 border-t-primary">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl flex items-center justify-center space-x-2">
                  <PerformanceIcon className={`w-8 h-8 ${performanceInfo.color}`} />
                  <span>Exam Summary</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <div className="text-6xl font-bold mb-2">
                    <span className={results.percentage >= 60 ? "text-green-600" : "text-red-600"}>
                      {results.percentage}%
                    </span>
                  </div>
                  <div className="text-xl text-muted-foreground mb-4">
                    {results.score} out of {results.totalScore} points
                  </div>
                  <Badge className={`${performanceInfo.color} text-lg px-4 py-2`} variant="outline">
                    {performanceInfo.status}
                  </Badge>
                </div>
                
                <Progress value={results.percentage} className="w-full h-3" />
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-600">{correctAnswers}</div>
                    <div className="text-sm text-muted-foreground">Correct</div>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <XCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-red-600">{incorrectAnswers}</div>
                    <div className="text-sm text-muted-foreground">Incorrect</div>
                  </div>
                  <div className="text-center p-4 bg-amber-50 rounded-lg">
                    <AlertCircle className="w-8 h-8 text-amber-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-amber-600">{unansweredQuestions}</div>
                    <div className="text-sm text-muted-foreground">Unanswered</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <BookmarkIcon className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-600">{markedForReview}</div>
                    <div className="text-sm text-muted-foreground">Marked</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Accuracy Rate</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{accuracy}%</div>
                  <p className="text-xs text-muted-foreground">
                    Correct answers out of attempted
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Attempt Rate</CardTitle>
                  <Eye className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{attemptRate}%</div>
                  <p className="text-xs text-muted-foreground">
                    Questions attempted out of total
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Time Efficiency</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{Math.round(timeTaken / totalQuestions * 10) / 10}</div>
                  <p className="text-xs text-muted-foreground">
                    Minutes per question
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Completion Details */}
            <Card>
              <CardHeader>
                <CardTitle>Exam Details</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Started:</span>
                    <span>{startTime.toLocaleDateString()} at {startTime.toLocaleTimeString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Completed:</span>
                    <span>{endTime.toLocaleDateString()} at {endTime.toLocaleTimeString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration:</span>
                    <span>{timeTaken} minutes {timeInSeconds % 60} seconds</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Questions:</span>
                    <span>{totalQuestions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Questions Attempted:</span>
                    <span>{totalQuestions - unansweredQuestions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Pass Mark:</span>
                    <span>60%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="detailed" className="space-y-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center space-x-2">
                  <FileText className="w-6 h-6" />
                  <span>Detailed Question Analysis</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Question</TableHead>
                      <TableHead>Your Answer</TableHead>
                      <TableHead>Correct Answer</TableHead>
                      <TableHead>Explanation</TableHead>
                      <TableHead className="w-20">Status</TableHead>
                      <TableHead className="w-16">Points</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.answers.map((answer, index) => (
                      <TableRow key={answer.questionId} className={answer.isCorrect ? "bg-green-50" : "bg-red-50"}>
                        <TableCell className="font-medium">
                          <div className="flex items-center space-x-2">
                            <span>{index + 1}</span>
                            {answer.isMarkedForReview && (
                              <BookmarkIcon className="w-4 h-4 text-orange-500 fill-current" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <div className="truncate" title={answer.text}>
                            {answer.text}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={answer.selectedAnswer === "Not answered" ? "destructive" : "outline"}
                            className={answer.selectedAnswer === "Not answered" ? "text-amber-600 bg-amber-100" : ""}
                          >
                            {answer.selectedAnswer}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-green-100 text-green-700">
                            {answer.correctAnswer}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center text-muted-foreground cursor-pointer">
                                  <Info className="h-4 w-4 mr-2" />
                                  <span className="truncate max-w-[200px]">{answer.explanation}</span>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="max-w-sm">
                                <p>{answer.explanation}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                        <TableCell>
                          {answer.isCorrect ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-500" />
                          )}
                        </TableCell>
                        <TableCell className="font-medium">
                          <span className={answer.isCorrect ? "text-green-600" : "text-red-600"}>
                            {answer.isCorrect ? answer.points || 1 : 0}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="review" className="space-y-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center space-x-2">
                  <BookmarkIcon className="w-6 h-6 text-orange-500" />
                  <span>Questions Marked for Review</span>
                </CardTitle>
                <p className="text-muted-foreground mt-2">
                  {markedForReview > 0 
                    ? `You marked ${markedForReview} question${markedForReview > 1 ? 's' : ''} for review during the exam.`
                    : "You didn't mark any questions for review during this exam."
                  }
                </p>
              </CardHeader>
              <CardContent>
                {isLoadingMarkedQuestions ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
                    <p className="ml-3">Loading marked questions...</p>
                  </div>
                ) : markedForReview > 0 ? (
                  <div className="space-y-4">
                    {markedQuestions?.markedQuestions?.map((markedQuestion) => {
                      // Find the corresponding answer details from results
                      const answerDetails = results.answers.find(
                        answer => answer.questionId === markedQuestion.questionId
                      );
                      console.log('markedQuestions:', markedQuestions);
                      console.log('markedQuestions.markedQuestions:', markedQuestions?.markedQuestions);
                      return (
                        <Card key={markedQuestion.questionId} className="border-l-4 border-l-orange-500">
                          <CardContent className="pt-6">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center space-x-2">
                                <BookmarkIcon className="w-5 h-5 text-orange-500 fill-current" />
                                <span className="font-medium text-lg">
                                  Question {markedQuestion.questionNumber}
                                </span>
                                <Badge variant={markedQuestion.isAnswered ? "default" : "outline"}>
                                  {markedQuestion.isAnswered ? "Answered" : "Not Answered"}
                                </Badge>
                                {/* {answerDetails && (
                                  <Badge variant={answerDetails.isCorrect ? "default" : "destructive"}>
                                    {answerDetails.isCorrect ? "Correct" : "Incorrect"}
                                  </Badge>
                                )} */}
                              </div>
                              <div className="text-right">
                                {/* {answerDetails && (
                                  <div className={`text-2xl font-bold ${answerDetails.isCorrect ? "text-green-600" : "text-red-600"}`}>
                                    {answerDetails.isCorrect ? answerDetails.points || 1 : 0} pts
                                  </div>
                                )} */}
                              </div>
                            </div>
                            
                            <div className="space-y-4">
                              <div>
                                <h4 className="font-medium mb-2">Question:</h4>
                                <p className="text-gray-700">{markedQuestion.text}</p>
                              </div>
                              
                              {/* {answerDetails && (
                                <>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                      <h4 className="font-medium mb-2">Your Answer:</h4>
                                      <Badge 
                                        variant={answerDetails.selectedAnswer === "Not answered" ? "destructive" : "outline"}
                                        className={`${answerDetails.selectedAnswer === "Not answered" ? "text-amber-600 bg-amber-100" : ""} text-sm`}
                                      >
                                        {answerDetails.selectedAnswer}
                                      </Badge>
                                    </div>
                                    
                                    <div>
                                      <h4 className="font-medium mb-2">Correct Answer:</h4>
                                      <Badge variant="outline" className="bg-green-100 text-green-700 text-sm">
                                        {answerDetails.correctAnswer}
                                      </Badge>
                                    </div>
                                  </div>
                                  
                                  {answerDetails.explanation && (
                                    <div>
                                      <h4 className="font-medium mb-2">Explanation:</h4>
                                      <p className="text-gray-600 bg-gray-50 p-3 rounded-md">{answerDetails.explanation}</p>
                                    </div>
                                  )}
                                </>
                              )} */}
                              
                              {!markedQuestion.isAnswered && (
                                <Alert>
                                  <AlertCircle className="h-4 w-4" />
                                  <AlertTitle>Question Not Answered</AlertTitle>
                                  <AlertDescription>
                                    This question was marked for review but never answered during the exam.
                                  </AlertDescription>
                                </Alert>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <BookmarkIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Questions Marked for Review</h3>
                    <p className="text-gray-500">
                      You can mark questions for review during future exams to easily find them later.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analysis" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5" />
                    <span>Performance Breakdown</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Correct Answers</span>
                      <span className="text-sm text-muted-foreground">{correctAnswers}/{totalQuestions}</span>
                    </div>
                    <Progress value={(correctAnswers / totalQuestions) * 100} className="h-2" />
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Questions Attempted</span>
                      <span className="text-sm text-muted-foreground">{totalQuestions - unansweredQuestions}/{totalQuestions}</span>
                    </div>
                    <Progress value={attemptRate} className="h-2" />
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Time Utilization</span>
                      <span className="text-sm text-muted-foreground">{timeTaken} min</span>
                    </div>
                    <Progress value={Math.min((timeTaken / (results.questionPaper.duration || 60)) * 100, 100)} className="h-2" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Award className="w-5 h-5" />
                    <span>Recommendations</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {results.percentage >= 80 ? (
                      <Alert>
                        <Trophy className="h-4 w-4" />
                        <AlertTitle>Excellent Performance!</AlertTitle>
                        <AlertDescription>
                          You've demonstrated strong understanding of the material. Keep up the great work!
                        </AlertDescription>
                      </Alert>
                    ) : results.percentage >= 60 ? (
                      <Alert>
                        <Target className="h-4 w-4" />
                        <AlertTitle>Good Performance</AlertTitle>
                        <AlertDescription>
                          You've passed the exam. Review the incorrect answers to strengthen your understanding.
                        </AlertDescription>
                      </Alert>
                    ) : (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Needs Improvement</AlertTitle>
                        <AlertDescription>
                          Focus on studying the topics covered in the incorrect answers and consider retaking the exam.
                        </AlertDescription>
                      </Alert>
                    )}
                    
                    {unansweredQuestions > 0 && (
                      <Alert>
                        <Clock className="h-4 w-4" />
                        <AlertTitle>Time Management</AlertTitle>
                        <AlertDescription>
                          You left {unansweredQuestions} question{unansweredQuestions > 1 ? 's' : ''} unanswered. 
                          Consider practicing time management for future exams.
                        </AlertDescription>
                      </Alert>
                    )}

                    {markedForReview > 0 && markedQuestions && (
                      <Alert>
                        <BookmarkIcon className="h-4 w-4" />
                        <AlertTitle>Review Questions</AlertTitle>
                        <AlertDescription>
                          You marked {markedForReview} questions for review. 
                          {markedQuestions.markedQuestions?.filter(q => !q.isAnswered).length > 0 && 
                            ` ${markedQuestions.markedQuestions.filter(q => !q.isAnswered).length} of them were left unanswered.`
                          }
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
        
        <div className="flex justify-center mt-8">
          <Button
            onClick={() => navigate('/student-exams')}
            className="bg-primary hover:bg-primary-dark px-8 py-2"
          >
            Back to Exams
          </Button>
        </div>
      </div>
    </MainLayout>
  );
};

export default ExamResults;