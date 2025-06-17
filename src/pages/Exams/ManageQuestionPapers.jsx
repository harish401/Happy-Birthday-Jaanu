// import React, { useState, useEffect } from 'react';
// import { useToast } from '@/components/ui/use-toast';
// import {
//   Card,
//   CardContent,
//   CardHeader,
//   CardTitle,
// } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from '@/components/ui/table';
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogFooter,
// } from '@/components/ui/dialog';
// import { Checkbox } from '@/components/ui/checkbox';
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select';
// import {
//   Tooltip,
//   TooltipContent,
//   TooltipProvider,
//   TooltipTrigger,
// } from '@/components/ui/tooltip';
// import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
// import { Badge } from '@/components/ui/badge';
// import { Info } from 'lucide-react';
// import examService from '@/lib/examService';

// const ITEMS_PER_PAGE = 5;

// const ManageQuestionPapers = () => {
    
//   const { toast } = useToast();
//   const [questionPapers, setQuestionPapers] = useState([]);
//   const [newPaper, setNewPaper] = useState({
//     title: '',
//     description: '',
//     departmentId: '',
//     duration: 60,
//     batchId: '',
//   });
//   const [departments, setDepartments] = useState([]);
//   const [batches, setBatches] = useState([]);
//   const [isLoading, setIsLoading] = useState(false);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [isConfirmOpen, setIsConfirmOpen] = useState(false);
//   const [selectedPaperId, setSelectedPaperId] = useState(null);
//   const [questions, setQuestions] = useState([]);
//   const [selectedQuestions, setSelectedQuestions] = useState([]);
//   const [questionPage, setQuestionPage] = useState(1);

//   const fetchQuestionPapers = async () => {
//     if (!newPaper.departmentId) return;
//     setIsLoading(true);
//     try {
//       console.log('Fetching question papers for department:', newPaper.departmentId);
//       const response = await examService.getQuestionPapersByDepartment(newPaper.departmentId);
//       console.log('Question papers response:', response);
//       setQuestionPapers(response || []);
//     } catch (error) {
//       console.error('Failed to fetch question papers:', error.message, error.response?.data);
//       toast({
//         title: 'Error',
//         description: `Failed to fetch question papers: ${error.response?.data?.message || error.message}`,
//         variant: 'destructive',
//       });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const fetchQuestions = async () => {
//     try {
//       console.log('Fetching all questions');
//       const response = await examService.getAllQuestions();
//       console.log('Questions response:', response);
//       setQuestions(response || []);
//     } catch (error) {
//       console.error('Failed to fetch questions:', error.message, error.response?.data);
//       toast({
//         title: 'Error',
//         description: `Failed to fetch questions: ${error.response?.data?.message || error.message}`,
//         variant: 'destructive',
//       });
//     }
//   };

//   const fetchDepartments = async () => {
//     try {
//       console.log('Fetching departments');
//       const response = await examService.getDepartments();
//       console.log('Departments response:', response);
//       setDepartments(response || []);
//     } catch (error) {
//       console.error('Failed to fetch departments:', error.message, error.response?.data);
//       toast({
//         title: 'Error',
//         description: `Failed to fetch departments: ${error.response?.data?.message || error.message}`,
//         variant: 'destructive',
//       });
//     }
//   };

//   const fetchBatches = async () => {
//     try {
//       console.log('Fetching batches');
//       const response = await examService.getBatches();
//       console.log('Batches response:', response);
//       setBatches(response || []);
//     } catch (error) {
//       console.error('Failed to fetch batches:', error.message, error.response?.data);
//       toast({
//         title: 'Error',
//         description: `Failed to fetch batches: ${error.response?.data?.message || error.message}`,
//         variant: 'destructive',
//       });
//     }
//   };

//   useEffect(() => {
//     console.log('useEffect for initial fetches triggered');
//     fetchDepartments();
//     fetchBatches();
//   }, []);

//   useEffect(() => {
//     if (newPaper.departmentId) {
//       console.log('useEffect for fetchQuestionPapers triggered');
//       fetchQuestionPapers();
//     }
//   }, [newPaper.departmentId]);

