// import React, { useState, useEffect, useRef } from 'react';
// import { useToast } from '@/components/ui/use-toast';
// import {
//   Card,
//   CardContent,
//   CardHeader,
//   CardTitle,
//   CardDescription,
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
//   Tooltip,
//   TooltipContent,
//   TooltipProvider,
//   TooltipTrigger,
// } from '@/components/ui/tooltip';
// import {
//   Alert,
//   AlertDescription,
//   AlertTitle,
// } from '@/components/ui/alert';
// import {
//   Tabs,
//   TabsContent,
//   TabsList,
//   TabsTrigger,
// } from '@/components/ui/tabs';
// import { 
//   Info, 
//   Plus, 
//   Trash2, 
//   Upload, 
//   MessageSquare, 
//   Search,
//   ChevronLeft,
//   ChevronRight,
//   AlertCircle
// } from 'lucide-react';
// import { Badge } from '@/components/ui/badge';
// import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
// import examService from '@/lib/examService';

// const ITEMS_PER_PAGE = 10;

// const ManageQuestions = () => {
//   const { toast } = useToast();
//   const [questions, setQuestions] = useState([]);
//   const [singleQuestion, setSingleQuestion] = useState({
//     text: '',
//     options: ['', '', '', ''],
//     correctAnswer: '',
//   });
//   const [bulkQuestions, setBulkQuestions] = useState([]);
//   const [isLoading, setIsLoading] = useState(false);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [activeAccordion, setActiveAccordion] = useState(null);
//   const fileInputRef = useRef(null);

//   // Fetch existing questions
//   const fetchQuestions = async () => {
//     setIsLoading(true);
//     try {
//       const response = await examService.getAllQuestions();
//       setQuestions(response || []);
//     } catch (error) {
//       console.error('Failed to fetch questions:', error.message);
//       toast({
//         title: 'Error',
//         description: `Failed to fetch questions: ${error.response?.data?.message || error.message}`,
//         variant: 'destructive',
//       });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchQuestions();
//   }, []);

//   // Validate a single question
//   const validateQuestion = (question) => {
//     if (!question.text || question.options.some((opt) => !opt) || !question.correctAnswer) {
//       return 'Please fill all required fields (question, options, correct answer)';
//     }
//     if (!question.options.includes(question.correctAnswer)) {
//       return 'Correct answer must match one of the options';
//     }
//     return null;
//   };

//   // Handle single question creation
//   const handleCreateSingleQuestion = async () => {
//     const error = validateQuestion(singleQuestion);
//     if (error) {
//       toast({
//         title: 'Error',
//         description: error,
//         variant: 'destructive',
//       });
//       return;
//     }
//     try {
//       setIsLoading(true);
//       await examService.createQuestion(singleQuestion);
//       await fetchQuestions();
//       setSingleQuestion({ text: '', options: ['', '', '', ''], correctAnswer: '' });
//       toast({
//         title: 'Success',
//         description: 'Question created successfully',
//       });
//     } catch (error) {
//       toast({
//         title: 'Error',
//         description: `Failed to create question: ${error.response?.data?.message || error.message}`,
//         variant: 'destructive',
//       });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Handle bulk question creation
//   const handleCreateBulkQuestions = async () => {
//     if (bulkQuestions.length === 0) {
//       toast({
//         title: 'Error',
//         description: 'Please add at least one question',
//         variant: 'destructive',
//       });
//       return;
//     }

//     // Validate all questions before submission
//     const errors = [];
//     bulkQuestions.forEach((question, index) => {
//       const error = validateQuestion(question);
//       if (error) {
//         errors.push(`Question ${index + 1}: ${error}`);
//       }
//     });

//     if (errors.length > 0) {
//       toast({
//         title: 'Validation Errors',
//         description: errors[0],
//         variant: 'destructive',
//       });
//       return;
//     }

//     try {
//       setIsLoading(true);
//       await examService.createBulkQuestions(bulkQuestions);
//       await fetchQuestions();
//       setBulkQuestions([]);
//       toast({
//         title: 'Success',
//         description: `${bulkQuestions.length} questions created successfully`,
//       });
//     } catch (error) {
//       toast({
//         title: 'Error',
//         description: `Failed to create bulk questions: ${error.response?.data?.message || error.message}`,
//         variant: 'destructive',
//       });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Handle file upload for bulk questions
//   const handleFileUpload = (e) => {
//     const file = e.target.files[0];
//     if (!file || !file.type.includes('json')) {
//       toast({
//         title: 'Error',
//         description: 'Please upload a valid JSON file',
//         variant: 'destructive',
//       });
//       return;
//     }

//     const reader = new FileReader();
//     reader.onload = (event) => {
//       try {
//         const data = JSON.parse(event.target.result);
//         if (!Array.isArray(data)) {
//           throw new Error('Invalid format: Array of questions required');
//         }
//         setBulkQuestions(data);
//         toast({
//           title: 'Success',
//           description: `${data.length} questions loaded from file`,
//         });
//       } catch (error) {
//         toast({
//           title: 'Error',
//           description: `Failed to parse JSON: ${error.message}`,
//           variant: 'destructive',
//         });
//       }
//     };
//     reader.readAsText(file);
//     // Reset the input
//     e.target.value = null;
//   };

//   // Add a new bulk question
//   const addBulkQuestion = () => {
//     setBulkQuestions([
//       ...bulkQuestions,
//       { text: '', options: ['', '', '', ''], correctAnswer: '' },
//     ]);
//     // Auto-scroll to bottom and focus on new question
//     setTimeout(() => {
//       const bulkSection = document.getElementById('bulk-questions-section');
//       if (bulkSection) {
//         bulkSection.scrollTop = bulkSection.scrollHeight;
//       }
//       setActiveAccordion(`question-${bulkQuestions.length}`);
//     }, 100);
//   };

//   // Update a bulk question
//   const updateBulkQuestion = (index, field, value) => {
//     const updatedQuestions = [...bulkQuestions];
//     if (field.startsWith('option')) {
//       const optionIndex = parseInt(field.replace('option', ''));
//       updatedQuestions[index].options[optionIndex] = value;
//     } else {
//       updatedQuestions[index][field] = value;
//     }
//     setBulkQuestions(updatedQuestions);
//   };

//   // Remove a bulk question
//   const removeBulkQuestion = (index) => {
//     setBulkQuestions(bulkQuestions.filter((_, i) => i !== index));
//     toast({
//       description: 'Question removed',
//     });
//   };

//   // Delete an existing question
//   const handleDeleteQuestion = async (id) => {
//     if (window.confirm('Are you sure you want to delete this question?')) {
//       try {
//         setIsLoading(true);
//         await examService.deleteQuestion(id);
//         await fetchQuestions();
//         toast({
//           description: 'Question deleted successfully',
//         });
//       } catch (error) {
//         toast({
//           title: 'Error',
//           description: `Failed to delete question: ${error.response?.data?.message || error.message}`,
//           variant: 'destructive',
//         });
//       } finally {
//         setIsLoading(false);
//       }
//     }
//   };

//   // Open chatbot for bulk question generation
//   const openChatbot = () => {
//     const chatbotButton = document.querySelector('.rounded-full.w-12.h-12');
//     if (chatbotButton) {
//       chatbotButton.click();
//       toast({
//         title: 'Chatbot',
//         description: 'Opened chatbot. Ask: "Generate 5 questions in JSON" and copy the JSON response.',
//       });
//     } else {
//       toast({
//         title: 'Error',
//         description: 'Chatbot not found. Try again later.',
//         variant: 'destructive',
//       });
//     }
//   };

//   // Search and filter questions
//   const filteredQuestions = questions.filter(q => 
//     q.text?.toLowerCase().includes(searchQuery?.toLowerCase())
//   );

//   // Pagination
//   const totalPages = Math.ceil(filteredQuestions.length / ITEMS_PER_PAGE);
//   const paginatedQuestions = filteredQuestions.slice(
//     (currentPage - 1) * ITEMS_PER_PAGE,
//     currentPage * ITEMS_PER_PAGE
//   );

//   // Calculate visible page range
//   const getPageNumbers = () => {
//     const totalPageNumbers = 5;
//     if (totalPages <= totalPageNumbers) {
//       return Array.from({ length: totalPages }, (_, i) => i + 1);
//     }

//     const leftSiblingIndex = Math.max(currentPage - 1, 1);
//     const rightSiblingIndex = Math.min(currentPage + 1, totalPages);

//     const shouldShowLeftDots = leftSiblingIndex > 2;
//     const shouldShowRightDots = rightSiblingIndex < totalPages - 1;

//     if (!shouldShowLeftDots && shouldShowRightDots) {
//       let leftItemCount = 3;
//       let leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);
//       return [...leftRange, '...', totalPages];
//     }

//     if (shouldShowLeftDots && !shouldShowRightDots) {
//       let rightItemCount = 3;
//       let rightRange = Array.from(
//         { length: rightItemCount }, 
//         (_, i) => totalPages - rightItemCount + i + 1
//       );
//       return [1, '...', ...rightRange];
//     }

//     if (shouldShowLeftDots && shouldShowRightDots) {
//       let middleRange = [leftSiblingIndex, currentPage, rightSiblingIndex];
//       return [1, '...', ...middleRange, '...', totalPages];
//     }
//   };

//   return (
//     <Card className="max-w-7xl mx-auto">
//       <CardHeader>
//         <CardTitle className="text-2xl flex items-center">
//           <Info className="h-5 w-5 mr-2" />
//           Manage Questions
//         </CardTitle>
//         <CardDescription>
//           Create, import, and manage exam questions from a single dashboard
//         </CardDescription>
//       </CardHeader>
//       <CardContent>
//         <Tabs defaultValue="single" className="w-full">
//           <TabsList className="grid w-full grid-cols-3 mb-6">
//             <TabsTrigger value="single">Add Single Question</TabsTrigger>
//             <TabsTrigger value="bulk">Add Multiple Questions</TabsTrigger>
//             <TabsTrigger value="existing">Existing Questions ({questions.length})</TabsTrigger>
//           </TabsList>