//   const handleCreatePaper = async () => {
//     if (!newPaper.title || !newPaper.departmentId || !newPaper.duration || !newPaper.batchId) {
//       toast({
//         title: 'Error',
//         description: 'Please fill all required fields (Title, Department, Batch, Duration)',
//         variant: 'destructive',
//       });
//       return;
//     }
//     setIsConfirmOpen(true);
//   };

//   const confirmCreatePaper = async () => {
//     try {
//       // Transform payload to match backend expectations
//       const payload = {
//         title: newPaper.title,
//         description: newPaper.description,
//         duration: newPaper.duration,
//         department: newPaper.departmentId, // Map departmentId to department
//         assignedBatches: [newPaper.batchId], // Map batchId to assignedBatches array
//       };
//       console.log('Creating question paper with payload:', payload);
//       const response = await examService.createQuestionPaper(payload);
//       console.log('Created question paper:', response);
//       await fetchQuestionPapers();
//       setNewPaper({ title: '', description: '', departmentId: newPaper.departmentId, duration: 60, batchId: '' });
//       setIsConfirmOpen(false);
//       toast({
//         title: 'Success',
//         description: `Question paper "${response.title}" created successfully`,
//       });
//     } catch (error) {
//       console.error('Failed to create question paper:', error.message, error.response?.data);
//       toast({
//         title: 'Error',
//         description: `Failed to create question paper: ${error.response?.data?.message || error.message}`,
//         variant: 'destructive',
//       });
//     }
//   };

//   const handleDeletePaper = async (id) => {
//     try {
//       console.log('Deleting question paper with id:', id);
//       await examService.deleteQuestionPaper(id);
//       await fetchQuestionPapers();
//       toast({
//         title: 'Success',
//         description: 'Question paper deleted successfully',
//       });
//     } catch (error) {
//       console.error('Failed to delete question paper:', error.message, error.response?.data);
//       toast({
//         title: 'Error',
//         description: `Failed to delete question paper: ${error.response?.data?.message || error.message}`,
//         variant: 'destructive',
//       });
//     }
//   };

//   const handleAddQuestions = async () => {
//     if (!selectedPaperId || selectedQuestions.length === 0) {
//       toast({
//         title: 'Error',
//         description: 'Please select a question paper and at least one question',
//         variant: 'destructive',
//       });
//       return;
//     }
//     try {
//       console.log('Adding questions to paper:', selectedPaperId, selectedQuestions);
//       await examService.addMultipleQuestionsToPaper(selectedPaperId, { questionIds: selectedQuestions });
//       await fetchQuestionPapers();
//       setSelectedQuestions([]);
//       setIsModalOpen(false);
//       toast({
//         title: 'Success',
//         description: `${selectedQuestions.length} question(s) added to question paper`,
//       });
//     } catch (error) {
//       console.error('Failed to add questions:', error.message, error.response?.data);
//       toast({
//         title: 'Error',
//         description: `Failed to add questions: ${error.response?.data?.message || error.message}`,
//         variant: 'destructive',
//       });
//     }
//   };
// // Add this function to the ManageQuestionPapers component
// const handleDownloadPaper = async (paperId) => {
//     try {
//       // Direct browser to download the PDF
//       window.open(`${'https://unique-mentors-backend-14d7.vercel.app'}/question-papers/${paperId}/download`, '_blank');
      
//       toast({
//         title: 'Success',
//         description: 'Downloading question paper as PDF',
//       });
//     } catch (error) {
//       console.error('Failed to download question paper:', error.message);
//       toast({
//         title: 'Error',
//         description: `Failed to download question paper: ${error.response?.data?.message || error.message}`,
//         variant: 'destructive',
//       });
//     }
//   };
//   const openAddQuestionsModal = async (paperId) => {
//     setSelectedPaperId(paperId);
//     await fetchQuestions();
//     setIsModalOpen(true);
//   };

//   // Pagination for question papers
//   const totalPages = Math.ceil(questionPapers.length / ITEMS_PER_PAGE);
//   const paginatedPapers = questionPapers.slice(
//     (currentPage - 1) * ITEMS_PER_PAGE,
//     currentPage * ITEMS_PER_PAGE
//   );

//   // Pagination for questions in modal
//   const totalQuestionPages = Math.ceil(questions.length / ITEMS_PER_PAGE);
//   const paginatedQuestions = questions.slice(
//     (questionPage - 1) * ITEMS_PER_PAGE,
//     questionPage * ITEMS_PER_PAGE
//   );

//   return (
//     <Card>
//       <CardHeader>
//         <CardTitle>Manage Question Papers</CardTitle>
//       </CardHeader>
//       <CardContent>
//         <Alert className="mb-6">
//           <Info className="h-4 w-4" />
//           <AlertTitle>How to Manage Question Papers</AlertTitle>
//           <AlertDescription>
//             Create a question paper by selecting a department and batch, then add questions using the "Add Questions" button. Use pagination to navigate large lists. Tooltips provide guidance for each field.
//           </AlertDescription>
//         </Alert>

//         <div className="mb-6">
//           <h3 className="text-lg font-medium mb-2">Create New Question Paper</h3>
//           <TooltipProvider>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <Tooltip>
//                 <TooltipTrigger asChild>
//                   <Input
//                     placeholder="Question Paper Title"
//                     value={newPaper.title}
//                     onChange={(e) => setNewPaper({ ...newPaper, title: e.target.value })}
//                     className="mb-2"
//                   />
//                 </TooltipTrigger>
//                 <TooltipContent>Enter a unique title (e.g., "Medical Midterm")</TooltipContent>
//               </Tooltip>
//               <Tooltip>
//                 <TooltipTrigger asChild>
//                   <Input
//                     placeholder="Description (optional)"
//                     value={newPaper.description}
//                     onChange={(e) => setNewPaper({ ...newPaper, description: e.target.value })}
//                     className="mb-2"
//                   />
//                 </TooltipTrigger>
//                 <TooltipContent>Provide a brief description</TooltipContent>
//               </Tooltip>
//               <Tooltip>
//                 <TooltipTrigger asChild>
//                   <Select
//                     value={newPaper.departmentId}
//                     onValueChange={(value) => setNewPaper({ ...newPaper, departmentId: value })}
//                   >
//                     <SelectTrigger className="mb-2">
//                       <SelectValue placeholder="Select Department" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       {departments.map((dept) => (
//                         <SelectItem key={dept._id} value={dept._id}>
//                           {dept.name}
//                         </SelectItem>
//                       ))}
//                     </SelectContent>
//                   </Select>
//                 </TooltipTrigger>
//                 <TooltipContent>Choose the department for this paper</TooltipContent>
//               </Tooltip>
//               <Tooltip>
//                 <TooltipTrigger asChild>
//                   <Select
//                     value={newPaper.batchId}
//                     onValueChange={(value) => setNewPaper({ ...newPaper, batchId: value })}
//                   >
//                     <SelectTrigger className="mb-2">
//                       <SelectValue placeholder="Select Batch" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       {batches.map((batch) => (
//                         <SelectItem key={batch._id} value={batch._id}>
//                           {batch.year || batch.name}
//                         </SelectItem>
//                       ))}
//                     </SelectContent>
//                   </Select>
//                 </TooltipTrigger>
//                 <TooltipContent>Choose the batch for this paper</TooltipContent>
//               </Tooltip>
//               <Tooltip>
//                 <TooltipTrigger asChild>
//                   <Input
//                     type="number"
//                     placeholder="Duration (minutes)"
//                     value={newPaper.duration}
//                     onChange={(e) => setNewPaper({ ...newPaper, duration: parseInt(e.target.value) || 60 })}
//                     className="mb-2"
//                   />
//                 </TooltipTrigger>
//                 <TooltipContent>Enter exam duration in minutes</TooltipContent>
//               </Tooltip>
//             </div>
//             <Tooltip>
//               <TooltipTrigger asChild>
//                 <Button onClick={handleCreatePaper}>Create Question Paper</Button>
//               </TooltipTrigger>
//               <TooltipContent>Submit to create the question paper</TooltipContent>
//             </Tooltip>
//           </TooltipProvider>
//         </div>