//           {/* Single Question Tab */}
//           <TabsContent value="single">
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-lg">Create New Question</CardTitle>
//                 <CardDescription>
//                   Add a single question with options and a correct answer
//                 </CardDescription>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <div className="space-y-3">
//                   <label className="block text-sm font-medium">
//                     Question Text <span className="text-red-500">*</span>
//                   </label>
//                   <Input
//                     placeholder="e.g., What is the capital city of Brazil?"
//                     value={singleQuestion.text}
//                     onChange={(e) => setSingleQuestion({ ...singleQuestion, text: e.target.value })}
//                     className="w-full"
//                   />
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   {singleQuestion.options.map((option, index) => (
//                     <div key={index} className="space-y-2">
//                       <label className="block text-sm font-medium">
//                         Option {index + 1} <span className="text-red-500">*</span>
//                       </label>
//                       <Input
//                         placeholder={`e.g., ${index === 0 ? 'Rio de Janeiro' : index === 1 ? 'São Paulo' : index === 2 ? 'Brasília' : 'Salvador'}`}
//                         value={option}
//                         onChange={(e) => {
//                           const newOptions = [...singleQuestion.options];
//                           newOptions[index] = e.target.value;
//                           setSingleQuestion({ ...singleQuestion, options: newOptions });
//                         }}
//                       />
//                     </div>
//                   ))}
//                 </div>

//                 <div className="space-y-2">
//                   <label className="block text-sm font-medium">
//                     Correct Answer <span className="text-red-500">*</span>
//                   </label>
//                   <TooltipProvider>
//                     <Tooltip>
//                       <TooltipTrigger asChild>
//                         <div className="relative">
//                           <Input
//                             placeholder="e.g., Brasília"
//                             value={singleQuestion.correctAnswer}
//                             onChange={(e) => setSingleQuestion({ ...singleQuestion, correctAnswer: e.target.value })}
//                           />
//                           <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//                         </div>
//                       </TooltipTrigger>
//                       <TooltipContent>
//                         Must match one of the options exactly
//                       </TooltipContent>
//                     </Tooltip>
//                   </TooltipProvider>
//                 </div>

//                 <Button 
//                   onClick={handleCreateSingleQuestion} 
//                   disabled={isLoading} 
//                   className="w-full"
//                 >
//                   {isLoading ? 'Creating...' : 'Save Question'}
//                 </Button>
//               </CardContent>
//             </Card>
//           </TabsContent>

//           {/* Bulk Questions Tab */}
//           <TabsContent value="bulk">
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-lg flex items-center justify-between">
//                   <span>Add Multiple Questions</span>
//                   <div className="flex gap-2">
//                     <Button variant="outline" size="sm" onClick={openChatbot}>
//                       <MessageSquare className="h-4 w-4 mr-2" />
//                       AI Generate
//                     </Button>
//                     <Button 
//                       variant="outline" 
//                       size="sm" 
//                       onClick={() => fileInputRef.current.click()}
//                     >
//                       <Upload className="h-4 w-4 mr-2" />
//                       Import JSON
//                     </Button>
//                     <input
//                       type="file"
//                       accept="application/json"
//                       ref={fileInputRef}
//                       className="hidden"
//                       onChange={handleFileUpload}
//                     />
//                   </div>
//                 </CardTitle>
//                 <CardDescription>
//                   Create multiple questions at once or upload from a JSON file
//                 </CardDescription>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <Alert>
//                   <Info className="h-4 w-4" />
//                   <AlertTitle>JSON Format</AlertTitle>
//                   <AlertDescription className="text-xs">
//                     <code>{`[{ "text": "Question?", "options": ["Option1", "Option2", "Option3", "Option4"], "correctAnswer": "Option3" }]`}</code>
//                   </AlertDescription>
//                 </Alert>

//                 <div className="flex justify-between items-center">
//                   <h3 className="text-sm font-medium">
//                     Questions ({bulkQuestions.length})
//                   </h3>
//                   <Button size="sm" onClick={addBulkQuestion}>
//                     <Plus className="h-4 w-4 mr-2" />
//                     Add Question
//                   </Button>
//                 </div>

//                 <div id="bulk-questions-section" className="max-h-[400px] overflow-y-auto space-y-2 pr-1">
//                   {bulkQuestions.length === 0 ? (
//                     <div className="flex flex-col items-center justify-center p-8 border border-dashed rounded-md text-center">
//                       <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
//                       <p className="text-sm text-muted-foreground">No questions added yet</p>
//                       <p className="text-xs text-muted-foreground mt-1">
//                         Click "Add Question" or import from a JSON file
//                       </p>
//                     </div>
//                   ) : (
//                     <Accordion 
//                       type="single" 
//                       collapsible
//                       value={activeAccordion}
//                       onValueChange={setActiveAccordion}
//                     >
//                       {bulkQuestions.map((question, qIndex) => (
//                         <AccordionItem 
//                           key={qIndex} 
//                           value={`question-${qIndex}`}
//                           className="border rounded-md mb-2"
//                         >
//                           <AccordionTrigger className="px-4 py-2 hover:no-underline">
//                             <div className="flex items-center justify-between w-full pr-4">
//                               <div className="flex items-center">
//                                 <Badge variant="outline" className="mr-2">
//                                   {qIndex + 1}
//                                 </Badge>
//                                 <span className="text-sm truncate max-w-[400px]">
//                                   {question.text || 'Untitled Question'}
//                                 </span>
//                               </div>
//                               <Button
//                                 variant="ghost"
//                                 size="sm"
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   removeBulkQuestion(qIndex);
//                                 }}
//                               >
//                                 <Trash2 className="h-4 w-4 text-red-500" />
//                               </Button>
//                             </div>
//                           </AccordionTrigger>
//                           <AccordionContent className="px-4 py-2">
//                             <div className="space-y-3">
//                               <div className="space-y-2">
//                                 <label className="block text-sm font-medium">
//                                   Question Text <span className="text-red-500">*</span>
//                                 </label>
//                                 <Input
//                                   placeholder="Enter your question"
//                                   value={question.text}
//                                   onChange={(e) => updateBulkQuestion(qIndex, 'text', e.target.value)}
//                                 />
//                               </div>

//                               <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                                 {question.options.map((option, oIndex) => (
//                                   <div key={oIndex} className="space-y-1">
//                                     <label className="block text-xs font-medium">
//                                       Option {oIndex + 1} <span className="text-red-500">*</span>
//                                     </label>
//                                     <Input
//                                       placeholder={`Option ${oIndex + 1}`}
//                                       value={option}
//                                       onChange={(e) => updateBulkQuestion(qIndex, `option${oIndex}`, e.target.value)}
//                                     />
//                                   </div>
//                                 ))}
//                               </div>

//                               <div className="space-y-1">
//                                 <label className="block text-xs font-medium">
//                                   Correct Answer <span className="text-red-500">*</span>
//                                 </label>
//                                 <Input
//                                   placeholder="Must match one of the options"
//                                   value={question.correctAnswer}
//                                   onChange={(e) => updateBulkQuestion(qIndex, 'correctAnswer', e.target.value)}
//                                 />
//                               </div>
//                             </div>
//                           </AccordionContent>
//                         </AccordionItem>
//                       ))}
//                     </Accordion>
//                   )}
//                 </div>

//                 {bulkQuestions.length > 0 && (
//                   <Button 
//                     onClick={handleCreateBulkQuestions} 
//                     disabled={isLoading} 
//                     className="w-full"
//                   >
//                     {isLoading ? 'Creating...' : `Save ${bulkQuestions.length} Questions`}
//                   </Button>
//                 )}
//               </CardContent>
//             </Card>
//           </TabsContent>

//           {/* Existing Questions Tab */}
//           <TabsContent value="existing">
//             <Card>
//               <CardHeader>
//                 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
//                   <CardTitle className="text-lg">Existing Questions</CardTitle>
//                   <div className="relative w-full sm:w-64">
//                     <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//                     <Input
//                       placeholder="Search questions..."
//                       value={searchQuery}
//                       onChange={(e) => {
//                         setSearchQuery(e.target.value);
//                         setCurrentPage(1);
//                       }}
//                       className="pl-8"
//                     />
//                   </div>
//                 </div>
//               </CardHeader>
//               <CardContent>
//                 {isLoading ? (
//                   <div className="flex justify-center p-8">
//                     <div className="animate-pulse flex space-x-4">
//                       <div className="rounded-full bg-slate-200 h-10 w-10"></div>
//                       <div className="flex-1 space-y-6">
//                         <div className="h-2 bg-slate-200 rounded"></div>
//                         <div className="space-y-3">
//                           <div className="grid grid-cols-3 gap-4">
//                             <div className="h-2 bg-slate-200 rounded col-span-2"></div>
//                             <div className="h-2 bg-slate-200 rounded col-span-1"></div>
//                           </div>
//                           <div className="h-2 bg-slate-200 rounded"></div>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 ) : filteredQuestions.length === 0 ? (
//                   <div className="text-center p-8">
//                     <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
//                     <p className="text-muted-foreground">
//                       {searchQuery ? 'No questions match your search' : 'No questions found'}
//                     </p>
//                   </div>
//                 ) : (
//                   <>
//                     <div className="rounded-md border overflow-hidden">
//                       <Table>
//                         <TableHeader>
//                           <TableRow>
//                             <TableHead className="w-[60%]">Question</TableHead>
//                             <TableHead className="w-[30%]">Answer</TableHead>
//                             <TableHead className="w-[10%]">Actions</TableHead>
//                           </TableRow>
//                         </TableHeader>
//                         <TableBody>
//                           {paginatedQuestions.map((question, index) => (
//                             <TableRow key={question._id || index}>
//                               <TableCell className="align-top">
//                                 <div className="font-medium">{question.text}</div>
//                                 <div className="text-xs text-muted-foreground mt-1">
//                                   Options: {question?.options?.join(', ')}
//                                 </div>
//                               </TableCell>
//                               <TableCell className="align-top">
//                                 <Badge>{question.correctAnswer}</Badge>
//                               </TableCell>
//                               <TableCell className="align-top">
//                                 <Button
//                                   variant="destructive"
//                                   size="sm"
//                                   onClick={() => handleDeleteQuestion(question._id)}
//                                 >
//                                   <Trash2 className="h-4 w-4" />
//                                 </Button>
//                               </TableCell>
//                             </TableRow>
//                           ))}
//                         </TableBody>
//                       </Table>
//                     </div>

//                     {/* Improved pagination */}
//                     {totalPages > 1 && (
//                       <div className="flex items-center justify-center space-x-2 mt-4">
//                         <Button 
//                           variant="outline" 
//                           size="sm" 
//                           onClick={() => setCurrentPage(1)} 
//                           disabled={currentPage === 1}
//                         >
//                           First
//                         </Button>
//                         <Button 
//                           variant="outline" 
//                           size="sm" 
//                           onClick={() => setCurrentPage(currentPage - 1)} 
//                           disabled={currentPage === 1}
//                         >
//                           <ChevronLeft className="h-4 w-4" />
//                         </Button>

//                         <div className="flex items-center space-x-1">
//                           {getPageNumbers().map((number, i) => (
//                             number === '...' ? (
//                               <span key={`ellipsis-${i}`} className="px-2">...</span>
//                             ) : (
//                               <Button
//                                 key={number}
//                                 variant={currentPage === number ? "default" : "outline"}
//                                 size="sm"
//                                 className="w-8 h-8 p-0"
//                                 onClick={() => setCurrentPage(number)}
//                               >
//                                 {number}
//                               </Button>
//                             )
//                           ))}
//                         </div>

//                         <Button 
//                           variant="outline" 
//                           size="sm" 
//                           onClick={() => setCurrentPage(currentPage + 1)} 
//                           disabled={currentPage === totalPages}
//                         >
//                           <ChevronRight className="h-4 w-4" />
//                         </Button>
//                         <Button 
//                           variant="outline" 
//                           size="sm" 
//                           onClick={() => setCurrentPage(totalPages)} 
//                           disabled={currentPage === totalPages}
//                         >
//                           Last
//                         </Button>
//                       </div>
//                     )}

//                     <div className="text-xs text-center text-muted-foreground mt-2">
//                       Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredQuestions.length)} of {filteredQuestions.length} questions
//                     </div>
//                   </>
//                 )}
//               </CardContent>
//             </Card>
//           </TabsContent>
//         </Tabs>
//       </CardContent>
//     </Card>
//   );
// };

// export default ManageQuestions;
// import React, { useState, useEffect, useRef } from 'react';
// import { useToast } from '@/components/ui/use-toast';
// import {
//   Card,
//   CardContent,
//   CardHeader,
//   CardTitle,
//   CardDescription,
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
//   Tooltip,
//   TooltipContent,
//   TooltipProvider,
//   TooltipTrigger,
// } from '@/components/ui/tooltip';
// import {
//   Alert,
//   AlertDescription,
//   AlertTitle,
// } from '@/components/ui/alert';
// import {
//   Tabs,
//   TabsContent,
//   TabsList,
//   TabsTrigger,
// } from '@/components/ui/tabs';
// import {
//   Info,
//   Plus,
//   Trash2,
//   Upload,
//   MessageSquare,
//   Search,
//   ChevronLeft,
//   ChevronRight,
//   AlertCircle,
// } from 'lucide-react';
// import { Badge } from '@/components/ui/badge';
// import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
// import { Checkbox } from '@/components/ui/checkbox'; // Import Checkbox component
// import Select from 'react-select';
// import examService from '@/lib/examService';

// const ITEMS_PER_PAGE = 10;

// // Custom styles for react-select to match your UI
// const customStyles = {
//   control: (provided) => ({
//     ...provided,
//     borderColor: 'hsl(var(--input))',
//     padding: '0.25rem',
//     boxShadow: 'none',
//     '&:hover': {
//       borderColor: 'hsl(var(--input))',
//     },
//   }),
//   menu: (provided) => ({
//     ...provided,
//     backgroundColor: 'hsl(var(--background))',
//     border: '1px solid hsl(var(--border))',
//     borderRadius: '0.375rem',
//   }),
//   option: (provided, state) => ({
//     ...provided,
//     backgroundColor: state.isSelected
//       ? 'hsl(var(--primary))'
//       : state.isFocused
//       ? 'hsl(var(--muted))'
//       : 'transparent',
//     color: state.isSelected ? 'hsl(var(--primary-foreground))' : 'hsl(var(--foreground))',
//     '&:hover': {
//       backgroundColor: 'hsl(var(--muted))',
//     },
//   }),
//   singleValue: (provided) => ({
//     ...provided,
//     color: 'hsl(var(--foreground))',
//   }),
//   input: (provided) => ({
//     ...provided,
//     color: 'hsl(var(--foreground))',
//   }),
//   placeholder: (provided) => ({
//     ...provided,
//     color: 'hsl(var(--muted-foreground))',
//   }),
// };

// const ManageQuestions = () => {
//   const { toast } = useToast();
//   const [questions, setQuestions] = useState([]);
//   const [singleQuestion, setSingleQuestion] = useState({
//     text: '',
//     options: ['', '', '', ''],
//     correctAnswer: '',
//     topic: '',
//   });
//   const [bulkQuestions, setBulkQuestions] = useState([]);
//   const [globalTopic, setGlobalTopic] = useState(null); // State for global topic
//   const [applyGlobalTopic, setApplyGlobalTopic] = useState(true); // Toggle for applying global topic
//   const [isLoading, setIsLoading] = useState(false);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [topicFilter, setTopicFilter] = useState('all');
//   const [topics, setTopics] = useState(['all']);
//   const [activeAccordion, setActiveAccordion] = useState(null);
//   const fileInputRef = useRef(null);

//   // Fetch existing questions with topic filter
//   const fetchQuestions = async (selectedTopic = topicFilter) => {
//     setIsLoading(true);
//     try {
//       const topic = selectedTopic === 'all' ? undefined : selectedTopic;
//       const response = await examService.getAllQuestions(topic);
//       setQuestions(response || []);
//       const newTopics = [
//         'all',
//         ...new Set(
//           response
//             .filter((q) => q.topic && q.topic.trim() !== '')
//             .map((q) => q.topic)
//         ),
//       ];
//       setTopics(newTopics);
//     } catch (error) {
//       console.error('Failed to fetch questions:', error.message);
//       toast({
//         title: 'Error',
//         description: `Failed to fetch questions: ${error.response?.data?.message || error.message}`,
//         variant: 'destructive',
//       });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchQuestions();
//   }, []);

//   useEffect(() => {
//     fetchQuestions(topicFilter);
//   }, [topicFilter]);

//   // Validate a single question
//   const validateQuestion = (question) => {
//     if (!question.text || question.options.some((opt) => !opt) || !question.correctAnswer) {
//       return 'Please fill all required fields (question, options, correct answer)';
//     }
//     if (!question.options.includes(question.correctAnswer)) {
//       return 'Correct answer must match one of the options';
//     }
//     return null;
//   };

//   // Handle single question creation
//   const handleCreateSingleQuestion = async () => {
//     const error = validateQuestion(singleQuestion);
//     if (error) {
//       toast({
//         title: 'Error',
//         description: error,
//         variant: 'destructive',
//       });
//       return;
//     }
//     try {
//       setIsLoading(true);
//       const questionToCreate = { ...singleQuestion };
//       if (!questionToCreate.topic) delete questionToCreate.topic;
//       else if (!topics.includes(questionToCreate.topic)) {
//         setTopics([...topics.filter((t) => t !== 'all'), questionToCreate.topic, 'all']);
//       }
//       await examService.createQuestion(questionToCreate);
//       await fetchQuestions();
//       setSingleQuestion({ text: '', options: ['', '', '', ''], correctAnswer: '', topic: '' });
//       toast({
//         title: 'Success',
//         description: 'Question created successfully',
//       });
//     } catch (error) {
//       toast({
//         title: 'Error',
//         description: `Failed to create question: ${error.response?.data?.message || error.message}`,
//         variant: 'destructive',
//       });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Apply global topic to all bulk questions
//   const applyGlobalTopicToAll = () => {
//     if (applyGlobalTopic && globalTopic) {
//       const updatedQuestions = bulkQuestions.map((q) => ({
//         ...q,
//         topic: globalTopic,
//       }));
//       setBulkQuestions(updatedQuestions);
//       toast({
//         description: `Applied topic "${globalTopic}" to all questions.`,
//       });
//     }
//   };

//   // Handle bulk question creation
//   const handleCreateBulkQuestions = async () => {
//     if (bulkQuestions.length === 0) {
//       toast({
//         title: 'Error',
//         description: 'Please add at least one question',
//         variant: 'destructive',
//       });
//       return;
//     }

//     const errors = [];
//     bulkQuestions.forEach((question, index) => {
//       const error = validateQuestion(question);
//       if (error) {
//         errors.push(`Question ${index + 1}: ${error}`);
//       }
//     });

//     if (errors.length > 0) {
//       toast({
//         title: 'Validation Errors',
//         description: errors[0],
//         variant: 'destructive',
//       });
//       return;
//     }

//     try {
//       setIsLoading(true);
//       const questionsToCreate = bulkQuestions.map((question) => {
//         const q = { ...question };
//         // Apply global topic if enabled and globalTopic exists
//         if (applyGlobalTopic && globalTopic) {
//           q.topic = globalTopic;
//         }
//         // Remove topic field only if it's empty or undefined after applying global topic
//         if (!q.topic || q.topic.trim() === '') {
//           delete q.topic;
//         }
//         return q;
//       });

//       console.log('Questions to create:', questionsToCreate); // Log for debugging

//       const newTopics = [
//         ...new Set(
//           questionsToCreate
//             .filter((q) => q.topic && q.topic.trim() !== '')
//             .map((q) => q.topic)
//         ),
//       ].filter((topic) => !topics.includes(topic));
//       if (newTopics.length > 0) {
//         setTopics([...topics.filter((t) => t !== 'all'), ...newTopics, 'all']);
//       }
//       await examService.createBulkQuestions(questionsToCreate);
//       await fetchQuestions();
//       setBulkQuestions([]);
//       setGlobalTopic(null); // Reset global topic after saving
//       setApplyGlobalTopic(true); // Reset toggle
//       toast({
//         title: 'Success',
//         description: `${bulkQuestions.length} questions created successfully`,
//       });
//     } catch (error) {
//       toast({
//         title: 'Error',
//         description: `Failed to create bulk questions: ${error.response?.data?.message || error.message}`,
//         variant: 'destructive',
//       });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Handle file upload for bulk questions
//   const handleFileUpload = (e) => {
//     const file = e.target.files[0];
//     if (!file || !file.type.includes('json')) {
//       toast({
//         title: 'Error',
//         description: 'Please upload a valid JSON file',
//         variant: 'destructive',
//       });
//       return;
//     }

//     const reader = new FileReader();
//     reader.onload = (event) => {
//       try {
//         const data = JSON.parse(event.target.result);
//         if (!Array.isArray(data)) {
//           throw new Error('Invalid format: Array of questions required');
//         }
//         setBulkQuestions(data);
//         const newTopics = [
//           ...new Set(
//             data
//               .filter((q) => q.topic && q.topic.trim() !== '')
//               .map((q) => q.topic)
//           ),
//         ].filter((topic) => !topics.includes(topic));
//         if (newTopics.length > 0) {
//           setTopics([...topics.filter((t) => t !== 'all'), ...newTopics, 'all']);
//         }
//         // If applyGlobalTopic is enabled, override uploaded topics
//         if (applyGlobalTopic && globalTopic) {
//           applyGlobalTopicToAll();
//         }
//         toast({
//           title: 'Success',
//           description: `${data.length} questions loaded from file`,
//         });
//       } catch (error) {
//         toast({
//           title: 'Error',
//           description: `Failed to parse JSON: ${error.message}`,
//           variant: 'destructive',
//         });
//       }
//     };
//     reader.readAsText(file);
//     e.target.value = null;
//   };

//   // Add a new bulk question
//   const addBulkQuestion = () => {
//     const newQuestion = { text: '', options: ['', '', '', ''], correctAnswer: '', topic: applyGlobalTopic && globalTopic ? globalTopic : '' };
//     setBulkQuestions([...bulkQuestions, newQuestion]);
//     setTimeout(() => {
//       const bulkSection = document.getElementById('bulk-questions-section');
//       if (bulkSection) {
//         bulkSection.scrollTop = bulkSection.scrollHeight;
//       }
//       setActiveAccordion(`question-${bulkQuestions.length}`);
//     }, 100);
//   };

//   // Update a bulk question
//   const updateBulkQuestion = (index, field, value) => {
//     const updatedQuestions = [...bulkQuestions];
//     if (field.startsWith('option')) {
//       const optionIndex = parseInt(field.replace('option', ''));
//       updatedQuestions[index].options[optionIndex] = value;
//     } else {
//       updatedQuestions[index][field] = value;
//     }
//     setBulkQuestions(updatedQuestions);
//   };

//   // Remove a bulk question
//   const removeBulkQuestion = (index) => {
//     setBulkQuestions(bulkQuestions.filter((_, i) => i !== index));
//     toast({
//       description: 'Question removed',
//     });
//   };

//   // Delete an existing question
//   const handleDeleteQuestion = async (id) => {
//     if (window.confirm('Are you sure you want to delete this question?')) {
//       try {
//         setIsLoading(true);
//         await examService.deleteQuestion(id);
//         await fetchQuestions();
//         toast({
//           description: 'Question deleted successfully',
//         });
//       } catch (error) {
//         toast({
//           title: 'Error',
//           description: `Failed to delete question: ${error.response?.data?.message || error.message}`,
//           variant: 'destructive',
//         });
//       } finally {
//         setIsLoading(false);
//       }
//     }
//   };

//   // Open chatbot for bulk question generation
//   const openChatbot = () => {
//     const chatbotButton = document.querySelector('.rounded-full.w-12.h-12');
//     if (chatbotButton) {
//       chatbotButton.click();
//       toast({
//         title: 'Chatbot',
//         description: 'Opened chatbot. Ask: "Generate 5 questions in JSON" and copy the JSON response.',
//       });
//     } else {
//       toast({
//         title: 'Error',
//         description: 'Chatbot not found. Try again later.',
//         variant: 'destructive',
//       });
//     }
//   };

//   // Search and filter questions
//   const filteredQuestions = questions.filter((q) =>
//     q.text?.toLowerCase().includes(searchQuery?.toLowerCase())
//   );

//   // Pagination
//   const totalPages = Math.ceil(filteredQuestions.length / ITEMS_PER_PAGE);
//   const paginatedQuestions = filteredQuestions.slice(
//     (currentPage - 1) * ITEMS_PER_PAGE,
//     currentPage * ITEMS_PER_PAGE
//   );

//   // Calculate visible page range
//   const getPageNumbers = () => {
//     const totalPageNumbers = 5;
//     if (totalPages <= totalPageNumbers) {
//       return Array.from({ length: totalPages }, (_, i) => i + 1);
//     }

//     const leftSiblingIndex = Math.max(currentPage - 1, 1);
//     const rightSiblingIndex = Math.min(currentPage + 1, totalPages);

//     const shouldShowLeftDots = leftSiblingIndex > 2;
//     const shouldShowRightDots = rightSiblingIndex < totalPages - 1;

//     if (!shouldShowLeftDots && shouldShowRightDots) {
//       let leftItemCount = 3;
//       let leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);
//       return [...leftRange, '...', totalPages];
//     }

//     if (shouldShowLeftDots && !shouldShowRightDots) {
//       let rightItemCount = 3;
//       let rightRange = Array.from(
//         { length: rightItemCount },
//         (_, i) => totalPages - rightItemCount + i + 1
//       );
//       return [1, '...', ...rightRange];
//     }

//     if (shouldShowLeftDots && shouldShowRightDots) {
//       let middleRange = [leftSiblingIndex, currentPage, rightSiblingIndex];
//       return [1, '...', ...middleRange, '...', totalPages];
//     }
//   };

//   // Prepare options for react-select
//   const topicOptions = (includeAll = false) => {
//     const filteredTopics = includeAll ? topics : topics.filter((topic) => topic !== 'all');
//     return filteredTopics.map((topic) => ({
//       value: topic,
//       label: topic === 'all' ? 'All topics' : topic,
//     }));
//   };

//   return (
//     <Card className="max-w-7xl mx-auto">
//       <CardHeader>
//         <CardTitle className="text-2xl flex items-center">
//           <Info className="h-5 w-5 mr-2" />
//           Manage Questions
//         </CardTitle>
//         <CardDescription>
//           Create, import, and manage exam questions from a single dashboard
//         </CardDescription>
//       </CardHeader>
//       <CardContent>
//         <Tabs defaultValue="single" className="w-full">
//           <TabsList className="grid w-full grid-cols-3 mb-6">
//             <TabsTrigger value="single">Add Single Question</TabsTrigger>
//             <TabsTrigger value="bulk">Add Multiple Questions</TabsTrigger>
//             <TabsTrigger value="existing">Existing Questions ({questions.length})</TabsTrigger>
//           </TabsList>

//           {/* Single Question Tab */}
//           <TabsContent value="single">
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-lg">Create New Question</CardTitle>
//                 <CardDescription>
//                   Add a single question with options and a correct answer
//                 </CardDescription>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <div className="space-y-3">
//                   <label className="block text-sm font-medium">
//                     Topic
//                   </label>
//                   <Select
//                     options={topicOptions()}
//                     value={singleQuestion.topic ? { value: singleQuestion.topic, label: singleQuestion.topic } : null}
//                     onChange={(option) => setSingleQuestion({ ...singleQuestion, topic: option ? option.value : '' })}
//                     onInputChange={(inputValue) => {
//                       if (inputValue && !topics.includes(inputValue)) {
//                         setTopics([...topics.filter((t) => t !== 'all'), inputValue, 'all']);
//                       }
//                     }}
//                     onCreateOption={(inputValue) => {
//                       setTopics([...topics.filter((t) => t !== 'all'), inputValue, 'all']);
//                       setSingleQuestion({ ...singleQuestion, topic: inputValue });
//                     }}
//                     isClearable
//                     placeholder="Type or select a topic (optional)"
//                     styles={customStyles}
//                     isSearchable
//                     createOptionPosition="first"
//                   />
//                 </div>
//                 <div className="space-y-3">
//                   <label className="block text-sm font-medium">
//                     Question Text <span className="text-red-500">*</span>
//                   </label>
//                   <Input
//                     placeholder="e.g., What is the capital city of Brazil?"
//                     value={singleQuestion.text}
//                     onChange={(e) => setSingleQuestion({ ...singleQuestion, text: e.target.value })}
//                     className="w-full"
//                   />
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   {singleQuestion.options.map((option, index) => (
//                     <div key={index} className="space-y-2">
//                       <label className="block text-sm font-medium">
//                         Option {index + 1} <span className="text-red-500">*</span>
//                       </label>
//                       <Input
//                         placeholder={`e.g., ${index === 0 ? 'Rio de Janeiro' : index === 1 ? 'São Paulo' : index === 2 ? 'Brasília' : 'Salvador'}`}
//                         value={option}
//                         onChange={(e) => {
//                           const newOptions = [...singleQuestion.options];
//                           newOptions[index] = e.target.value;
//                           setSingleQuestion({ ...singleQuestion, options: newOptions });
//                         }}
//                       />
//                     </div>
//                   ))}
//                 </div>

//                 <div className="space-y-2">
//                   <label className="block text-sm font-medium">
//                     Correct Answer <span className="text-red-500">*</span>
//                   </label>
//                   <TooltipProvider>
//                     <Tooltip>
//                       <TooltipTrigger asChild>
//                         <div className="relative">
//                           <Input
//                             placeholder="e.g., Brasília"
//                             value={singleQuestion.correctAnswer}
//                             onChange={(e) => setSingleQuestion({ ...singleQuestion, correctAnswer: e.target.value })}
//                           />
//                           <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//                         </div>
//                       </TooltipTrigger>
//                       <TooltipContent>
//                         Must match one of the options exactly
//                       </TooltipContent>
//                     </Tooltip>
//                   </TooltipProvider>
//                 </div>

//                 <Button
//                   onClick={handleCreateSingleQuestion}
//                   disabled={isLoading}
//                   className="w-full"
//                 >
//                   {isLoading ? 'Creating...' : 'Save Question'}
//                 </Button>
//               </CardContent>
//             </Card>
//           </TabsContent>

//           {/* Bulk Questions Tab */}
//           <TabsContent value="bulk">
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-lg flex items-center justify-between">
//                   <span>Add Multiple Questions</span>
//                   <div className="flex gap-2">
//                     <Button variant="outline" size="sm" onClick={openChatbot}>
//                       <MessageSquare className="h-4 w-4 mr-2" />
//                       AI Generate
//                     </Button>
//                     <Button
//                       variant="outline"
//                       size="sm"
//                       onClick={() => fileInputRef.current.click()}
//                     >
//                       <Upload className="h-4 w-4 mr-2" />
//                       Import JSON
//                     </Button>
//                     <input
//                       type="file"
//                       accept="application/json"
//                       ref={fileInputRef}
//                       className="hidden"
//                       onChange={handleFileUpload}
//                     />
//                   </div>
//                 </CardTitle>
//                 <CardDescription>
//                   Create multiple questions at once or upload from a JSON file
//                 </CardDescription>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <Alert>
//                   <Info className="h-4 w-4" />
//                   <AlertTitle>JSON Format</AlertTitle>
//                   <AlertDescription className="text-xs">
//                     <code>{`[{ "text": "Question?", "options": ["Option1", "Option2", "Option3", "Option4"], "correctAnswer": "Option3", "topic": "TopicName" }]`}</code>
//                   </AlertDescription>
//                 </Alert>

//                 {/* Global Topic Selection */}
//                 <div className="space-y-3">
//                   <label className="block text-sm font-medium">
//                     Default Topic for All Questions
//                   </label>
//                   <Select
//                     options={topicOptions()}
//                     value={globalTopic ? { value: globalTopic, label: globalTopic } : null}
//                     onChange={(option) => {
//                       const newTopic = option ? option.value : null;
//                       setGlobalTopic(newTopic);
//                       if (applyGlobalTopic && newTopic) {
//                         applyGlobalTopicToAll();
//                       }
//                     }}
//                     onInputChange={(inputValue) => {
//                       if (inputValue && !topics.includes(inputValue)) {
//                         setTopics([...topics.filter((t) => t !== 'all'), inputValue, 'all']);
//                       }
//                     }}
//                     onCreateOption={(inputValue) => {
//                       setTopics([...topics.filter((t) => t !== 'all'), inputValue, 'all']);
//                       setGlobalTopic(inputValue);
//                       if (applyGlobalTopic) {
//                         applyGlobalTopicToAll();
//                       }
//                     }}
//                     isClearable
//                     placeholder="Type or select a topic (optional)"
//                     styles={customStyles}
//                     isSearchable
//                     createOptionPosition="first"
//                   />
//                   <div className="flex items-center space-x-2">
//                     <Checkbox
//                       id="apply-global-topic"
//                       checked={applyGlobalTopic}
//                       onCheckedChange={(checked) => {
//                         setApplyGlobalTopic(checked);
//                         if (checked && globalTopic) {
//                           applyGlobalTopicToAll();
//                         }
//                       }}
//                     />
//                     <label htmlFor="apply-global-topic" className="text-sm text-muted-foreground">
//                       Apply this topic to all questions
//                     </label>
//                   </div>
//                   {applyGlobalTopic && globalTopic && (
//                     <p className="text-xs text-muted-foreground">
//                       The topic <span className="font-medium">{globalTopic}</span> will be applied to all questions below.
//                     </p>
//                   )}
//                 </div>

//                 <div className="flex justify-between items-center">
//                   <h3 className="text-sm font-medium">
//                     Questions ({bulkQuestions.length})
//                   </h3>
//                   <Button size="sm" onClick={addBulkQuestion}>
//                     <Plus className="h-4 w-4 mr-2" />
//                     Add Question
//                   </Button>
//                 </div>

//                 <div id="bulk-questions-section" className="max-h-[400px] overflow-y-auto space-y-2 pr-1">
//                   {bulkQuestions.length === 0 ? (
//                     <div className="flex flex-col items-center justify-center p-8 border border-dashed rounded-md text-center">
//                       <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
//                       <p className="text-sm text-muted-foreground">No questions added yet</p>
//                       <p className="text-xs text-muted-foreground mt-1">
//                         Click "Add Question" or import from a JSON file
//                       </p>
//                     </div>
//                   ) : (
//                     <Accordion
//                       type="single"
//                       collapsible
//                       value={activeAccordion}
//                       onValueChange={setActiveAccordion}
//                     >
//                       {bulkQuestions.map((question, qIndex) => (
//                         <AccordionItem
//                           key={qIndex}
//                           value={`question-${qIndex}`}
//                           className="border rounded-md mb-2"
//                         >
//                           <AccordionTrigger className="px-4 py-2 hover:no-underline">
//                             <div className="flex items-center justify-between w-full pr-4">
//                               <div className="flex items-center">
//                                 <Badge variant="outline" className="mr-2">
//                                   {qIndex + 1}
//                                 </Badge>
//                                 <span className="text-sm truncate max-w-[400px]">
//                                   {question.text || 'Untitled Question'}
//                                 </span>
//                               </div>
//                               <Button
//                                 variant="ghost"
//                                 size="sm"
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   removeBulkQuestion(qIndex);
//                                 }}
//                               >
//                                 <Trash2 className="h-4 w-4 text-red-500" />
//                               </Button>
//                             </div>
//                           </AccordionTrigger>
//                           <AccordionContent className="px-4 py-2">
//                             <div className="space-y-3">
//                               <div className="space-y-2">
//                                 <label className="block text-sm font-medium">
//                                   Topic
//                                 </label>
//                                 {applyGlobalTopic && globalTopic ? (
//                                   <Input
//                                     value={globalTopic}
//                                     disabled
//                                     className="bg-muted"
//                                     placeholder="Topic set by default topic above"
//                                   />
//                                 ) : (
//                                   <Select
//                                     options={topicOptions()}
//                                     value={question.topic ? { value: question.topic, label: question.topic } : null}
//                                     onChange={(option) => updateBulkQuestion(qIndex, 'topic', option ? option.value : '')}
//                                     onInputChange={(inputValue) => {
//                                       if (inputValue && !topics.includes(inputValue)) {
//                                         setTopics([...topics.filter((t) => t !== 'all'), inputValue, 'all']);
//                                       }
//                                     }}
//                                     onCreateOption={(inputValue) => {
//                                       setTopics([...topics.filter((t) => t !== 'all'), inputValue, 'all']);
//                                       updateBulkQuestion(qIndex, 'topic', inputValue);
//                                     }}
//                                     isClearable
//                                     placeholder="Type or select a topic (optional)"
//                                     styles={customStyles}
//                                     isSearchable
//                                     createOptionPosition="first"
//                                   />
//                                 )}
//                               </div>
//                               <div className="space-y-2">
//                                 <label className="block text-sm font-medium">
//                                   Question Text <span className="text-red-500">*</span>
//                                 </label>
//                                 <Input
//                                   placeholder="Enter your question"
//                                   value={question.text}
//                                   onChange={(e) => updateBulkQuestion(qIndex, 'text', e.target.value)}
//                                 />
//                               </div>

//                               <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                                 {question.options.map((option, oIndex) => (
//                                   <div key={oIndex} className="space-y-1">
//                                     <label className="block text-xs font-medium">
//                                       Option {oIndex + 1} <span className="text-red-500">*</span>
//                                     </label>
//                                     <Input
//                                       placeholder={`Option ${oIndex + 1}`}
//                                       value={option}
//                                       onChange={(e) => updateBulkQuestion(qIndex, `option${oIndex}`, e.target.value)}
//                                     />
//                                   </div>
//                                 ))}
//                               </div>

//                               <div className="space-y-1">
//                                 <label className="block text-xs font-medium">
//                                   Correct Answer <span className="text-red-500">*</span>
//                                 </label>
//                                 <Input
//                                   placeholder="Must match one of the options"
//                                   value={question.correctAnswer}
//                                   onChange={(e) => updateBulkQuestion(qIndex, 'correctAnswer', e.target.value)}
//                                 />
//                               </div>
//                             </div>
//                           </AccordionContent>
//                         </AccordionItem>
//                       ))}
//                     </Accordion>
//                   )}
//                 </div>

//                 {bulkQuestions.length > 0 && (
//                   <Button
//                     onClick={handleCreateBulkQuestions}
//                     disabled={isLoading}
//                     className="w-full"
//                   >
//                     {isLoading ? 'Creating...' : `Save ${bulkQuestions.length} Questions`}
//                   </Button>
//                 )}
//               </CardContent>
//             </Card>
//           </TabsContent>

//           {/* Existing Questions Tab */}
//           <TabsContent value="existing">
//             <Card>
//               <CardHeader>
//                 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
//                   <CardTitle className="text-lg">Existing Questions</CardTitle>
//                   <div className="flex gap-2 w-full sm:w-auto">
//                     <div className="relative flex-1 sm:w-64">
//                       <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//                       <Input
//                         placeholder="Search questions..."
//                         value={searchQuery}
//                         onChange={(e) => {
//                           setSearchQuery(e.target.value);
//                           setCurrentPage(1);
//                         }}
//                         className="pl-8"
//                       />
//                     </div>
//                     <div className="w-[180px]">
//                       <Select
//                         options={topicOptions(true)}
//                         value={topicFilter ? { value: topicFilter, label: topicFilter === 'all' ? 'All topics' : topicFilter } : null}
//                         onChange={(option) => {
//                           setTopicFilter(option ? option.value : 'all');
//                           setCurrentPage(1);
//                         }}
//                         placeholder="Filter by topic"
//                         styles={customStyles}
//                         isSearchable
//                         isClearable
//                       />
//                     </div>
//                   </div>
//                 </div>
//               </CardHeader>
//               <CardContent>
//                 {isLoading ? (
//                   <div className="flex justify-center p-8">
//                     <div className="animate-pulse flex space-x-4">
//                       <div className="rounded-full bg-slate-200 h-10 w-10"></div>
//                       <div className="flex-1 space-y-6">
//                         <div className="h-2 bg-slate-200 rounded"></div>
//                         <div className="space-y-3">
//                           <div className="grid grid-cols-3 gap-4">
//                             <div className="h-2 bg-slate-200 rounded col-span-2"></div>
//                             <div className="h-2 bg-slate-200 rounded col-span-1"></div>
//                           </div>
//                           <div className="h-2 bg-slate-200 rounded"></div>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 ) : filteredQuestions.length === 0 ? (
//                   <div className="text-center p-8">
//                     <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
//                     <p className="text-muted-foreground">
//                       {searchQuery || topicFilter !== 'all' ? 'No questions match your search or filter' : 'No questions found'}
//                     </p>
//                   </div>
//                 ) : (
//                   <>
//                     <div className="rounded-md border overflow-hidden">
//                       <Table>
//                         <TableHeader>
//                           <TableRow>
//                             <TableHead className="w-[50%]">Question</TableHead>
//                             <TableHead className="w-[20%]">Topic</TableHead>
//                             <TableHead className="w-[20%]">Answer</TableHead>
//                             <TableHead className="w-[10%]">Actions</TableHead>
//                           </TableRow>
//                         </TableHeader>
//                         <TableBody>
//                           {paginatedQuestions.map((question, index) => (
//                             <TableRow key={question._id || index}>
//                               <TableCell className="align-top">
//                                 <div className="font-medium">{question.text}</div>
//                                 <div className="text-xs text-muted-foreground mt-1">
//                                   Options: {question?.options?.join(', ')}
//                                 </div>
//                               </TableCell>
//                               <TableCell className="align-top">
//                                 {question.topic || 'N/A'}
//                               </TableCell>
//                               <TableCell className="align-top">
//                                 <Badge>{question.correctAnswer}</Badge>
//                               </TableCell>
//                               <TableCell className="align-top">
//                                 <Button
//                                   variant="destructive"
//                                   size="sm"
//                                   onClick={() => handleDeleteQuestion(question._id)}
//                                 >
//                                   <Trash2 className="h-4 w-4" />
//                                 </Button>
//                               </TableCell>
//                             </TableRow>
//                           ))}
//                         </TableBody>
//                       </Table>
//                     </div>

//                     {totalPages > 1 && (
//                       <div className="flex items-center justify-center space-x-2 mt-4">
//                         <Button
//                           variant="outline"
//                           size="sm"
//                           onClick={() => setCurrentPage(1)}
//                           disabled={currentPage === 1}
//                         >
//                           First
//                         </Button>
//                         <Button
//                           variant="outline"
//                           size="sm"
//                           onClick={() => setCurrentPage(currentPage - 1)}
//                           disabled={currentPage === 1}
//                         >
//                           <ChevronLeft className="h-4 w-4" />
//                         </Button>

//                         <div className="flex items-center space-x-1">
//                           {getPageNumbers().map((number, i) =>
//                             number === '...' ? (
//                               <span key={`ellipsis-${i}`} className="px-2">...</span>
//                             ) : (
//                               <Button
//                                 key={number}
//                                 variant={currentPage === number ? 'default' : 'outline'}
//                                 size="sm"
//                                 className="w-8 h-8 p-0"
//                                 onClick={() => setCurrentPage(number)}
//                               >
//                                 {number}
//                               </Button>
//                             )
//                           )}
//                         </div>

//                         <Button
//                           variant="outline"
//                           size="sm"
//                           onClick={() => setCurrentPage(currentPage + 1)}
//                           disabled={currentPage === totalPages}
//                         >
//                           <ChevronRight className="h-4 w-4" />
//                         </Button>
//                         <Button
//                           variant="outline"
//                           size="sm"
//                           onClick={() => setCurrentPage(totalPages)}
//                           disabled={currentPage === totalPages}
//                         >
//                           Last
//                         </Button>
//                       </div>
//                     )}

//                     <div className="text-xs text-center text-muted-foreground mt-2">
//                       Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
//                       {Math.min(currentPage * ITEMS_PER_PAGE, filteredQuestions.length)} of{' '}
//                       {filteredQuestions.length} questions
//                     </div>
//                   </>
//                 )}
//               </CardContent>
//             </Card>
//           </TabsContent>
//         </Tabs>
//       </CardContent>
//     </Card>
//   );
// };

// export default ManageQuestions;

import React, { useState, useEffect, useRef } from 'react';
import { useToast } from '@/components/ui/use-toast';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Info,
  Plus,
  Trash2,
  Upload,
  MessageSquare,
  Search,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import Select from 'react-select';
import examService from '@/lib/examService';

const ITEMS_PER_PAGE = 10;

const customStyles = {
  control: (provided) => ({
    ...provided,
    borderColor: 'hsl(var(--input))',
    padding: '0.25rem',
    boxShadow: 'none',
    '&:hover': {
      borderColor: 'hsl(var(--input))',
    },
  }),
  menu: (provided) => ({
    ...provided,
    backgroundColor: 'hsl(var(--background))',
    border: '1px solid hsl(var(--border))',
    borderRadius: '0.375rem',
  }),
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isSelected
      ? 'hsl(var(--primary))'
      : state.isFocused
        ? 'hsl(var(--muted))'
        : 'transparent',
    color: state.isSelected ? 'hsl(var(--primary-foreground))' : 'hsl(var(--foreground))',
    '&:hover': {
      backgroundColor: 'hsl(var(--muted))',
    },
  }),
  singleValue: (provided) => ({
    ...provided,
    color: 'hsl(var(--foreground))',
  }),
  input: (provided) => ({
    ...provided,
    color: 'hsl(var(--foreground))',
  }),
  placeholder: (provided) => ({
    ...provided,
    color: 'hsl(var(--muted-foreground))',
  }),
};

const ManageQuestions = () => {
  const { toast } = useToast();
  const [questions, setQuestions] = useState([]);
  const [singleQuestion, setSingleQuestion] = useState({
    text: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    topic: '',
    explanation: '',
  });
  const [bulkQuestions, setBulkQuestions] = useState([]);
  const [comprehensiveQuestion, setComprehensiveQuestion] = useState({
    text: '',
    topic: '',
    subQuestions: [],
  });
  const [globalTopic, setGlobalTopic] = useState(null);
  const [applyGlobalTopic, setApplyGlobalTopic] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState('all');
  const [topics, setTopics] = useState(['all']);
  const [activeAccordion, setActiveAccordion] = useState(null);
  const fileInputRef = useRef(null);
  const [selectedQuestions, setSelectedQuestions] = useState(new Set());
  const [isSelectAllChecked, setIsSelectAllChecked] = useState(false);
  const [showDeleteSelected, setShowDeleteSelected] = useState(false);
  const [questionStats, setQuestionStats] = useState({
    totalQuestions: 0,
    totalByTopic: {},
    recentlyAdded: 0,
    lastAddedDate: null
  });
  
  const fetchQuestions = async (selectedTopic = topicFilter) => {
    setIsLoading(true);
    try {
      const topic = selectedTopic === 'all' ? undefined : selectedTopic;
      const response = await examService.getAllQuestions(topic);
      setQuestions(response || []);
      const newTopics = [
        'all',
        ...new Set(
          response
            .filter((q) => q.topic && q.topic.trim() !== '')
            .map((q) => q.topic)
        ),
      ];
      setTopics(newTopics);
    } catch (error) {
      console.error('Failed to fetch questions:', error.message);
      toast({
        title: 'Error',
        description: `Failed to fetch questions: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  useEffect(() => {
    fetchQuestions(topicFilter);
  }, [topicFilter]);

  const validateQuestion = (question) => {
    if (!question.text || question.options.some((opt) => !opt) || !question.correctAnswer) {
      return 'Please fill all required fields (question, options, correct answer)';
    }
    if (!question.options.includes(question.correctAnswer)) {
      return 'Correct answer must match one of the options';
    }
    return null;
  };

  const validateComprehensiveQuestion = (question) => {
    if (!question.text) {
      return 'Scenario text is required';
    }
    if (question.subQuestions.length === 0) {
      return 'At least one sub-question is required';
    }
    for (let i = 0; i < question.subQuestions.length; i++) {
      const subQuestion = question.subQuestions[i];
      if (!subQuestion.text || subQuestion.options.some((opt) => !opt) || !subQuestion.correctAnswer || !subQuestion.explanation) {
        return `Sub-question ${i + 1}: Please fill all required fields (text, options, correct answer, explanation)`;
      }
      if (!subQuestion.options.includes(subQuestion.correctAnswer)) {
        return `Sub-question ${i + 1}: Correct answer must match one of the options`;
      }
    }
    return null;
  };

  const handleCreateSingleQuestion = async () => {
    const error = validateQuestion(singleQuestion);
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      });
      return;
    }
    try {
      setIsLoading(true);
      const questionToCreate = { ...singleQuestion };
      if (!questionToCreate.topic) delete questionToCreate.topic;
      if (!questionToCreate.explanation) delete questionToCreate.explanation;
      else if (!topics.includes(questionToCreate.topic)) {
        setTopics([...topics.filter((t) => t !== 'all'), questionToCreate.topic, 'all']);
      }
      await examService.createQuestion(questionToCreate);
      await fetchQuestions();
      setSingleQuestion({ text: '', options: ['', '', '', ''], correctAnswer: '', topic: '', explanation: '' });
      toast({
        title: 'Success',
        description: 'Question created successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to create question: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const applyGlobalTopicToAll = () => {
    if (applyGlobalTopic && globalTopic) {
      const updatedQuestions = bulkQuestions.map((q) => ({
        ...q,
        topic: globalTopic,
      }));
      setBulkQuestions(updatedQuestions);
      toast({
        description: `Applied topic "${globalTopic}" to all questions.`,
      });
    }
  };

  const handleCreateBulkQuestions = async () => {
    if (bulkQuestions.length === 0) {
      toast({
        title: 'Error',
        description: 'Please add at least one question',
        variant: 'destructive',
      });
      return;
    }

    const errors = [];
    bulkQuestions.forEach((question, index) => {
      const error = validateQuestion(question);
      if (error) {
        errors.push(`Question ${index + 1}: ${error}`);
      }
    });

    if (errors.length > 0) {
      toast({
        title: 'Validation Errors',
        description: errors[0],
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsLoading(true);
      const questionsToCreate = bulkQuestions.map((question) => {
        const q = { ...question };
        if (applyGlobalTopic && globalTopic) {
          q.topic = globalTopic;
        }
        if (!q.topic || q.topic.trim() === '') {
          delete q.topic;
        }
        if (!q.explanation || q.explanation.trim() === '') {
          delete q.explanation;
        }
        return q;
      });

      const newTopics = [
        ...new Set(
          questionsToCreate
            .filter((q) => q.topic && q.topic.trim() !== '')
            .map((q) => q.topic)
        ),
      ].filter((topic) => !topics.includes(topic));
      if (newTopics.length > 0) {
        setTopics([...topics.filter((t) => t !== 'all'), ...newTopics, 'all']);
      }
      await examService.createBulkQuestions(questionsToCreate);
      await fetchQuestions();
      setBulkQuestions([]);
      setGlobalTopic(null);
      setApplyGlobalTopic(true);
      toast({
        title: 'Success',
        description: `${bulkQuestions.length} questions created successfully`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to create bulk questions: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };
  const handleCreateComprehensiveQuestion = async () => {
    const error = validateComprehensiveQuestion(comprehensiveQuestion);
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      });
      return;
    }
    try {
      setIsLoading(true);
      const questionToCreate = { ...comprehensiveQuestion };
      if (!questionToCreate.topic) delete questionToCreate.topic;

      // Check if API supports comprehensive questions, otherwise create individual questions
      try {
        await examService.createQuestion(questionToCreate);
      } catch (firstError) {
        // If comprehensive question creation fails, create individual questions from sub-questions
        if (firstError.response?.status === 400) {
          const individualQuestions = comprehensiveQuestion.subQuestions.map((subQ, index) => ({
            text: `${comprehensiveQuestion.text}\n\nQuestion ${index + 1}: ${subQ.text}`,
            options: subQ.options,
            correctAnswer: subQ.correctAnswer,
            topic: comprehensiveQuestion.topic || undefined,
            explanation: subQ.explanation || undefined
          }));

          await examService.createBulkQuestions(individualQuestions);
          toast({
            title: 'Success',
            description: `Created ${individualQuestions.length} individual questions from the comprehensive question`,
          });
        } else {
          throw firstError;
        }
      }

      await fetchQuestions();
      setComprehensiveQuestion({ text: '', topic: '', subQuestions: [] });
      toast({
        title: 'Success',
        description: 'Comprehensive question created successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to create comprehensive question: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addSubQuestion = () => {
    const newSubQuestion = {
      text: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      explanation: '',
    };
    setComprehensiveQuestion({
      ...comprehensiveQuestion,
      subQuestions: [...comprehensiveQuestion.subQuestions, newSubQuestion],
    });
    setActiveAccordion(`subquestion-${comprehensiveQuestion.subQuestions.length}`);
  };

  const updateSubQuestion = (index, field, value) => {
    const updatedSubQuestions = [...comprehensiveQuestion.subQuestions];
    if (field.startsWith('option')) {
      const optionIndex = parseInt(field.replace('option', ''));
      updatedSubQuestions[index].options[optionIndex] = value;
    } else {
      updatedSubQuestions[index][field] = value;
    }
    setComprehensiveQuestion({
      ...comprehensiveQuestion,
      subQuestions: updatedSubQuestions,
    });
  };

  const removeSubQuestion = (index) => {
    setComprehensiveQuestion({
      ...comprehensiveQuestion,
      subQuestions: comprehensiveQuestion.subQuestions.filter((_, i) => i !== index),
    });
    toast({
      description: 'Sub-question removed',
    });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file || !file.type.includes('json')) {
      toast({
        title: 'Error',
        description: 'Please upload a valid JSON file',
        variant: 'destructive',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (!Array.isArray(data)) {
          throw new Error('Invalid format: Array of questions required');
        }
        setBulkQuestions(data);
        const newTopics = [
          ...new Set(
            data
              .filter((q) => q.topic && q.topic.trim() !== '')
              .map((q) => q.topic)
          ),
        ].filter((topic) => !topics.includes(topic));
        if (newTopics.length > 0) {
          setTopics([...topics.filter((t) => t !== 'all'), ...newTopics, 'all']);
        }
        if (applyGlobalTopic && globalTopic) {
          applyGlobalTopicToAll();
        }
        toast({
          title: 'Success',
          description: `${data.length} questions loaded from file`,
        });
      } catch (error) {
        toast({
          title: 'Error',
          description: `Failed to parse JSON: ${error.message}`,
          variant: 'destructive',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = null;
  };

  const addBulkQuestion = () => {
    const newQuestion = { text: '', options: ['', '', '', ''], correctAnswer: '', topic: applyGlobalTopic && globalTopic ? globalTopic : '', explanation: '' };
    setBulkQuestions([...bulkQuestions, newQuestion]);
    setTimeout(() => {
      const bulkSection = document.getElementById('bulk-questions-section');
      if (bulkSection) {
        bulkSection.scrollTop = bulkSection.scrollHeight;
      }
      setActiveAccordion(`question-${bulkQuestions.length}`);
    }, 100);
  };

  const updateBulkQuestion = (index, field, value) => {
    const updatedQuestions = [...bulkQuestions];
    if (field.startsWith('option')) {
      const optionIndex = parseInt(field.replace('option', ''));
      updatedQuestions[index].options[optionIndex] = value;
    } else {
      updatedQuestions[index][field] = value;
    }
    setBulkQuestions(updatedQuestions);
  };

  const removeBulkQuestion = (index) => {
    setBulkQuestions(bulkQuestions.filter((_, i) => i !== index));
    toast({
      description: 'Question removed',
    });
  };

  const handleDeleteQuestion = async (id) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        setIsLoading(true);
        await examService.deleteQuestion(id);
        await fetchQuestions();
        toast({
          description: 'Question deleted successfully',
        });
      } catch (error) {
        toast({
          title: 'Error',
          description: `Failed to delete question: ${error.response?.data?.message || error.message}`,
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  const openChatbot = () => {
    const chatbotButton = document.querySelector('.rounded-full.w-12.h-12');
    if (chatbotButton) {
      chatbotButton.click();
      toast({
        title: 'Chatbot',
        description: 'Opened chatbot. Ask: "Generate 5 questions in JSON" and copy the JSON response.',
      });
    } else {
      toast({
        title: 'Error',
        description: 'Chatbot not found. Try again later.',
        variant: 'destructive',
      });
    }
  };

  const filteredQuestions = questions.filter((q) => {
    const matchesSearch = !searchQuery || 
      q.text?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.topic?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.options?.some(option => option?.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesTopic = topicFilter === 'all' || 
      (topicFilter && q.topic === topicFilter);
    
    return matchesSearch && matchesTopic;
  });
  

  const totalPages = Math.ceil(filteredQuestions.length / ITEMS_PER_PAGE);
  const paginatedQuestions = filteredQuestions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const getPageNumbers = () => {
    const totalPageNumbers = 5;
    if (totalPages <= totalPageNumbers) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const leftSiblingIndex = Math.max(currentPage - 1, 1);
    const rightSiblingIndex = Math.min(currentPage + 1, totalPages);

    const shouldShowLeftDots = leftSiblingIndex > 2;
    const shouldShowRightDots = rightSiblingIndex < totalPages - 1;

    if (!shouldShowLeftDots && shouldShowRightDots) {
      let leftItemCount = 3;
      let leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);
      return [...leftRange, '...', totalPages];
    }

    if (shouldShowLeftDots && !shouldShowRightDots) {
      let rightItemCount = 3;
      let rightRange = Array.from(
        { length: rightItemCount },
        (_, i) => totalPages - rightItemCount + i + 1
      );
      return [1, '...', ...rightRange];
    }

    if (shouldShowLeftDots && shouldShowRightDots) {
      let middleRange = [leftSiblingIndex, currentPage, rightSiblingIndex];
      return [1, '...', ...middleRange, '...', totalPages];
    }
  };

  const topicOptions = (includeAll = false) => {
    const filteredTopics = includeAll ? topics : topics.filter((topic) => topic !== 'all');
    return filteredTopics.map((topic) => ({
      value: topic,
      label: topic === 'all' ? 'All topics' : topic,
    }));
  };
  useEffect(() => {
    const totalByTopic = {};
    let recentlyAdded = 0;
    let lastAddedDate = null;
  
    questions.forEach(q => {
      const topic = q.topic || 'No Topic';
      totalByTopic[topic] = (totalByTopic[topic] || 0) + 1;
      
      // Check if question was added in last 7 days
      if (q.createdAt) {
        const questionDate = new Date(q.createdAt);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        
        if (questionDate > weekAgo) {
          recentlyAdded++;
        }
        
        if (!lastAddedDate || questionDate > new Date(lastAddedDate)) {
          lastAddedDate = questionDate.toISOString();
        }
      }
    });
  
    setQuestionStats({
      totalQuestions: questions.length,
      totalByTopic,
      recentlyAdded,
      lastAddedDate
    });
  }, [questions]);
  const handleSelectQuestion = (questionId, isChecked) => {
    const newSelected = new Set(selectedQuestions);
    if (isChecked) {
      newSelected.add(questionId);
    } else {
      newSelected.delete(questionId);
    }
    setSelectedQuestions(newSelected);
    setShowDeleteSelected(newSelected.size > 0);
    
    // Update select all checkbox
    setIsSelectAllChecked(newSelected.size === paginatedQuestions.length);
  };
  
  const handleSelectAll = (isChecked) => {
    if (isChecked) {
      const allIds = new Set(paginatedQuestions.map(q => q._id).filter(id => id));
      setSelectedQuestions(allIds);
      setShowDeleteSelected(true);
    } else {
      setSelectedQuestions(new Set());
      setShowDeleteSelected(false);
    }
    setIsSelectAllChecked(isChecked);
  };
  
  // 5. Multi-delete handler
  const handleDeleteSelected = async () => {
    if (selectedQuestions.size === 0) return;
    
    const confirmMessage = `Are you sure you want to delete ${selectedQuestions.size} selected question(s)?`;
    if (window.confirm(confirmMessage)) {
      try {
        setIsLoading(true);
        
        // Delete questions one by one (if no bulk delete API exists)
        const deletePromises = Array.from(selectedQuestions).map(id => 
          examService.deleteQuestion(id)
        );
        
        await Promise.all(deletePromises);
        await fetchQuestions();
        
        setSelectedQuestions(new Set());
        setShowDeleteSelected(false);
        setIsSelectAllChecked(false);
        
        toast({
          title: 'Success',
          description: `${selectedQuestions.size} questions deleted successfully`,
        });
      } catch (error) {
        toast({
          title: 'Error',
          description: `Failed to delete questions: ${error.response?.data?.message || error.message}`,
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    }
  };
  
  return (
    <Card className="max-w-7xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl flex items-center">
          <Info className="h-5 w-5 mr-2" />
          Manage Questions
        </CardTitle>
        <CardDescription>
          Create, import, and manage exam questions from a single dashboard
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="single" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="single">Add Single Question</TabsTrigger>
            <TabsTrigger value="bulk">Add Multiple Questions</TabsTrigger>
            <TabsTrigger value="comprehensive">Add Comprehensive Question</TabsTrigger>
            <TabsTrigger value="existing">Existing Questions ({questions.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="single">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Create New Question</CardTitle>
                <CardDescription>
                  Add a single question with options and a correct answer
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <label className="block text-sm font-medium">
                    Topic
                  </label>
                  <Select
                    options={topicOptions()}
                    value={singleQuestion.topic ? { value: singleQuestion.topic, label: singleQuestion.topic } : null}
                    onChange={(option) => setSingleQuestion({ ...singleQuestion, topic: option ? option.value : '' })}
                    onInputChange={(inputValue) => {
                      if (inputValue && !topics.includes(inputValue)) {
                        setTopics([...topics.filter((t) => t !== 'all'), inputValue, 'all']);
                      }
                    }}
                    onCreateOption={(inputValue) => {
                      setTopics([...topics.filter((t) => t !== 'all'), inputValue, 'all']);
                      setSingleQuestion({ ...singleQuestion, topic: inputValue });
                    }}
                    isClearable
                    placeholder="Type or select a topic (optional)"
                    styles={customStyles}
                    isSearchable
                    createOptionPosition="first"
                  />
                </div>
                <div className="space-y-3">
                  <label className="block text-sm font-medium">
                    Question Text <span className="text-red-500">*</span>
                  </label>
                  <Input
                    placeholder="e.g., What is the capital city of Brazil?"
                    value={singleQuestion.text}
                    onChange={(e) => setSingleQuestion({ ...singleQuestion, text: e.target.value })}
                    className="w-full"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {singleQuestion.options.map((option, index) => (
                    <div key={index} className="space-y-2">
                      <label className="block text-sm font-medium">
                        Option {index + 1} <span className="text-red-500">*</span>
                      </label>
                      <Input
                        placeholder={`e.g., ${index === 0 ? 'Rio de Janeiro' : index === 1 ? 'São Paulo' : index === 2 ? 'Brasília' : 'Salvador'}`}
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...singleQuestion.options];
                          newOptions[index] = e.target.value;
                          setSingleQuestion({ ...singleQuestion, options: newOptions });
                        }}
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium">
                    Correct Answer <span className="text-red-500">*</span>
                  </label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="relative">
                          <Input
                            placeholder="e.g., Brasília"
                            value={singleQuestion.correctAnswer}
                            onChange={(e) => setSingleQuestion({ ...singleQuestion, correctAnswer: e.target.value })}
                          />
                          <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        Must match one of the options exactly
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium">
                    Explanation (Optional)
                  </label>
                  <Input
                    placeholder="e.g., Brasília is the capital city of Brazil, established in 1960."
                    value={singleQuestion.explanation}
                    onChange={(e) => setSingleQuestion({ ...singleQuestion, explanation: e.target.value })}
                  />
                </div>

                <Button
                  onClick={handleCreateSingleQuestion}
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading ? 'Creating...' : 'Save Question'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bulk">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  <span>Add Multiple Questions</span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={openChatbot}>
                      <MessageSquare className="h-4 w-4 mr-2" />
                      AI Generate
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current.click()}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Import JSON
                    </Button>
                    <input
                      type="file"
                      accept="application/json"
                      ref={fileInputRef}
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </div>
                </CardTitle>
                <CardDescription>
                  Create multiple questions at once or upload from a JSON file
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertTitle>JSON Format</AlertTitle>
                  <AlertDescription className="text-xs">
                    <code>{`[{ "text": "Question?", "options": ["Option1", "Option2", "Option3", "Option4"], "correctAnswer": "Option3", "topic": "TopicName", "explanation": "Explanation text" }]`}</code>
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  <label className="block text-sm font-medium">
                    Default Topic for All Questions
                  </label>
                  <Select
                    options={topicOptions()}
                    value={globalTopic ? { value: globalTopic, label: globalTopic } : null}
                    onChange={(option) => {
                      const newTopic = option ? option.value : null;
                      setGlobalTopic(newTopic);
                      if (applyGlobalTopic && newTopic) {
                        applyGlobalTopicToAll();
                      }
                    }}
                    onInputChange={(inputValue) => {
                      if (inputValue && !topics.includes(inputValue)) {
                        setTopics([...topics.filter((t) => t !== 'all'), inputValue, 'all']);
                      }
                    }}
                    onCreateOption={(inputValue) => {
                      setTopics([...topics.filter((t) => t !== 'all'), inputValue, 'all']);
                      setGlobalTopic(inputValue);
                      if (applyGlobalTopic) {
                        applyGlobalTopicToAll();
                      }
                    }}
                    isClearable
                    placeholder="Type or select a topic (optional)"
                    styles={customStyles}
                    isSearchable
                    createOptionPosition="first"
                  />
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="apply-global-topic"
                      checked={applyGlobalTopic}
                      onCheckedChange={(checked) => {
                        setApplyGlobalTopic(checked);
                        if (checked && globalTopic) {
                          applyGlobalTopicToAll();
                        }
                      }}
                    />
                    <label htmlFor="apply-global-topic" className="text-sm text-muted-foreground">
                      Apply this topic to all questions
                    </label>
                  </div>
                  {applyGlobalTopic && globalTopic && (
                    <p className="text-xs text-muted-foreground">
                      The topic <span className="font-medium">{globalTopic}</span> will be applied to all questions below.
                    </p>
                  )}
                </div>

                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-medium">
                    Questions ({bulkQuestions.length})
                  </h3>
                  <Button size="sm" onClick={addBulkQuestion}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Question
                  </Button>
                </div>

                <div id="bulk-questions-section" className="max-h-[400px] overflow-y-auto space-y-2 pr-1">
                  {bulkQuestions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 border border-dashed rounded-md text-center">
                      <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">No questions added yet</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Click "Add Question" or import from a JSON file
                      </p>
                    </div>
                  ) : (
                    <Accordion
                      type="single"
                      collapsible
                      value={activeAccordion}
                      onValueChange={setActiveAccordion}
                    >
                      {bulkQuestions.map((question, qIndex) => (
                        <AccordionItem
                          key={qIndex}
                          value={`question-${qIndex}`}
                          className="border rounded-md mb-2"
                        >
                          <AccordionTrigger className="px-4 py-2 hover:no-underline">
                            <div className="flex items-center justify-between w-full pr-4">
                              <div className="flex items-center">
                                <Badge variant="outline" className="mr-2">
                                  {qIndex + 1}
                                </Badge>
                                <span className="text-sm truncate max-w-[400px]">
                                  {question.text || 'Untitled Question'}
                                </span>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeBulkQuestion(qIndex);
                                }}
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="px-4 py-2">
                            <div className="space-y-3">
                              <div className="space-y-2">
                                <label className="block text-sm font-medium">
                                  Topic
                                </label>
                                {applyGlobalTopic && globalTopic ? (
                                  <Input
                                    value={globalTopic}
                                    disabled
                                    className="bg-muted"
                                    placeholder="Topic set by default topic above"
                                  />
                                ) : (
                                  <Select
                                    options={topicOptions()}
                                    value={question.topic ? { value: question.topic, label: question.topic } : null}
                                    onChange={(option) => updateBulkQuestion(qIndex, 'topic', option ? option.value : '')}
                                    onInputChange={(inputValue) => {
                                      if (inputValue && !topics.includes(inputValue)) {
                                        setTopics([...topics.filter((t) => t !== 'all'), inputValue, 'all']);
                                      }
                                    }}
                                    onCreateOption={(inputValue) => {
                                      setTopics([...topics.filter((t) => t !== 'all'), inputValue, 'all']);
                                      updateBulkQuestion(qIndex, 'topic', inputValue);
                                    }}
                                    isClearable
                                    placeholder="Type or select a topic (optional)"
                                    styles={customStyles}
                                    isSearchable
                                    createOptionPosition="first"
                                  />
                                )}
                              </div>
                              <div className="space-y-2">
                                <label className="block text-sm font-medium">
                                  Question Text <span className="text-red-500">*</span>
                                </label>
                                <Input
                                  placeholder="Enter your question"
                                  value={question.text}
                                  onChange={(e) => updateBulkQuestion(qIndex, 'text', e.target.value)}
                                />
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {question.options.map((option, oIndex) => (
                                  <div key={oIndex} className="space-y-1">
                                    <label className="block text-xs font-medium">
                                      Option {oIndex + 1} <span className="text-red-500">*</span>
                                    </label>
                                    <Input
                                      placeholder={`Option ${oIndex + 1}`}
                                      value={option}
                                      onChange={(e) => updateBulkQuestion(qIndex, `option${oIndex}`, e.target.value)}
                                    />
                                  </div>
                                ))}
                              </div>

                              <div className="space-y-1">
                                <label className="block text-xs font-medium">
                                  Correct Answer <span className="text-red-500">*</span>
                                </label>
                                <Input
                                  placeholder="Must match one of the options"
                                  value={question.correctAnswer}
                                  onChange={(e) => updateBulkQuestion(qIndex, 'correctAnswer', e.target.value)}
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="block text-xs font-medium">
                                  Explanation (Optional)
                                </label>
                                <Input
                                  placeholder="Explain why this answer is correct"
                                  value={question.explanation || ''}
                                  onChange={(e) => updateBulkQuestion(qIndex, 'explanation', e.target.value)}
                                />
                              </div>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  )}
                </div>

                {bulkQuestions.length > 0 && (
                  <Button
                    onClick={handleCreateBulkQuestions}
                    disabled={isLoading}
                    className="w-full"
                  >
                    {isLoading ? 'Creating...' : `Save ${bulkQuestions.length} Questions`}
                  </Button>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="comprehensive">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Add Comprehensive Question</CardTitle>
                <CardDescription>
                  Create a clinical scenario with multiple sub-questions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <label className="block text-sm font-medium">
                    Topic
                  </label>
                  <Select
                    options={topicOptions()}
                    value={comprehensiveQuestion.topic ? { value: comprehensiveQuestion.topic, label: comprehensiveQuestion.topic } : null}
                    onChange={(option) => setComprehensiveQuestion({ ...comprehensiveQuestion, topic: option ? option.value : '' })}
                    onInputChange={(inputValue) => {
                      if (inputValue && !topics.includes(inputValue)) {
                        setTopics([...topics.filter((t) => t !== 'all'), inputValue, 'all']);
                      }
                    }}
                    onCreateOption={(inputValue) => {
                      setTopics([...topics.filter((t) => t !== 'all'), inputValue, 'all']);
                      setComprehensiveQuestion({ ...comprehensiveQuestion, topic: inputValue });
                    }}
                    isClearable
                    placeholder="Type or select a topic (optional)"
                    styles={customStyles}
                    isSearchable
                    createOptionPosition="first"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium">
                    Clinical Scenario <span className="text-red-500">*</span>
                  </label>
                  <Input
                    placeholder="e.g., A 28-year-old woman presents with fatigue, easy bruising, and frequent nosebleeds..."
                    value={comprehensiveQuestion.text}
                    onChange={(e) => setComprehensiveQuestion({ ...comprehensiveQuestion, text: e.target.value })}
                    className="w-full"
                  />
                </div>

                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-medium">
                    Sub-Questions ({comprehensiveQuestion.subQuestions.length})
                  </h3>
                  <Button size="sm" onClick={addSubQuestion}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Sub-Question
                  </Button>
                </div>

                <div className="max-h-[400px] overflow-y-auto space-y-2 pr-1">
                  {comprehensiveQuestion.subQuestions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 border border-dashed rounded-md text-center">
                      <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">No sub-questions added yet</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Click "Add Sub-Question" to start
                      </p>
                    </div>
                  ) : (
                    <Accordion
                      type="single"
                      collapsible
                      value={activeAccordion}
                      onValueChange={setActiveAccordion}
                    >
                      {comprehensiveQuestion.subQuestions.map((subQuestion, sqIndex) => (
                        <AccordionItem
                          key={sqIndex}
                          value={`subquestion-${sqIndex}`}
                          className="border rounded-md mb-2"
                        >
                          <AccordionTrigger className="px-4 py-2 hover:no-underline">
                            <div className="flex items-center justify-between w-full pr-4">
                              <div className="flex items-center">
                                <Badge variant="outline" className="mr-2">
                                  {sqIndex + 1}
                                </Badge>
                                <span className="text-sm truncate max-w-[400px]">
                                  {subQuestion.text || 'Untitled Sub-Question'}
                                </span>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeSubQuestion(sqIndex);
                                }}
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="px-4 py-2">
                            <div className="space-y-3">
                              <div className="space-y-2">
                                <label className="block text-sm font-medium">
                                  Sub-Question Text <span className="text-red-500">*</span>
                                </label>
                                <Input
                                  placeholder="e.g., What is the most likely diagnosis?"
                                  value={subQuestion.text}
                                  onChange={(e) => updateSubQuestion(sqIndex, 'text', e.target.value)}
                                />
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {subQuestion.options.map((option, oIndex) => (
                                  <div key={oIndex} className="space-y-1">
                                    <label className="block text-xs font-medium">
                                      Option {oIndex + 1} <span className="text-red-500">*</span>
                                    </label>
                                    <Input
                                      placeholder={`Option ${oIndex + 1}`}
                                      value={option}
                                      onChange={(e) => updateSubQuestion(sqIndex, `option${oIndex}`, e.target.value)}
                                    />
                                  </div>
                                ))}
                              </div>

                              <div className="space-y-1">
                                <label className="block text-xs font-medium">
                                  Correct Answer <span className="text-red-500">*</span>
                                </label>
                                <Input
                                  placeholder="Must match one of the options"
                                  value={subQuestion.correctAnswer}
                                  onChange={(e) => updateSubQuestion(sqIndex, 'correctAnswer', e.target.value)}
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="block text-xs font-medium">
                                  Explanation <span className="text-red-500">*</span>
                                </label>
                                <Input
                                  placeholder="Explain why this answer is correct"
                                  value={subQuestion.explanation}
                                  onChange={(e) => updateSubQuestion(sqIndex, 'explanation', e.target.value)}
                                />
                              </div>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  )}
                </div>

                {comprehensiveQuestion.subQuestions.length > 0 && (
                  <Button
                    onClick={handleCreateComprehensiveQuestion}
                    disabled={isLoading}
                    className="w-full"
                  >
                    {isLoading ? 'Creating...' : 'Save Comprehensive Question'}
                  </Button>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="existing">
            <Card>
            <CardHeader>
  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
    <div>
      <CardTitle className="text-lg">Existing Questions</CardTitle>
      <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
        <span>Total: {questionStats.totalQuestions}</span>
        <span>Recent (7 days): {questionStats.recentlyAdded}</span>
        {questionStats.lastAddedDate && (
          <span>Last added: {new Date(questionStats.lastAddedDate).toLocaleDateString()}</span>
        )}
      </div>
    </div>
    
    <div className="flex gap-2 w-full sm:w-auto">
      <div className="relative flex-1 sm:w-64">
        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search questions, topics, options..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          className="pl-8"
        />
      </div>
      <div className="w-[180px]">
        <Select
          options={topicOptions(true)}
          value={topicFilter ? { value: topicFilter, label: topicFilter === 'all' ? 'All topics' : `${topicFilter} (${questionStats.totalByTopic[topicFilter] || 0})` } : null}
          onChange={(option) => {
            setTopicFilter(option ? option.value : 'all');
            setCurrentPage(1);
            // Clear selections when filter changes
            setSelectedQuestions(new Set());
            setShowDeleteSelected(false);
            setIsSelectAllChecked(false);
          }}
          placeholder="Filter by topic"
          styles={customStyles}
          isSearchable
          isClearable
        />
      </div>
    </div>
  </div>
  
  {/* Multi-delete action bar */}
  {showDeleteSelected && (
    <div className="flex items-center justify-between p-3 bg-muted rounded-md mt-4">
      <span className="text-sm text-muted-foreground">
        {selectedQuestions.size} question(s) selected
      </span>
      <Button
        variant="destructive"
        size="sm"
        onClick={handleDeleteSelected}
        disabled={isLoading}
      >
        <Trash2 className="h-4 w-4 mr-2" />
        Delete Selected
      </Button>
    </div>
  )}
</CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex justify-center p-8">
                    <div className="animate-pulse flex space-x-4">
                      <div className="rounded-full bg-slate-200 h-10 w-10"></div>
                      <div className="flex-1 space-y-6">
                        <div className="h-2 bg-slate-200 rounded"></div>
                        <div className="space-y-3">
                          <div className="grid grid-cols-3 gap-4">
                            <div className="h-2 bg-slate-200 rounded col-span-2"></div>
                            <div className="h-2 bg-slate-200 rounded col-span-1"></div>
                          </div>
                          <div className="h-2 bg-slate-200 rounded"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : filteredQuestions.length === 0 ? (
                  <div className="text-center p-8">
                    <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">
                      {searchQuery || topicFilter !== 'all' ? 'No questions match your search or filter' : 'No questions found'}
                    </p>
                  </div>
                ) : (
                  <>
      <div className="rounded-md border overflow-hidden">
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead className="w-[40px]">
          <Checkbox
            checked={isSelectAllChecked}
            onCheckedChange={handleSelectAll}
            disabled={paginatedQuestions.length === 0}
          />
        </TableHead>
        <TableHead className="w-[45%]">Question</TableHead>
        <TableHead className="w-[15%]">Topic</TableHead>
        <TableHead className="w-[15%]">Type</TableHead>
        <TableHead className="w-[15%]">Created</TableHead>
        <TableHead className="w-[10%]">Actions</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {paginatedQuestions.map((question, index) => (
        <TableRow key={question._id || index}>
          <TableCell>
            <Checkbox
              checked={selectedQuestions.has(question._id)}
              onCheckedChange={(checked) => handleSelectQuestion(question._id, checked)}
              disabled={!question._id}
            />
          </TableCell>
          <TableCell className="align-top">
            <div className="font-medium">{question.text}</div>
            {question.subQuestions && question.subQuestions.length > 0 ? (
              <div className="text-xs text-muted-foreground mt-1">
                {question.subQuestions.length} sub-questions
              </div>
            ) : (
              <div className="text-xs text-muted-foreground mt-1">
                Options: {question?.options?.join(', ')}
              </div>
            )}
          </TableCell>
          <TableCell className="align-top">
            <Badge variant="outline" className="text-xs">
              {question.topic || 'No Topic'}
            </Badge>
          </TableCell>
          <TableCell className="align-top">
            <Badge variant={question.subQuestions && question.subQuestions.length > 0 ? 'default' : 'secondary'}>
              {question.subQuestions && question.subQuestions.length > 0 ? 'Comprehensive' : 'Single'}
            </Badge>
          </TableCell>
          <TableCell className="align-top text-xs text-muted-foreground">
            {question.createdAt ? new Date(question.createdAt).toLocaleDateString() : 'Unknown'}
          </TableCell>
          <TableCell className="align-top">
            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleDeleteQuestion(question._id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
</div>

                    {totalPages > 1 && (
                      <div className="flex items-center justify-center space-x-2 mt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(1)}
                          disabled={currentPage === 1}
                        >
                          First
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(currentPage - 1)}
                          disabled={currentPage === 1}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>

                        <div className="flex items-center space-x-1">
                          {getPageNumbers().map((number, i) =>
                            number === '...' ? (
                              <span key={`ellipsis-${i}`} className="px-2">...</span>
                            ) : (
                              <Button
                                key={number}
                                variant={currentPage === number ? 'default' : 'outline'}
                                size="sm"
                                className="w-8 h-8 p-0"
                                onClick={() => setCurrentPage(number)}
                              >
                                {number}
                              </Button>
                            )
                          )}
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(currentPage + 1)}
                          disabled={currentPage === totalPages}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(totalPages)}
                          disabled={currentPage === totalPages}
                        >
                          Last
                        </Button>
                      </div>
                    )}

                    <div className="text-xs text-center text-muted-foreground mt-2">
                      Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
                      {Math.min(currentPage * ITEMS_PER_PAGE, filteredQuestions.length)} of{' '}
                      {filteredQuestions.length} questions
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ManageQuestions;