//         <Table>
//           <TableHeader>
//             <TableRow>
//               <TableHead>Title</TableHead>
//               <TableHead>Department</TableHead>
//               <TableHead>Batch</TableHead>
//               <TableHead>Duration (min)</TableHead>
//               <TableHead>Questions</TableHead>
//               <TableHead>Actions</TableHead>
//             </TableRow>
//           </TableHeader>
//           <TableBody>
//             {isLoading ? (
//               <TableRow>
//                 <TableCell colSpan={6}>Loading...</TableCell>
//               </TableRow>
//             ) : paginatedPapers.length === 0 ? (
//               <TableRow>
//                 <TableCell colSpan={6}>No question papers found</TableCell>
//               </TableRow>
//             ) : (
//               paginatedPapers.map((paper) => (
//                 <TableRow key={paper._id}>
//                   <TableCell>
//                     {paper.title}
//                     {paper.description && (
//                       <TooltipProvider>
//                         <Tooltip>
//                           <TooltipTrigger asChild>
//                             <span className="ml-2 text-sm text-muted-foreground">(i)</span>
//                           </TooltipTrigger>
//                           <TooltipContent>{paper.description}</TooltipContent>
//                         </Tooltip>
//                       </TooltipProvider>
//                     )}
//                   </TableCell>
//                   <TableCell>{paper.department?.name || 'N/A'}</TableCell>
//                   <TableCell>
//                     {paper.assignedBatches?.map((b) => b.year || b.name).join(', ') || 'N/A'}
//                   </TableCell>
//                   <TableCell>{paper.duration}</TableCell>
//                   <TableCell>
//                     <Badge variant="secondary">{paper.questions?.length || 0}</Badge>
//                   </TableCell>
     
// <TableCell className="flex gap-2">
//   <TooltipProvider>
//     <Tooltip>
//       <TooltipTrigger asChild>
//         <Button
//           variant="outline"
//           size="sm"
//           onClick={() => openAddQuestionsModal(paper._id)}
//         >
//           Add Questions
//         </Button>
//       </TooltipTrigger>
//       <TooltipContent>Add questions to this paper</TooltipContent>
//     </Tooltip>
//     <Tooltip>
//       <TooltipTrigger asChild>
//         <Button
//           variant="outline"
//           size="sm"
//           onClick={() => handleDownloadPaper(paper._id)}
//         >
//           Download PDF
//         </Button>
//       </TooltipTrigger>
//       <TooltipContent>Download as PDF</TooltipContent>
//     </Tooltip>
//     <Tooltip>
//       <TooltipTrigger asChild>
//         <Button
//           variant="destructive"
//           size="sm"
//           onClick={() => handleDeletePaper(paper._id)}
//         >
//           Delete
//         </Button>
//       </TooltipTrigger>
//       <TooltipContent>Delete this question paper</TooltipContent>
//     </Tooltip>
//   </TooltipProvider>
// </TableCell>
//                 </TableRow>
//               ))
//             )}
//           </TableBody>
//         </Table>

//         {totalPages > 1 && (
//           <div className="flex justify-between mt-4">
//             <Button
//               disabled={currentPage === 1}
//               onClick={() => setCurrentPage(currentPage - 1)}
//             >
//               Previous
//             </Button>
//             <span>
//               Page {currentPage} of {totalPages}
//             </span>
//             <Button
//               disabled={currentPage === totalPages}
//               onClick={() => setCurrentPage(currentPage + 1)}
//             >
//               Next
//             </Button>
//           </div>
//         )}

//         {/* Modal for Adding Questions */}
// {/* Modal for Adding Questions */}
// <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
//   <DialogContent className="max-w-3xl">
//     <DialogHeader>
//       <DialogTitle className="text-xl">Add Questions to Question Paper</DialogTitle>
//     </DialogHeader>
    
//     {/* Question search and filter controls */}
//     <div className="mb-4 space-y-3">
//       <div className="flex gap-3">
//         <Input 
//           placeholder="Search questions..." 
//           className="flex-1"
//           onChange={(e) => {
//             // Add search functionality
//           }}
//         />
//         <Select>
//           <SelectTrigger className="w-[180px]">
//             <SelectValue placeholder="Filter by topic" />
//           </SelectTrigger>
//           <SelectContent>
//             <SelectItem value="all">All topics</SelectItem>
//             {/* Add topic options here */}
//           </SelectContent>
//         </Select>
//       </div>
      
//       <div className="flex justify-between items-center">
//         <div className="text-sm text-muted-foreground">
//           {selectedQuestions.length} questions selected
//         </div>
//         <div className="flex gap-2">
//           <Button variant="outline" size="sm" onClick={() => setSelectedQuestions([])}>
//             Clear selection
//           </Button>
//           <Button 
//             size="sm" 
//             disabled={selectedQuestions.length === 0}
//             onClick={() => {
//               // Select all visible questions
//             }}
//           >
//             Select all on page
//           </Button>
//         </div>
//       </div>
//     </div>

//     {/* Question list with improved layout */}
//     <div className="border rounded-md max-h-[400px] overflow-y-auto">
//       {paginatedQuestions.length === 0 ? (
//         <div className="p-6 text-center text-muted-foreground">
//           No questions available
//         </div>
//       ) : (
//         <div className="space-y-1 p-1">
//           {paginatedQuestions.map((question) => (
//             <div 
//               key={question._id}
//               className={`p-3 rounded-md transition-colors ${
//                 selectedQuestions.includes(question._id) 
//                   ? "bg-primary/10 border border-primary/30" 
//                   : "hover:bg-muted/50 border border-transparent"
//               }`}
//             >
//               <div className="flex items-start gap-3">
//                 <Checkbox
//                   id={`question-${question._id}`}
//                   checked={selectedQuestions.includes(question._id)}
//                   onCheckedChange={(checked) => {
//                     setSelectedQuestions(
//                       checked
//                         ? [...selectedQuestions, question._id]
//                         : selectedQuestions.filter((id) => id !== question._id)
//                     );
//                   }}
//                 />
//                 <div className="flex-1">
//                   <label 
//                     htmlFor={`question-${question._id}`}
//                     className="text-sm font-medium block cursor-pointer"
//                   >
//                     {question?.text}
//                   </label>
                  
//                   {/* Options in a more compact format */}
//                   <div className="mt-2 grid grid-cols-2 gap-1 text-sm">
//                     {question?.options?.map((option, index) => (
//                       <div 
//                         key={index}
//                         className={`p-1 px-2 rounded ${
//                           option === question.correctAnswer 
//                             ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" 
//                             : "bg-muted/50"
//                         }`}
//                       >
//                         {String.fromCharCode(65 + index)}. {option}
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>

//     {/* Improved pagination */}
//     {totalQuestionPages > 1 && (
//       <div className="flex justify-center items-center gap-1 mt-4">
//         <Button
//           variant="outline"
//           size="icon"
//           disabled={questionPage === 1}
//           onClick={() => setQuestionPage(1)}
//         >
//           «
//         </Button>
//         <Button
//           variant="outline"
//           size="icon"
//           disabled={questionPage === 1}
//           onClick={() => setQuestionPage(questionPage - 1)}
//         >
//           ‹
//         </Button>
//         <span className="mx-2 text-sm">
//           Page {questionPage} of {totalQuestionPages}
//         </span>
//         <Button
//           variant="outline"
//           size="icon"
//           disabled={questionPage === totalQuestionPages}
//           onClick={() => setQuestionPage(questionPage + 1)}
//         >
//           ›
//         </Button>
//         <Button
//           variant="outline"
//           size="icon"
//           disabled={questionPage === totalQuestionPages}
//           onClick={() => setQuestionPage(totalQuestionPages)}
//         >
//           »
//         </Button>
//       </div>
//     )}

//     {/* Question count indicator and actions */}
//     <div className="flex items-center justify-between border-t pt-4">
//       <div className="font-medium">
//         {selectedQuestions.length} questions selected
//       </div>
//       <DialogFooter className="gap-2">
//         <Button variant="outline" onClick={() => setIsModalOpen(false)}>
//           Cancel
//         </Button>
//         <Button 
//           onClick={handleAddQuestions}
//           disabled={selectedQuestions.length === 0}
//         >
//           Add {selectedQuestions.length} Question{selectedQuestions.length !== 1 && "s"}
//         </Button>
//       </DialogFooter>
//     </div>
//   </DialogContent>
// </Dialog>
//       </CardContent>
//     </Card>
//   );
// };

// export default ManageQuestionPapers;

import React, { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/use-toast';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Info } from 'lucide-react';
import examService from '@/lib/examService';
import EnhancedQuestionDialog from '@/components/questionsdialog/QuestionDialog';

const ITEMS_PER_PAGE = 5;

const ManageQuestionPapers = () => {
  const { toast } = useToast();
  const [questionPapers, setQuestionPapers] = useState([]);
  const [newPaper, setNewPaper] = useState({
    title: '',
    description: '',
    departmentId: '',
    duration: 60,
    batchId: '',
  });
  const [departments, setDepartments] = useState([]);
  const [batches, setBatches] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedPaperId, setSelectedPaperId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [questionPage, setQuestionPage] = useState(1);
  const [questionSearch, setQuestionSearch] = useState('');
  const [questionTopicFilter, setQuestionTopicFilter] = useState('all'); // Use 'all' instead of ''
  const [topics, setTopics] = useState([]);

  const fetchQuestionPapers = async () => {
    if (!newPaper.departmentId) return;
    setIsLoading(true);
    try {
      console.log('Fetching question papers for department:', newPaper.departmentId);
      const response = await examService.getQuestionPapersByDepartment(newPaper.departmentId);
      console.log('Question papers response:', response);
      setQuestionPapers(response || []);
    } catch (error) {
      console.error('Failed to fetch question papers:', error.message, error.response?.data);
      toast({
        title: 'Error',
        description: `Failed to fetch question papers: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchQuestions = async (topic = questionTopicFilter) => {
    try {
      console.log('Fetching questions with topic:', topic);
      // If topic is 'all', fetch all questions
      const topicToFetch = topic === 'all' ? undefined : topic;
      const response = await examService.getAllQuestions(topicToFetch);
      setQuestions(response || []);
    } catch (error) {
      console.error('Failed to fetch questions:', error.message, error.response?.data);
      toast({
        title: 'Error',
        description: `Failed to fetch questions: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    }
  };

  const fetchDepartments = async () => {
    try {
      console.log('Fetching departments');
      const response = await examService.getDepartments();
      console.log('Departments response:', response);
      setDepartments(response || []);
    } catch (error) {
      console.error('Failed to fetch departments:', error.message, error.response?.data);
      toast({
        title: 'Error',
        description: `Failed to fetch departments: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    }
  };

  const fetchBatches = async () => {
    try {
      console.log('Fetching batches');
      const response = await examService.getBatches();
      console.log('Batches response:', response);
      setBatches(response || []);
    } catch (error) {
      console.error('Failed to fetch batches:', error.message, error.response?.data);
      toast({
        title: 'Error',
        description: `Failed to fetch batches: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    }
  };

  const fetchTopics = async () => {
    try {
      const response = await examService.getUniqueTopics();
      setTopics(['all', ...response]); // Use 'all' instead of ''
    } catch (error) {
      console.error('Failed to fetch topics:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch topics',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    console.log('useEffect for initial fetches triggered');
    fetchDepartments();
    fetchBatches();
    fetchTopics();
  }, []);

  useEffect(() => {
    if (newPaper.departmentId) {
      console.log('useEffect for fetchQuestionPapers triggered');
      fetchQuestionPapers();
    }
  }, [newPaper.departmentId]);

  const handleCreatePaper = async () => {
    if (!newPaper.title || !newPaper.departmentId || !newPaper.duration || !newPaper.batchId) {
      toast({
        title: 'Error',
        description: 'Please fill all required fields (Title, Department, Batch, Duration)',
        variant: 'destructive',
      });
      return;
    }
    setIsConfirmOpen(true);
  };

  const confirmCreatePaper = async () => {
    try {
      const payload = {
        title: newPaper.title,
        description: newPaper.description,
        duration: newPaper.duration,
        department: newPaper.departmentId,
        assignedBatches: [newPaper.batchId],
      };
      console.log('Creating question paper with payload:', payload);
      const response = await examService.createQuestionPaper(payload);
      console.log('Created question paper:', response);
      await fetchQuestionPapers();
      setNewPaper({ title: '', description: '', departmentId: newPaper.departmentId, duration: 60, batchId: '' });
      setIsConfirmOpen(false);
      toast({
        title: 'Success',
        description: `Question paper "${response.title}" created successfully`,
      });
    } catch (error) {
      console.error('Failed to create question paper:', error.message, error.response?.data);
      toast({
        title: 'Error',
        description: `Failed to create question paper: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    }
  };

  const handleDeletePaper = async (id) => {
    try {
      console.log('Deleting question paper with id:', id);
      await examService.deleteQuestionPaper(id);
      await fetchQuestionPapers();
      toast({
        title: 'Success',
        description: 'Question paper deleted successfully',
      });
    } catch (error) {
      console.error('Failed to delete question paper:', error.message, error.response?.data);
      toast({
        title: 'Error',
        description: `Failed to delete question paper: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    }
  };

  const handleAddQuestions = async () => {
    if (!selectedPaperId || selectedQuestions.length === 0) {
      toast({
        title: 'Error',
        description: 'Please select a question paper and at least one question',
        variant: 'destructive',
      });
      return;
    }
    try {
      console.log('Adding questions to paper:', selectedPaperId, selectedQuestions);
      await examService.addMultipleQuestionsToPaper(selectedPaperId, { questionIds: selectedQuestions });
      await fetchQuestionPapers();
      setSelectedQuestions([]);
      setIsModalOpen(false);
      toast({
        title: 'Success',
        description: `${selectedQuestions.length} question(s) added to question paper`,
      });
    } catch (error) {
      console.error('Failed to add questions:', error.message, error.response?.data);
      toast({
        title: 'Error',
        description: `Failed to add questions: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    }
  };

  const handleDownloadPaper = async (paperId) => {
    try {
      window.open(`${'https://unique-mentors-backend-14d7.vercel.app'}/question-papers/${paperId}/download`, '_blank');
      toast({
        title: 'Success',
        description: 'Downloading question paper as PDF',
      });
    } catch (error) {
      console.error('Failed to download question paper:', error.message);
      toast({
        title: 'Error',
        description: `Failed to download question paper: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    }
  };

  const openAddQuestionsModal = async (paperId) => {
    setSelectedPaperId(paperId);
    setQuestionSearch('');
    setQuestionTopicFilter('all'); // Use 'all' instead of ''
    setSelectedQuestions([]);
    setQuestionPage(1);
    await fetchQuestions('all');
    setIsModalOpen(true);
  };

  // Filter questions in modal
  const filteredQuestions = questions.filter((q) =>
    q.text?.toLowerCase().includes(questionSearch?.toLowerCase())
  );

  // Pagination for question papers
  const totalPages = Math.ceil(questionPapers.length / ITEMS_PER_PAGE);
  const paginatedPapers = questionPapers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Pagination for questions in modal
  const totalQuestionPages = Math.ceil(filteredQuestions.length / ITEMS_PER_PAGE);
  const paginatedQuestions = filteredQuestions.slice(
    (questionPage - 1) * ITEMS_PER_PAGE,
    questionPage * ITEMS_PER_PAGE
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Question Papers</CardTitle>
      </CardHeader>
      <CardContent>
        <Alert className="mb-6">
          <Info className="h-4 w-4" />
          <AlertTitle>How to Manage Question Papers</AlertTitle>
          <AlertDescription>
            Create a question paper by selecting a department and batch, then add questions using the "Add Questions" button. Use pagination to navigate large lists. Tooltips provide guidance for each field.
          </AlertDescription>
        </Alert>

        <div className="mb-6">
          <h3 className="text-lg font-medium mb-2">Create New Question Paper</h3>
          <TooltipProvider>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Input
                    placeholder="Question Paper Title"
                    value={newPaper.title}
                    onChange={(e) => setNewPaper({ ...newPaper, title: e.target.value })}
                    className="mb-2"
                  />
                </TooltipTrigger>
                <TooltipContent>Enter a unique title (e.g., "Medical Midterm")</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Input
                    placeholder="Description (optional)"
                    value={newPaper.description}
                    onChange={(e) => setNewPaper({ ...newPaper, description: e.target.value })}
                    className="mb-2"
                  />
                </TooltipTrigger>
                <TooltipContent>Provide a brief description</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Select
                    value={newPaper.departmentId}
                    onValueChange={(value) => setNewPaper({ ...newPaper, departmentId: value })}
                  >
                    <SelectTrigger className="mb-2">
                      <SelectValue placeholder="Select Department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept._id} value={dept._id}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TooltipTrigger>
                <TooltipContent>Choose the department for this paper</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Select
                    value={newPaper.batchId}
                    onValueChange={(value) => setNewPaper({ ...newPaper, batchId: value })}
                  >
                    <SelectTrigger className="mb-2">
                      <SelectValue placeholder="Select Batch" />
                    </SelectTrigger>
                    <SelectContent>
                      {batches.map((batch) => (
                        <SelectItem key={batch._id} value={batch._id}>
                          {batch.year + ' - ' + batch?.department?.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TooltipTrigger>
                <TooltipContent>Choose the batch for this paper</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Input
                    type="number"
                    placeholder="Duration (minutes)"
                    value={newPaper.duration}
                    onChange={(e) => setNewPaper({ ...newPaper, duration: parseInt(e.target.value) || 60 })}
                    className="mb-2"
                  />
                </TooltipTrigger>
                <TooltipContent>Enter exam duration in minutes</TooltipContent>
              </Tooltip>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button onClick={handleCreatePaper}>Create Question Paper</Button>
              </TooltipTrigger>
              <TooltipContent>Submit to create the question paper</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Batch</TableHead>
              <TableHead>Duration (min)</TableHead>
              <TableHead>Questions</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6}>Loading...</TableCell>
              </TableRow>
            ) : paginatedPapers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>No question papers found</TableCell>
              </TableRow>
            ) : (
              paginatedPapers.map((paper) => (
                <TableRow key={paper._id}>
                  <TableCell>
                    {paper.title}
                    {paper.description && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="ml-2 text-sm text-muted-foreground">(i)</span>
                          </TooltipTrigger>
                          <TooltipContent>{paper.description}</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </TableCell>
                  <TableCell>{paper.department?.name || 'N/A'}</TableCell>
                  <TableCell>
                    {paper.assignedBatches?.map((b) => b.year || b.name).join(', ') || 'N/A'}
                  </TableCell>
                  <TableCell>{paper.duration}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{paper.questions?.length || 0}</Badge>
                  </TableCell>
                  <TableCell className="flex gap-2">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openAddQuestionsModal(paper._id)}
                          >
                            Add Questions
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Add questions to this paper</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownloadPaper(paper._id)}
                          >
                            Download PDF
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Download as PDF</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeletePaper(paper._id)}
                          >
                            Delete
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Delete this question paper</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {totalPages > 1 && (
          <div className="flex justify-between mt-4">
            <Button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              Previous
            </Button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <Button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Next
            </Button>
          </div>
        )}
<EnhancedQuestionDialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddQuestions={handleAddQuestions}
        questions={questions}
        topics={topics}
        selectedQuestions={selectedQuestions}
        setSelectedQuestions={setSelectedQuestions}
      />
        {/* Modal for Adding Questions */}

      </CardContent>
      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Question Paper Creation</DialogTitle>
            </DialogHeader>
            <div>
              <p>Please review the details:</p>
              <ul className="list-disc pl-5 mt-2">
                <li><strong>Title:</strong> {newPaper.title}</li>
                <li><strong>Description:</strong> {newPaper.description || 'N/A'}</li>
                <li><strong>Department:</strong> {departments.find(d => d._id === newPaper.departmentId)?.name || 'N/A'}</li>
                <li><strong>Batch:</strong> {batches.find(b => b._id === newPaper.batchId)?.year || 'N/A'}</li>
                <li><strong>Duration:</strong> {newPaper.duration} minutes</li>
              </ul>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsConfirmOpen(false)}>
                Cancel
              </Button>
              <Button onClick={confirmCreatePaper}>Confirm</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
    </Card>
  );
};

export default ManageQuestionPapers;