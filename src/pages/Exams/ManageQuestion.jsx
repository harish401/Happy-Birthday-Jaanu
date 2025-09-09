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
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
  Plus,
  Trash2,
  Upload,
  MessageSquare,
  AlertCircle,
  Info,
  HelpCircle,
  CheckCircle2,
  XCircle,
  FileText,
  Lightbulb,
  Tag,
  Layers,
  BookOpen,
  BarChart3,
  Sparkles,
  Save,
  Copy,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Edit,
  Loader2,
} from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Select from 'react-select';
import examService from '@/lib/examService';
import MainLayout from '@/components/layout/MainLayout';
import { cn } from '@/lib/utils';

// Custom styles for react-select
const customStyles = {
  control: (provided, state) => ({
    ...provided,
    borderColor: state.isFocused ? 'hsl(var(--primary))' : 'hsl(var(--input))',
    padding: '0.25rem',
    boxShadow: state.isFocused ? '0 0 0 1px hsl(var(--primary))' : 'none',
    '&:hover': {
      borderColor: state.isFocused ? 'hsl(var(--primary))' : 'hsl(var(--input))',
    },
    transition: 'all 150ms ease',
  }),
  menu: (provided) => ({
    ...provided,
    backgroundColor: 'hsl(var(--background))',
    border: '1px solid hsl(var(--border))',
    borderRadius: '0.375rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    zIndex: 50,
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
      backgroundColor: state.isSelected ? 'hsl(var(--primary))' : 'hsl(var(--muted))',
    },
    cursor: 'pointer',
    padding: '8px 12px',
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
  multiValue: (provided) => ({
    ...provided,
    backgroundColor: 'hsl(var(--muted))',
    borderRadius: '4px',
  }),
  multiValueLabel: (provided) => ({
    ...provided,
    color: 'hsl(var(--foreground))',
    padding: '2px 6px',
  }),
  multiValueRemove: (provided) => ({
    ...provided,
    color: 'hsl(var(--muted-foreground))',
    '&:hover': {
      backgroundColor: 'hsl(var(--destructive))',
      color: 'hsl(var(--destructive-foreground))',
    },
  }),
};

// Helper components
const FormField = ({ label, required, children, tooltip, className }) => (
  <div className={cn("space-y-2", className)}>
    <div className="flex items-center gap-1">
      <label className="text-sm font-medium">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {tooltip && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              <p className="text-sm">{tooltip}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </div>
    {children}
  </div>
);

const QuestionTypeCard = ({ icon: Icon, title, description, onClick, active }) => (
  <div 
    className={cn(
      "border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md flex flex-col items-center text-center",
      active ? "border-primary bg-primary/5 shadow-sm" : "border-border hover:border-primary/30"
    )}
    onClick={onClick}
  >
    <div className={cn(
      "w-12 h-12 rounded-full flex items-center justify-center mb-3",
      active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
    )}>
      <Icon className="h-6 w-6" />
    </div>
    <h3 className="font-medium mb-1">{title}</h3>
    <p className="text-xs text-muted-foreground">{description}</p>
  </div>
);

const DifficultyBadge = ({ difficulty }) => {
  const config = {
    easy: { color: "bg-green-100 text-green-800 border-green-200", icon: CheckCircle2 },
    medium: { color: "bg-amber-100 text-amber-800 border-amber-200", icon: BarChart3 },
    hard: { color: "bg-red-100 text-red-800 border-red-200", icon: Sparkles }
  };
  
  const { color, icon: Icon } = config[difficulty] || config.medium;
  
  return (
    <Badge variant="outline" className={cn("flex items-center gap-1", color)}>
      <Icon className="h-3 w-3" />
      {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
    </Badge>
  );
};

const CreateQuestionScreen = () => {
  const { toast } = useToast();
  const [singleQuestion, setSingleQuestion] = useState({
    text: '',
    questionType: 'simple',
    options: ['', '', '', ''],
    correctAnswer: '',
    topic: '',
    explanation: '',
    difficulty: 'easy',
    tags: [],
    clinicalScenario: '',
    imageUrl: '',
  });
  const [bulkQuestions, setBulkQuestions] = useState([]);
  const [comprehensiveQuestion, setComprehensiveQuestion] = useState({
    text: '',
    questionType: 'comprehensive',
    topic: '',
    clinicalScenario: '',
    difficulty: 'medium',
    tags: [],
    subQuestions: [],
  });
  const [globalTopic, setGlobalTopic] = useState(null);
  const [applyGlobalTopic, setApplyGlobalTopic] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [topics, setTopics] = useState(['all']);
  const [activeAccordion, setActiveAccordion] = useState(null);
  const fileInputRef = useRef(null);
  const [activeTab, setActiveTab] = useState('single');
  const [showTips, setShowTips] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [progress, setProgress] = useState(0);
  const [singleImageFile, setSingleImageFile] = useState(null);
  const [singleImagePreview, setSingleImagePreview] = useState('');

  // Fetch unique topics on mount
  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const response = await examService.getUniqueTopics();
        setTopics(['all', ...response]);
      } catch (error) {
        console.error('Failed to fetch topics:', error);
      }
    };
    fetchTopics();
  }, []);

  // Calculate progress for single question
  useEffect(() => {
    if (activeTab === 'single') {
      const requiredFields = ['text'];
      if (singleQuestion.questionType !== 'comprehensive') {
        requiredFields.push('correctAnswer');
        requiredFields.push(...singleQuestion.options.map((_, i) => `option${i}`));
      }
      if (['case-study', 'comprehensive'].includes(singleQuestion.questionType)) {
        requiredFields.push('clinicalScenario');
      }
      
      const filledFields = requiredFields.filter(field => {
        if (field.startsWith('option')) {
          const index = parseInt(field.replace('option', ''));
          return singleQuestion.options[index] && singleQuestion.options[index].trim() !== '';
        }
        return singleQuestion[field] && singleQuestion[field].toString().trim() !== '';
      });
      
      setProgress(Math.round((filledFields.length / requiredFields.length) * 100));
    }
  }, [singleQuestion, activeTab]);

  // Validation for questions
  const validateQuestion = (question) => {
    const errors = {};
    
    if (!question.text) errors.text = 'Question text is required';
    
    if (question.questionType !== 'comprehensive') {
      if (question.options.some((opt, idx) => !opt)) {
        errors.options = 'All options must be filled';
      }
      if (!question.correctAnswer) {
        errors.correctAnswer = 'Correct answer is required';
      } else if (!question.options.includes(question.correctAnswer)) {
        errors.correctAnswer = 'Correct answer must match one of the options';
      }
    }
    
    if (['case-study', 'comprehensive'].includes(question.questionType) && !question.clinicalScenario) {
      errors.clinicalScenario = 'Clinical scenario is required';
    }
    
    if (question.questionType === 'comprehensive') {
      if (question.subQuestions.length === 0) {
        errors.subQuestions = 'At least one sub-question is required';
      } else {
        const subErrors = [];
        question.subQuestions.forEach((subQ, idx) => {
          const subQErrors = {};
          if (!subQ.text) subQErrors.text = 'Text is required';
          if (subQ.options.some(opt => !opt)) subQErrors.options = 'All options must be filled';
          if (!subQ.correctAnswer) {
            subQErrors.correctAnswer = 'Correct answer is required';
          } else if (!subQ.options.includes(subQ.correctAnswer)) {
            subQErrors.correctAnswer = 'Correct answer must match one of the options';
          }
          if (!subQ.explanation) subQErrors.explanation = 'Explanation is required';
          
          if (Object.keys(subQErrors).length > 0) {
            subErrors[idx] = subQErrors;
          }
        });
        
        if (Object.keys(subErrors).length > 0) {
          errors.subQuestions = subErrors;
        }
      }
    }
    
    return errors;
  };

  // Create single question
  const handleCreateSingleQuestion = async () => {
    const errors = validateQuestion(singleQuestion);
    setValidationErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      toast({
        title: 'Validation Error',
        description: 'Please fix the highlighted errors before submitting',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      setIsLoading(true);
      const questionToCreate = {
        ...singleQuestion,
        tags: singleQuestion.tags.length > 0 ? singleQuestion.tags : undefined,
        explanation: singleQuestion.explanation || undefined,
        topic: singleQuestion.topic || undefined,
        clinicalScenario: singleQuestion.questionType === 'case-study' ? singleQuestion.clinicalScenario || undefined : undefined,
        image: singleImageFile || undefined,
        imageUrl: singleImageFile ? undefined : (singleQuestion.imageUrl || undefined),
      };
      
      if (!topics.includes(questionToCreate.topic) && questionToCreate.topic) {
        setTopics([...topics.filter((t) => t !== 'all'), questionToCreate.topic, 'all']);
      }
      
      await examService.createQuestion(questionToCreate);
      
      setSingleQuestion({
        text: '',
        questionType: 'simple',
        options: ['', '', '', ''],
        correctAnswer: '',
        topic: '',
        explanation: '',
        difficulty: 'easy',
        tags: [],
        clinicalScenario: '',
        imageUrl: '',
      });
      setSingleImageFile(null);
      setSingleImagePreview('');
      
      setValidationErrors({});
      
      toast({
        title: 'Success',
        description: 'Question created successfully',
        variant: 'default',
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

  // Apply global topic to bulk questions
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

  // Create bulk questions
  const handleCreateBulkQuestions = async () => {
    if (bulkQuestions.length === 0) {
      toast({
        title: 'Error',
        description: 'Please add at least one question',
        variant: 'destructive',
      });
      return;
    }
    
    let hasErrors = false;
    const allErrors = {};
    
    bulkQuestions.forEach((question, index) => {
      const errors = validateQuestion(question);
      if (Object.keys(errors).length > 0) {
        allErrors[index] = errors;
        hasErrors = true;
      }
    });
    
    setValidationErrors(allErrors);
    
    if (hasErrors) {
      toast({
        title: 'Validation Errors',
        description: 'Please fix the highlighted errors before submitting',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      setIsLoading(true);
      const questionsToCreate = bulkQuestions.map((question) => ({
        ...question,
        topic: applyGlobalTopic && globalTopic ? globalTopic : question.topic || undefined,
        explanation: question.explanation || undefined,
        tags: question.tags?.length > 0 ? question.tags : undefined,
        clinicalScenario: ['case-study', 'comprehensive'].includes(question.questionType) ? question.clinicalScenario || undefined : undefined,
        subQuestions: question.questionType === 'comprehensive' ? question.subQuestions : undefined,
      }));
      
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
      
      setBulkQuestions([]);
      setGlobalTopic(null);
      setApplyGlobalTopic(true);
      setValidationErrors({});
      
      toast({
        title: 'Success',
        description: `${bulkQuestions.length} questions created successfully`,
        variant: 'default',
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

  // Create comprehensive question
  const handleCreateComprehensiveQuestion = async () => {
    const errors = validateQuestion(comprehensiveQuestion);
    setValidationErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      toast({
        title: 'Validation Error',
        description: 'Please fix the highlighted errors before submitting',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      setIsLoading(true);
      const questionToCreate = {
        ...comprehensiveQuestion,
        tags: comprehensiveQuestion.tags.length > 0 ? comprehensiveQuestion.tags : undefined,
        topic: comprehensiveQuestion.topic || undefined,
      };
      
      if (!topics.includes(questionToCreate.topic) && questionToCreate.topic) {
        setTopics([...topics.filter((t) => t !== 'all'), questionToCreate.topic, 'all']);
      }
      
      try {
        await examService.createQuestion(questionToCreate);
      } catch (firstError) {
        if (firstError.response?.status === 400) {
          const individualQuestions = comprehensiveQuestion.subQuestions.map((subQ, index) => ({
            text: `${comprehensiveQuestion.text}\n\nQuestion ${index + 1}: ${subQ.text}`,
            questionType: 'simple',
            options: subQ.options,
            correctAnswer: subQ.correctAnswer,
            topic: comprehensiveQuestion.topic || undefined,
            explanation: subQ.explanation || undefined,
            difficulty: comprehensiveQuestion.difficulty,
            tags: comprehensiveQuestion.tags,
          }));
          
          await examService.createBulkQuestions(individualQuestions);
          
          toast({
            title: 'Success',
            description: `Created ${individualQuestions.length} individual questions from the comprehensive question`,
            variant: 'default',
          });
        } else {
          throw firstError;
        }
      }
      
      setComprehensiveQuestion({
        text: '',
        questionType: 'comprehensive',
        topic: '',
        clinicalScenario: '',
        difficulty: 'medium',
        tags: [],
        subQuestions: [],
      });
      
      setValidationErrors({});
      
      toast({
        title: 'Success',
        description: 'Comprehensive question created successfully',
        variant: 'default',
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

  // Add sub-question to comprehensive question
  const addSubQuestion = (questionIndex = null) => {
    const newSubQuestion = {
      text: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      explanation: '',
    };
    
    if (questionIndex !== null) {
      const updatedQuestions = [...bulkQuestions];
      updatedQuestions[questionIndex].subQuestions = [
        ...(updatedQuestions[questionIndex].subQuestions || []),
        newSubQuestion,
      ];
      setBulkQuestions(updatedQuestions);
      setActiveAccordion(`subquestion-${questionIndex}-${updatedQuestions[questionIndex].subQuestions.length - 1}`);
    } else {
      setComprehensiveQuestion({
        ...comprehensiveQuestion,
        subQuestions: [...comprehensiveQuestion.subQuestions, newSubQuestion],
      });
      setActiveAccordion(`subquestion-${comprehensiveQuestion.subQuestions.length}`);
    }
  };

  // Update sub-question
  const updateSubQuestion = (questionIndex, subQuestionIndex, field, value) => {
    let updatedQuestions = [...bulkQuestions];
    let updatedSubQuestions = questionIndex !== null 
      ? [...updatedQuestions[questionIndex].subQuestions]
      : [...comprehensiveQuestion.subQuestions];
    
    if (field.startsWith('option')) {
      const optionIndex = parseInt(field.replace('option', ''));
      updatedSubQuestions[subQuestionIndex].options[optionIndex] = value;
    } else {
      updatedSubQuestions[subQuestionIndex][field] = value;
    }

    if (questionIndex !== null) {
      updatedQuestions[questionIndex].subQuestions = updatedSubQuestions;
      setBulkQuestions(updatedQuestions);
    } else {
      setComprehensiveQuestion({
        ...comprehensiveQuestion,
        subQuestions: updatedSubQuestions,
      });
    }
  };

  // Remove sub-question
  const removeSubQuestion = (questionIndex, subQuestionIndex) => {
    if (questionIndex !== null) {
      const updatedQuestions = [...bulkQuestions];
      updatedQuestions[questionIndex].subQuestions = updatedQuestions[questionIndex].subQuestions.filter((_, i) => i !== subQuestionIndex);
      setBulkQuestions(updatedQuestions);
    } else {
      setComprehensiveQuestion({
        ...comprehensiveQuestion,
        subQuestions: comprehensiveQuestion.subQuestions.filter((_, i) => i !== subQuestionIndex),
      });
    }
    
    toast({
      description: 'Sub-question removed',
    });
  };

  // Handle file upload for bulk questions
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
        
        let hasErrors = false;
        const allErrors = {};
        
        data.forEach((question, index) => {
          const errors = validateQuestion(question);
          if (Object.keys(errors).length > 0) {
            allErrors[index] = errors;
            hasErrors = true;
          }
        });
        
        if (hasErrors) {
          toast({
            title: 'Validation Errors',
            description: 'The uploaded file contains invalid questions. Please check and fix before proceeding.',
            variant: 'destructive',
          });
          setValidationErrors(allErrors);
        } else {
          setValidationErrors({});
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
          variant: 'default',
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

  // Add bulk question
  const addBulkQuestion = (type = 'simple') => {
    const newQuestion = {
      text: '',
      questionType: type,
      options: type !== 'comprehensive' ? ['', '', '', ''] : undefined,
      correctAnswer: type !== 'comprehensive' ? '' : undefined,
      topic: applyGlobalTopic && globalTopic ? globalTopic : '',
      explanation: '',
      difficulty: type === 'comprehensive' ? 'medium' : 'easy',
      tags: [],
      clinicalScenario: ['case-study', 'comprehensive'].includes(type) ? '' : undefined,
      subQuestions: type === 'comprehensive' ? [] : undefined,
    };
    
    setBulkQuestions([...bulkQuestions, newQuestion]);
    setActiveAccordion(`question-${bulkQuestions.length}`);
  };

  // Update bulk question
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

  // Remove bulk question
  const removeBulkQuestion = (index) => {
    setBulkQuestions(bulkQuestions.filter((_, i) => i !== index));
    
    // Also remove any validation errors for this question
    const updatedErrors = { ...validationErrors };
    delete updatedErrors[index];
    
    // Adjust indices for remaining errors
    const newErrors = {};
    Object.keys(updatedErrors).forEach(key => {
      const idx = parseInt(key);
      if (idx > index) {
        newErrors[idx - 1] = updatedErrors[idx];
      } else {
        newErrors[idx] = updatedErrors[idx];
      }
    });
    
    setValidationErrors(newErrors);
    
    toast({
      description: 'Question removed',
    });
  };

  // Open chatbot for AI-generated questions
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

  // Topic options for Select component
  const topicOptions = (includeAll = false) => {
    const filteredTopics = includeAll ? topics : topics.filter((topic) => topic !== 'all');
    return filteredTopics.map((topic) => ({
      value: topic,
      label: topic === 'all' ? 'All topics' : topic,
    }));
  };

  // Duplicate a question in bulk mode
  const duplicateQuestion = (index) => {
    const questionToDuplicate = { ...bulkQuestions[index] };
    setBulkQuestions([...bulkQuestions, questionToDuplicate]);
    toast({
      description: 'Question duplicated',
    });
  };

  // Generate sample question
  const generateSampleQuestion = () => {
    const sampleQuestion = {
      text: 'What is the most common cause of community-acquired pneumonia?',
      questionType: 'simple',
      options: [
        'Streptococcus pneumoniae',
        'Haemophilus influenzae',
        'Klebsiella pneumoniae',
        'Staphylococcus aureus'
      ],
      correctAnswer: 'Streptococcus pneumoniae',
      topic: 'Respiratory Medicine',
      explanation: 'Streptococcus pneumoniae (pneumococcus) is the most common cause of community-acquired pneumonia in adults, accounting for approximately 30-50% of cases.',
      difficulty: 'medium',
      tags: ['pneumonia', 'microbiology', 'respiratory'],
    };
    
    if (activeTab === 'single') {
      setSingleQuestion(sampleQuestion);
    } else if (activeTab === 'bulk') {
      setBulkQuestions([...bulkQuestions, sampleQuestion]);
    }
    
    toast({
      description: 'Sample question generated',
    });
  };

  // Generate sample case study
  const generateSampleCaseStudy = () => {
    const sampleCaseStudy = {
      text: 'Diagnosis of Diabetic Ketoacidosis',
      questionType: 'case-study',
      clinicalScenario: 'A 19-year-old male presents to the emergency department with a 3-day history of polyuria, polydipsia, and fatigue. He reports losing 5kg over the past week despite increased appetite. On examination, he appears dehydrated with dry mucous membranes. Vital signs show: BP 110/70 mmHg, HR 120 bpm, RR 28/min, Temp 37.2°C. Laboratory results reveal: Glucose 32 mmol/L (576 mg/dL), Arterial pH 7.21, Bicarbonate 12 mEq/L, Anion gap 22, Positive urine ketones.',
      options: [
        'Diabetic Ketoacidosis',
        'Hyperosmolar Hyperglycemic State',
        'Lactic Acidosis',
        'Alcoholic Ketoacidosis'
      ],
      correctAnswer: 'Diabetic Ketoacidosis',
      topic: 'Endocrinology',
      explanation: 'This patient presents with the classic triad of DKA: hyperglycemia, ketosis, and acidosis. The combination of elevated glucose, positive urine ketones, metabolic acidosis with an increased anion gap, and clinical signs of dehydration are diagnostic for DKA.',
      difficulty: 'medium',
      tags: ['diabetes',        'ketoacidosis', 'endocrinology', 'emergency'],
    };
    
    if (activeTab === 'single') {
      setSingleQuestion(sampleCaseStudy);
    } else if (activeTab === 'bulk') {
      setBulkQuestions([...bulkQuestions, sampleCaseStudy]);
    }
    
    toast({
      description: 'Sample case study generated',
    });
  };

  // Generate sample comprehensive question
  const generateSampleComprehensive = () => {
    const sampleComprehensive = {
      text: 'Acute Coronary Syndrome Case',
      questionType: 'comprehensive',
      clinicalScenario: 'A 62-year-old male with a history of hypertension and hyperlipidemia presents to the emergency department with crushing substernal chest pain that began 2 hours ago while watching TV. The pain radiates to his left arm and jaw, and is associated with diaphoresis and nausea. His vital signs are: BP 160/95 mmHg, HR 92 bpm, RR 20/min, O2 saturation 97% on room air. His ECG shows 2mm ST-segment elevation in leads V1-V4.',
      topic: 'Cardiology',
      difficulty: 'hard',
      tags: ['cardiology', 'ACS', 'myocardial infarction', 'emergency'],
      subQuestions: [
        {
          text: 'What is the most likely diagnosis?',
          options: [
            'Anterior ST-elevation myocardial infarction',
            'Unstable angina',
            'Non-ST-elevation myocardial infarction',
            'Prinzmetal angina'
          ],
          correctAnswer: 'Anterior ST-elevation myocardial infarction',
          explanation: 'The patient presents with typical anginal symptoms and has ST-segment elevation in the anterior leads (V1-V4), which is diagnostic for an anterior STEMI.'
        },
        {
          text: 'Which coronary artery is most likely occluded?',
          options: [
            'Left anterior descending artery',
            'Right coronary artery',
            'Left circumflex artery',
            'Left main coronary artery'
          ],
          correctAnswer: 'Left anterior descending artery',
          explanation: 'ST-elevation in leads V1-V4 indicates anterior wall ischemia, which is supplied by the left anterior descending (LAD) artery.'
        },
        {
          text: 'What is the most appropriate immediate management?',
          options: [
            'Primary percutaneous coronary intervention',
            'Fibrinolytic therapy',
            'Conservative management with antiplatelet therapy',
            'Coronary artery bypass grafting'
          ],
          correctAnswer: 'Primary percutaneous coronary intervention',
          explanation: 'Primary PCI is the preferred reperfusion strategy for STEMI when it can be performed in a timely manner by an experienced team.'
        }
      ]
    };
    
    if (activeTab === 'comprehensive') {
      setComprehensiveQuestion(sampleComprehensive);
    } else if (activeTab === 'bulk') {
      setBulkQuestions([...bulkQuestions, sampleComprehensive]);
    }
    
    toast({
      description: 'Sample comprehensive question generated',
    });
  };

  return (
    <MainLayout requiredRoles={'admin'}>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Question Bank</h1>
            <p className="text-muted-foreground mt-1">Create and manage questions for your exams</p>
          </div>
          
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-1">
                  <Lightbulb className="h-4 w-4" />
                  <span>Examples</span>
                  <ChevronDown className="h-4 w-4 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={generateSampleQuestion}>
                  <FileText className="h-4 w-4 mr-2" />
                  Simple MCQ Example
                </DropdownMenuItem>
                <DropdownMenuItem onClick={generateSampleCaseStudy}>
                  <BookOpen className="h-4 w-4 mr-2" />
                  Case Study Example
                </DropdownMenuItem>
                <DropdownMenuItem onClick={generateSampleComprehensive}>
                  <Layers className="h-4 w-4 mr-2" />
                  Comprehensive Example
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <Button variant="outline" onClick={() => setShowTips(!showTips)}>
              {showTips ? <XCircle className="h-4 w-4 mr-2" /> : <Info className="h-4 w-4 mr-2" />}
              {showTips ? 'Hide Tips' : 'Show Tips'}
            </Button>
          </div>
        </div>
        
        {showTips && (
          <Alert className="mb-6 bg-blue-50 border-blue-200">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertTitle className="text-blue-800">Tips for Creating Effective Questions</AlertTitle>
            <AlertDescription className="text-blue-700">
              <ul className="list-disc pl-5 mt-2 space-y-1 text-sm">
                <li>Keep questions clear, concise, and focused on a single concept</li>
                <li>Ensure all options are plausible and of similar length</li>
                <li>Avoid negative phrasing (e.g., "Which of the following is NOT...")</li>
                <li>Include detailed explanations to enhance learning</li>
                <li>Use case studies to test application of knowledge in clinical scenarios</li>
              </ul>
            </AlertDescription>
          </Alert>
        )}
        
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center">
              <Edit className="h-5 w-5 mr-2" />
              Create New Questions
            </CardTitle>
            <CardDescription>
              Add single, multiple, or comprehensive questions for your exams
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="single" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  <span>Single Question</span>
                </TabsTrigger>
                <TabsTrigger value="bulk" className="flex items-center gap-2">
                  <Layers className="h-4 w-4" />
                  <span>Multiple Questions</span>
                </TabsTrigger>
                <TabsTrigger value="comprehensive" className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  <span>Comprehensive Question</span>
                </TabsTrigger>
              </TabsList>

              {/* Single Question Tab */}
              <TabsContent value="single">
                <Card>
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg">Create Single Question</CardTitle>
                      <div className="flex items-center gap-2">
                        <Progress value={progress} className="w-32 h-2" />
                        <span className="text-xs text-muted-foreground">{progress}% complete</span>
                      </div>
                    </div>
                    <CardDescription>
                      Add a single question, either a simple MCQ or a case-study
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <QuestionTypeCard
                        icon={FileText}
                        title="Simple MCQ"
                        description="Basic multiple-choice question with 4 options"
                        onClick={() => setSingleQuestion({...singleQuestion, questionType: 'simple', clinicalScenario: ''})}
                        active={singleQuestion.questionType === 'simple'}
                      />
                      <QuestionTypeCard
                        icon={BookOpen}
                        title="Case Study"
                        description="Question based on a clinical scenario"
                        onClick={() => setSingleQuestion({...singleQuestion, questionType: 'case-study'})}
                        active={singleQuestion.questionType === 'case-study'}
                      />
                      <QuestionTypeCard
                        icon={Layers}
                        title="Comprehensive"
                        description="Clinical scenario with multiple sub-questions"
                        onClick={() => setActiveTab('comprehensive')}
                        active={false}
                      />
                    </div>
                    
                    <Separator />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <FormField 
                          label="Topic" 
                          tooltip="Categorize your question by subject area"
                        >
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
                        </FormField>
                        
                        <FormField 
                          label="Difficulty" 
                          tooltip="Set the difficulty level of your question"
                        >
                          <Select
                            options={[
                              { value: 'easy', label: 'Easy' },
                              { value: 'medium', label: 'Medium' },
                              { value: 'hard', label: 'Hard' },
                            ]}
                            value={{ 
                              value: singleQuestion.difficulty, 
                              label: singleQuestion.difficulty.charAt(0).toUpperCase() + singleQuestion.difficulty.slice(1) 
                            }}
                            onChange={(option) => setSingleQuestion({ ...singleQuestion, difficulty: option.value })}
                            styles={customStyles}
                          />
                        </FormField>
                        
                        <FormField 
                          label="Tags" 
                          tooltip="Add keywords to help with searching and filtering (comma-separated)"
                        >
                          <Input
                            placeholder="e.g., hematology, diagnosis"
                            value={singleQuestion.tags.join(', ')}
                            onChange={(e) => setSingleQuestion({ 
                              ...singleQuestion, 
                              tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag) 
                            })}
                          />
                        </FormField>
                        
                        {singleQuestion.questionType === 'case-study' && (
                          <FormField 
                            label="Clinical Scenario" 
                            required 
                            tooltip="Describe the patient case or clinical situation"
                            className={cn(
                              validationErrors.clinicalScenario && "text-red-500"
                            )}
                          >
                            <Textarea
                              placeholder="e.g., A 32-year-old woman reports excessive thirst..."
                              value={singleQuestion.clinicalScenario}
                              onChange={(e) => setSingleQuestion({ ...singleQuestion, clinicalScenario: e.target.value })}
                              className={cn(
                                "min-h-[100px]",
                                validationErrors.clinicalScenario && "border-red-500 focus-visible:ring-red-500"
                              )}
                            />
                            {validationErrors.clinicalScenario && (
                              <p className="text-xs text-red-500 mt-1">{validationErrors.clinicalScenario}</p>
                            )}
                          </FormField>
                        )}
                        
                        <FormField 
                          label="Question Text" 
                          required 
                          tooltip="The actual question you're asking"
                          className={cn(
                            validationErrors.text && "text-red-500"
                          )}
                        >
                          <Textarea
                            placeholder="e.g., What is the most likely diagnosis?"
                            value={singleQuestion.text}
                            onChange={(e) => setSingleQuestion({ ...singleQuestion, text: e.target.value })}
                            className={cn(
                              validationErrors.text && "border-red-500 focus-visible:ring-red-500"
                            )}
                          />
                          {validationErrors.text && (
                            <p className="text-xs text-red-500 mt-1">{validationErrors.text}</p>
                          )}
                        </FormField>

                        <FormField 
                          label="Image (Optional)"
                          tooltip="Add an image via URL or upload a file. If both are provided, the file will be used."
                        >
                          <div className="space-y-2">
                            <Input
                              type="url"
                              placeholder="https://example.com/image.jpg"
                              value={singleQuestion.imageUrl}
                              onChange={(e) => {
                                setSingleQuestion({ ...singleQuestion, imageUrl: e.target.value });
                                if (e.target.value) {
                                  setSingleImageFile(null);
                                  setSingleImagePreview('');
                                }
                              }}
                            />
                            <div className="flex items-center gap-3">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    setSingleImageFile(file);
                                    const url = URL.createObjectURL(file);
                                    setSingleImagePreview(url);
                                    // Clear URL if file chosen
                                    setSingleQuestion({ ...singleQuestion, imageUrl: '' });
                                  } else {
                                    setSingleImageFile(null);
                                    setSingleImagePreview('');
                                  }
                                }}
                              />
                              {(singleImagePreview || singleQuestion.imageUrl) && (
                                <span className="text-xs text-muted-foreground">Preview shown below</span>
                              )}
                            </div>
                            {(singleImagePreview || singleQuestion.imageUrl) && (
                              <div className="mt-2">
                                <img
                                  src={singleImagePreview || singleQuestion.imageUrl}
                                  alt="Question visual"
                                  className="max-h-40 rounded border"
                                />
                              </div>
                            )}
                          </div>
                        </FormField>

                      </div>
                      
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-4">
                          {singleQuestion.options.map((option, index) => (
                            <FormField 
                              key={index} 
                              label={`Option ${index + 1}`} 
                              required
                              className={cn(
                                validationErrors.options && "text-red-500"
                              )}
                            >
                              <div className="flex gap-2">
                                <Input
                                  placeholder={`Option ${index + 1}`}
                                  value={option}
                                  onChange={(e) => {
                                    const newOptions = [...singleQuestion.options];
                                    newOptions[index] = e.target.value;
                                    setSingleQuestion({ ...singleQuestion, options: newOptions });
                                  }}
                                  className={cn(
                                    validationErrors.options && "border-red-500 focus-visible:ring-red-500"
                                  )}
                                />
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button 
                                        type="button" 
                                        variant="outline" 
                                        size="icon"
                                        className={cn(
                                          "h-10 w-10",
                                          singleQuestion.correctAnswer === option && option 
                                            ? "bg-green-50 border-green-200 text-green-600" 
                                            : "text-muted-foreground"
                                        )}
                                        onClick={() => {
                                          if (option) {
                                            setSingleQuestion({ ...singleQuestion, correctAnswer: option });
                                          }
                                        }}
                                      >
                                        {singleQuestion.correctAnswer === option && option 
                                          ? <CheckCircle2 className="h-4 w-4" /> 
                                          : <Circle className="h-4 w-4" />
                                        }
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>Mark as correct answer</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </div>
                            </FormField>
                          ))}
                          
                          {validationErrors.options && (
                            <p className="text-xs text-red-500 -mt-2">{validationErrors.options}</p>
                          )}
                        </div>
                        
                        <FormField 
                          label="Correct Answer" 
                          required 
                          tooltip="Must match one of the options exactly"
                          className={cn(
                            validationErrors.correctAnswer && "text-red-500"
                          )}
                        >
                          <div className="relative">
                            <Input
                              placeholder="Must match one of the options"
                              value={singleQuestion.correctAnswer}
                              onChange={(e) => setSingleQuestion({ ...singleQuestion, correctAnswer: e.target.value })}
                              className={cn(
                                validationErrors.correctAnswer && "border-red-500 focus-visible:ring-red-500",
                                singleQuestion.options.includes(singleQuestion.correctAnswer) && singleQuestion.correctAnswer 
                                  ? "border-green-500 focus-visible:ring-green-500 pr-10" 
                                  : "pr-10"
                              )}
                            />
                            {singleQuestion.options.includes(singleQuestion.correctAnswer) && singleQuestion.correctAnswer ? (
                              <CheckCircle2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-green-500" />
                            ) : (
                              <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                          {validationErrors.correctAnswer && (
                            <p className="text-xs text-red-500 mt-1">{validationErrors.correctAnswer}</p>
                          )}
                        </FormField>
                        
                        <FormField 
                          label="Explanation" 
                          tooltip="Explain why the correct answer is right (will be shown after answering)"
                        >
                          <Textarea
                            placeholder="Explain why this answer is correct"
                            value={singleQuestion.explanation}
                            onChange={(e) => setSingleQuestion({ ...singleQuestion, explanation: e.target.value })}
                            className="min-h-[100px]"
                          />
                        </FormField>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center pt-4">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSingleQuestion({
                            text: '',
                            questionType: 'simple',
                            options: ['', '', '', ''],
                            correctAnswer: '',
                            topic: '',
                            explanation: '',
                            difficulty: 'easy',
                            tags: [],
                            clinicalScenario: '',
                            imageUrl: '',
                          });
                          setValidationErrors({});
                          setSingleImageFile(null);
                          setSingleImagePreview('');
                        }}
                      >
                        Clear Form
                      </Button>
                      
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => setPreviewMode(!previewMode)}
                        >
                          {previewMode ? 'Edit Mode' : 'Preview'}
                        </Button>
                        
                        <Button
                          onClick={handleCreateSingleQuestion}
                          disabled={isLoading}
                          className="gap-2"
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Creating...
                            </>
                          ) : (
                            <>
                              <Save className="h-4 w-4" />
                              Save Question
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                    
                    {previewMode && (
                      <div className="mt-6 border rounded-lg p-6 bg-gray-50">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="text-lg font-medium">Question Preview</h3>
                          <div className="flex items-center gap-2">
                            {singleQuestion.topic && (
                              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                {singleQuestion.topic}
                              </Badge>
                            )}
                            <DifficultyBadge difficulty={singleQuestion.difficulty} />
                          </div>
                        </div>

                        {singleQuestion.questionType === 'case-study' && singleQuestion.clinicalScenario && (
                          <div className="mb-4 p-4 bg-white rounded border">
                            <h4 className="text-sm font-medium mb-2 text-gray-500">Clinical Scenario:</h4>
                            <p className="whitespace-pre-line">{singleQuestion.clinicalScenario}</p>
                          </div>
                        )}

                        {(singleImagePreview || singleQuestion.imageUrl) && (
                          <div className="mb-4">
                            <img
                              src={singleImagePreview || singleQuestion.imageUrl}
                              alt="Question visual"
                              className="max-h-48 rounded border"
                            />
                          </div>
                        )}

                        <div className="mb-6">
                          <p className="font-medium">{singleQuestion.text}</p>
                        </div>
                        
                        <div className="space-y-2 mb-6">
                          {singleQuestion.options.map((option, index) => (
                            <div 
                              key={index}
                              className={cn(
                                "flex items-center p-3 rounded border",
                                option === singleQuestion.correctAnswer 
                                  ? "bg-green-50 border-green-200" 
                                  : "bg-white"
                              )}
                            >
                              <div className={cn(
                                "w-6 h-6 rounded-full flex items-center justify-center mr-3 text-xs font-medium",
                                option === singleQuestion.correctAnswer 
                                  ? "bg-green-500 text-white" 
                                  : "bg-gray-100 text-gray-700"
                              )}>
                                {String.fromCharCode(65 + index)}
                              </div>
                              <span>{option || `[Option ${index + 1}]`}</span>
                              {option === singleQuestion.correctAnswer && (
                                <CheckCircle2 className="ml-auto h-5 w-5 text-green-500" />
                              )}
                            </div>
                          ))}
                        </div>
                        
                        {singleQuestion.explanation && (
                          <div className="p-4 bg-blue-50 rounded border border-blue-200">
                            <h4 className="text-sm font-medium mb-2 flex items-center text-blue-700">
                              <Lightbulb className="h-4 w-4 mr-2" />
                              Explanation:
                            </h4>
                            <p className="text-blue-800">{singleQuestion.explanation}</p>
                          </div>
                        )}
                        
                        {singleQuestion.tags.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {singleQuestion.tags.map((tag, index) => (
                              <Badge key={index} variant="outline" className="bg-gray-100">
                                <Tag className="h-3 w-3 mr-1" />
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Bulk Questions Tab */}
              <TabsContent value="bulk">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg">Add Multiple Questions</CardTitle>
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
                    </div>
                    <CardDescription>
                      Create multiple questions at once or upload from a JSON file
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <Alert className="bg-amber-50 border-amber-200">
                      <Info className="h-4 w-4 text-amber-600" />
                      <AlertTitle className="text-amber-800">JSON Format</AlertTitle>
                      <AlertDescription className="text-amber-700 text-xs">
                        <div className="flex justify-between items-center mb-2">
                          <span>Expected format for uploaded questions:</span>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 text-xs text-amber-800"
                            onClick={() => {
                              navigator.clipboard.writeText(`[
  {
    "text": "Simple Question?",
    "questionType": "simple",
    "options": ["Option1", "Option2", "Option3", "Option4"],
    "correctAnswer": "Option3",
    "topic": "TopicName",
    "explanation": "Explanation text",
    "difficulty": "easy",
    "tags": ["tag1", "tag2"]
  }
]`);
                              toast({
                                description: 'JSON template copied to clipboard',
                              });
                            }}
                          >
                            <Copy className="h-3 w-3 mr-1" />
                            Copy Template
                          </Button>
                        </div>
                        <code className="block p-2 bg-amber-100 rounded text-amber-900 overflow-x-auto">
                          {`[
  {
    "text": "Simple Question?",
    "questionType": "simple",
    "options": ["Option1", "Option2", "Option3", "Option4"],
    "correctAnswer": "Option3",
    "topic": "TopicName",
    "explanation": "Explanation text",
    "difficulty": "easy",
    "tags": ["tag1", "tag2"]
  },
  {
    "text": "Case Study Title",
    "questionType": "case-study",
    "clinicalScenario": "Scenario text",
    "options": ["Option1", "Option2", "Option3", "Option4"],
    "correctAnswer": "Option3",
    "topic": "TopicName",
    "explanation": "Explanation text",
    "difficulty": "medium",
    "tags": ["tag1", "tag2"]
  }
]`}
                        </code>
                      </AlertDescription>
                    </Alert>

                    <div className="space-y-3">
                      <FormField 
                        label="Default Topic for All Questions" 
                        tooltip="This topic will be applied to all questions if enabled below"
                      >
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
                        <div className="flex items-center space-x-2 mt-2">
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
                      </FormField>
                    </div>

                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-medium flex items-center">
                        <Layers className="h-4 w-4 mr-2" />
                        Questions ({bulkQuestions.length})
                      </h3>
                      <div className="flex gap-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="sm">
                              <Plus className="h-4 w-4 mr-2" />
                              Add Question
                              <ChevronDown className="h-4 w-4 ml-1" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => addBulkQuestion('simple')}>
                              <FileText className="h-4 w-4 mr-2" />
                              Simple MCQ
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => addBulkQuestion('case-study')}>
                              <BookOpen className="h-4 w-4 mr-2" />
                              Case Study
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => addBulkQuestion('comprehensive')}>
                              <Layers className="h-4 w-4 mr-2" />
                              Comprehensive
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    <div id="bulk-questions-section" className="max-h-[500px] overflow-y-auto space-y-2 pr-1">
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
                                                      className={cn(
                                                        "border rounded-md mb-3",
                                                        validationErrors[qIndex] ? "border-red-300 bg-red-50" : "border-border"
                                                      )}
                                                    >
                                                      <AccordionTrigger className="px-4 py-3 hover:no-underline">
                                                        <div className="flex items-center justify-between w-full pr-4">
                                                          <div className="flex items-center gap-2">
                                                            <Badge variant="outline" className="mr-1">
                                                              {qIndex + 1}
                                                            </Badge>
                                                            <span className="text-sm truncate max-w-[300px]">
                                                              {question.text || 'Untitled Question'}
                                                            </span>
                                                            <Badge variant="secondary" className="ml-1">
                                                              {question.questionType === 'simple' ? 'Simple MCQ' : 
                                                               question.questionType === 'case-study' ? 'Case Study' : 'Comprehensive'}
                                                            </Badge>
                                                            <DifficultyBadge difficulty={question.difficulty} />
                                                          </div>
                                                          <div className="flex items-center gap-1">
                                                            {validationErrors[qIndex] && (
                                                              <Badge variant="destructive" className="mr-2">
                                                                <AlertCircle className="h-3 w-3 mr-1" />
                                                                Error
                                                              </Badge>
                                                            )}
                                                            <Button
                                                              variant="ghost"
                                                              size="sm"
                                                              onClick={(e) => {
                                                                e.stopPropagation();
                                                                duplicateQuestion(qIndex);
                                                              }}
                                                              className="h-8 w-8 p-0"
                                                            >
                                                              <Copy className="h-4 w-4 text-blue-500" />
                                                            </Button>
                                                            <Button
                                                              variant="ghost"
                                                              size="sm"
                                                              onClick={(e) => {
                                                                e.stopPropagation();
                                                                removeBulkQuestion(qIndex);
                                                              }}
                                                              className="h-8 w-8 p-0"
                                                            >
                                                              <Trash2 className="h-4 w-4 text-red-500" />
                                                            </Button>
                                                          </div>
                                                        </div>
                                                      </AccordionTrigger>
                                                      <AccordionContent className="px-4 py-3">
                                                        <div className="space-y-4">
                                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            <FormField 
                                                              label="Question Type" 
                                                              required
                                                            >
                                                              <Select
                                                                options={[
                                                                  { value: 'simple', label: 'Simple MCQ' },
                                                                  { value: 'case-study', label: 'Case Study' },
                                                                  { value: 'comprehensive', label: 'Comprehensive' },
                                                                ]}
                                                                value={{ 
                                                                  value: question.questionType, 
                                                                  label: question.questionType === 'simple' ? 'Simple MCQ' : 
                                                                         question.questionType === 'case-study' ? 'Case Study' : 'Comprehensive' 
                                                                }}
                                                                onChange={(option) => {
                                                                  const newType = option.value;
                                                                  const updatedQuestion = {
                                                                    ...question,
                                                                    questionType: newType,
                                                                    options: newType !== 'comprehensive' ? question.options || ['', '', '', ''] : undefined,
                                                                    correctAnswer: newType !== 'comprehensive' ? question.correctAnswer || '' : undefined,
                                                                    clinicalScenario: ['case-study', 'comprehensive'].includes(newType) ? question.clinicalScenario || '' : undefined,
                                                                    subQuestions: newType === 'comprehensive' ? question.subQuestions || [] : undefined,
                                                                  };
                                                                  updateBulkQuestion(qIndex, 'questionType', newType);
                                                                  setBulkQuestions([...bulkQuestions.slice(0, qIndex), updatedQuestion, ...bulkQuestions.slice(qIndex + 1)]);
                                                                }}
                                                                styles={customStyles}
                                                              />
                                                            </FormField>
                        
                                                            <FormField 
                                                              label="Topic"
                                                            >
                                                              {applyGlobalTopic && globalTopic ? (
                                                                <div className="flex items-center gap-2">
                                                                  <Input
                                                                    value={globalTopic}
                                                                    disabled
                                                                    className="bg-muted"
                                                                    placeholder="Topic set by default topic above"
                                                                  />
                                                                  <TooltipProvider>
                                                                    <Tooltip>
                                                                      <TooltipTrigger asChild>
                                                                        <Button 
                                                                          variant="outline" 
                                                                          size="icon" 
                                                                          className="h-10 w-10 flex-shrink-0"
                                                                          onClick={() => {
                                                                            const updatedQuestion = { ...question, topic: '' };
                                                                            setBulkQuestions([...bulkQuestions.slice(0, qIndex), updatedQuestion, ...bulkQuestions.slice(qIndex + 1)]);
                                                                            setApplyGlobalTopic(false);
                                                                          }}
                                                                        >
                                                                          <X className="h-4 w-4" />
                                                                        </Button>
                                                                      </TooltipTrigger>
                                                                      <TooltipContent>
                                                                        <p>Override global topic for this question</p>
                                                                      </TooltipContent>
                                                                    </Tooltip>
                                                                  </TooltipProvider>
                                                                </div>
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
                                                            </FormField>
                                                          </div>
                        
                                                          {['case-study', 'comprehensive'].includes(question.questionType) && (
                                                            <FormField 
                                                              label="Clinical Scenario" 
                                                              required
                                                              className={cn(
                                                                validationErrors[qIndex]?.clinicalScenario && "text-red-500"
                                                              )}
                                                            >
                                                              <Textarea
                                                                placeholder="e.g., A 32-year-old woman reports excessive thirst..."
                                                                value={question.clinicalScenario || ''}
                                                                onChange={(e) => updateBulkQuestion(qIndex, 'clinicalScenario', e.target.value)}
                                                                className={cn(
                                                                  "min-h-[100px]",
                                                                  validationErrors[qIndex]?.clinicalScenario && "border-red-500 focus-visible:ring-red-500"
                                                                )}
                                                              />
                                                              {validationErrors[qIndex]?.clinicalScenario && (
                                                                <p className="text-xs text-red-500 mt-1">{validationErrors[qIndex].clinicalScenario}</p>
                                                              )}
                                                            </FormField>
                                                          )}
                        
                                                          <FormField 
                                                            label={question.questionType === 'comprehensive' ? 'Scenario Title' : 'Question Text'} 
                                                            required
                                                            className={cn(
                                                              validationErrors[qIndex]?.text && "text-red-500"
                                                            )}
                                                          >
                                                            <Textarea
                                                              placeholder={question.questionType === 'comprehensive' ? 'e.g., Aplastic Anemia Case' : 'Enter your question'}
                                                              value={question.text}
                                                              onChange={(e) => updateBulkQuestion(qIndex, 'text', e.target.value)}
                                                              className={cn(
                                                                validationErrors[qIndex]?.text && "border-red-500 focus-visible:ring-red-500"
                                                              )}
                                                            />
                                                            {validationErrors[qIndex]?.text && (
                                                              <p className="text-xs text-red-500 mt-1">{validationErrors[qIndex].text}</p>
                                                            )}
                                                          </FormField>
                        
                                                          {question.questionType !== 'comprehensive' && (
                                                            <>
                                                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                                {question.options?.map((option, oIndex) => (
                                                                  <FormField 
                                                                    key={oIndex} 
                                                                    label={`Option ${oIndex + 1}`} 
                                                                    required
                                                                    className={cn(
                                                                      validationErrors[qIndex]?.options && "text-red-500"
                                                                    )}
                                                                  >
                                                                    <div className="flex gap-2">
                                                                      <Input
                                                                        placeholder={`Option ${oIndex + 1}`}
                                                                        value={option}
                                                                        onChange={(e) => updateBulkQuestion(qIndex, `option${oIndex}`, e.target.value)}
                                                                        className={cn(
                                                                          validationErrors[qIndex]?.options && "border-red-500 focus-visible:ring-red-500"
                                                                        )}
                                                                      />
                                                                      <TooltipProvider>
                                                                        <Tooltip>
                                                                          <TooltipTrigger asChild>
                                                                            <Button 
                                                                              type="button" 
                                                                              variant="outline" 
                                                                              size="icon"
                                                                              className={cn(
                                                                                "h-10 w-10",
                                                                                question.correctAnswer === option && option 
                                                                                  ? "bg-green-50 border-green-200 text-green-600" 
                                                                                  : "text-muted-foreground"
                                                                              )}
                                                                              onClick={() => {
                                                                                if (option) {
                                                                                  updateBulkQuestion(qIndex, 'correctAnswer', option);
                                                                                }
                                                                              }}
                                                                            >
                                                                              {question.correctAnswer === option && option 
                                                                                ? <CheckCircle2 className="h-4 w-4" /> 
                                                                                : <Circle className="h-4 w-4" />
                                                                              }
                                                                            </Button>
                                                                          </TooltipTrigger>
                                                                          <TooltipContent>
                                                                            <p>Mark as correct answer</p>
                                                                          </TooltipContent>
                                                                        </Tooltip>
                                                                      </TooltipProvider>
                                                                    </div>
                                                                  </FormField>
                                                                ))}
                                                              </div>
                                                              
                                                              {validationErrors[qIndex]?.options && (
                                                                <p className="text-xs text-red-500 -mt-2">{validationErrors[qIndex].options}</p>
                                                              )}
                        
                                                              <FormField 
                                                                label="Correct Answer" 
                                                                required
                                                                className={cn(
                                                                  validationErrors[qIndex]?.correctAnswer && "text-red-500"
                                                                )}
                                                              >
                                                                <div className="relative">
                                                                  <Input
                                                                    placeholder="Must match one of the options"
                                                                    value={question.correctAnswer || ''}
                                                                    onChange={(e) => updateBulkQuestion(qIndex, 'correctAnswer', e.target.value)}
                                                                    className={cn(
                                                                      validationErrors[qIndex]?.correctAnswer && "border-red-500 focus-visible:ring-red-500",
                                                                      question.options?.includes(question.correctAnswer) && question.correctAnswer 
                                                                        ? "border-green-500 focus-visible:ring-green-500 pr-10" 
                                                                        : "pr-10"
                                                                    )}
                                                                  />
                                                                  {question.options?.includes(question.correctAnswer) && question.correctAnswer ? (
                                                                    <CheckCircle2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-green-500" />
                                                                  ) : (
                                                                    <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                                  )}
                                                                </div>
                                                                {validationErrors[qIndex]?.correctAnswer && (
                                                                  <p className="text-xs text-red-500 mt-1">{validationErrors[qIndex].correctAnswer}</p>
                                                                )}
                                                              </FormField>
                        
                                                              <FormField 
                                                                label="Explanation (Optional)"
                                                              >
                                                                <Textarea
                                                                  placeholder="Explain why this answer is correct"
                                                                  value={question.explanation || ''}
                                                                  onChange={(e) => updateBulkQuestion(qIndex, 'explanation', e.target.value)}
                                                                />
                                                              </FormField>
                                                            </>
                                                          )}
                        
                                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            <FormField 
                                                              label="Difficulty"
                                                            >
                                                              <Select
                                                                options={[
                                                                  { value: 'easy', label: 'Easy' },
                                                                  { value: 'medium', label: 'Medium' },
                                                                  { value: 'hard', label: 'Hard' },
                                                                ]}
                                                                value={{ 
                                                                  value: question.difficulty, 
                                                                  label: question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1) 
                                                                }}
                                                                onChange={(option) => updateBulkQuestion(qIndex, 'difficulty', option.value)}
                                                                styles={customStyles}
                                                              />
                                                            </FormField>
                        
                            onChange={(e) => updateBulkQuestion(qIndex, 'tags', e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag))}
                          <FormField 
                            label="Tags" 
                            tooltip="Add keywords to help organize questions"
                          >
                            <Input
                              placeholder="e.g., hematology, diagnosis"
                              value={question.tags?.join(', ')}
                              onChange={(e) => updateBulkQuestion(qIndex, 'tags', e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag))}
                            />
                          </FormField>
                                  </div>

                                  {question.questionType === 'comprehensive' && (
                                    <div className="space-y-4 mt-4">
                                      <div className="flex justify-between items-center">
                                        <h4 className="text-sm font-medium flex items-center">
                                          <Layers className="h-4 w-4 mr-2" />
                                          Sub-Questions ({question.subQuestions?.length || 0})
                                        </h4>
                                        <Button size="sm" onClick={() => addSubQuestion(qIndex)}>
                                          <Plus className="h-4 w-4 mr-2" />
                                          Add Sub-Question
                                        </Button>
                                      </div>
                                      
                                      {validationErrors[qIndex]?.subQuestions && typeof validationErrors[qIndex].subQuestions === 'string' && (
                                        <p className="text-xs text-red-500">{validationErrors[qIndex].subQuestions}</p>
                                      )}
                                      
                                      {question.subQuestions?.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center p-4 border border-dashed rounded-md text-center">
                                          <AlertCircle className="h-6 w-6 text-muted-foreground mb-2" />
                                          <p className="text-xs text-muted-foreground">No sub-questions added yet</p>
                                        </div>
                                      ) : (
                                        <Accordion
                                          type="single"
                                          collapsible
                                          value={activeAccordion}
                                          onValueChange={setActiveAccordion}
                                        >
                                          {question.subQuestions.map((subQuestion, sqIndex) => (
                                            <AccordionItem
                                              key={sqIndex}
                                              value={`subquestion-${qIndex}-${sqIndex}`}
                                              className={cn(
                                                "border rounded-md mb-2",
                                                validationErrors[qIndex]?.subQuestions?.[sqIndex] ? "border-red-300 bg-red-50" : "border-border"
                                              )}
                                            >
                                              <AccordionTrigger className="px-4 py-2 hover:no-underline">
                                                <div className="flex items-center justify-between w-full pr-4">
                                                  <div className="flex items-center">
                                                    <Badge variant="outline" className="mr-2">
                                                      {sqIndex + 1}
                                                    </Badge>
                                                    <span className="text-sm truncate max-w-[300px]">
                                                      {subQuestion.text || 'Untitled Sub-Question'}
                                                    </span>
                                                  </div>
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={(e) => {
                                                      e.stopPropagation();
                                                      removeSubQuestion(qIndex, sqIndex);
                                                    }}
                                                    className="h-8 w-8 p-0"
                                                  >
                                                    <Trash2 className="h-4 w-4 text-red-500" />
                                                  </Button>
                                                </div>
                                              </AccordionTrigger>
                                              <AccordionContent className="px-4 py-2">
                                                <div className="space-y-4">
                                                  <FormField 
                                                    label="Sub-Question Text" 
                                                    required
                                                    className={cn(
                                                      validationErrors[qIndex]?.subQuestions?.[sqIndex]?.text && "text-red-500"
                                                    )}
                                                  >
                                                    <Input
                                                      placeholder="e.g., What is the most likely diagnosis?"
                                                      value={subQuestion.text}
                                                      onChange={(e) => updateSubQuestion(qIndex, sqIndex, 'text', e.target.value)}
                                                      className={cn(
                                                        validationErrors[qIndex]?.subQuestions?.[sqIndex]?.text && "border-red-500 focus-visible:ring-red-500"
                                                      )}
                                                    />
                                                    {validationErrors[qIndex]?.subQuestions?.[sqIndex]?.text && (
                                                      <p className="text-xs text-red-500 mt-1">{validationErrors[qIndex].subQuestions[sqIndex].text}</p>
                                                    )}
                                                  </FormField>

                                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                    {subQuestion.options.map((option, oIndex) => (
                                                      <FormField 
                                                        key={oIndex} 
                                                        label={`Option ${oIndex + 1}`} 
                                                        required
                                                        className={cn(
                                                          validationErrors[qIndex]?.subQuestions?.[sqIndex]?.options && "text-red-500"
                                                        )}
                                                      >
                                                        <div className="flex gap-2">
                                                          <Input
                                                            placeholder={`Option ${oIndex + 1}`}
                                                            value={option}
                                                            onChange={(e) => updateSubQuestion(qIndex, sqIndex, `option${oIndex}`, e.target.value)}
                                                            className={cn(
                                                              validationErrors[qIndex]?.subQuestions?.[sqIndex]?.options && "border-red-500 focus-visible:ring-red-500"
                                                            )}
                                                          />
                                                          <TooltipProvider>
                                                            <Tooltip>
                                                              <TooltipTrigger asChild>
                                                                <Button 
                                                                  type="button" 
                                                                  variant="outline" 
                                                                  size="icon"
                                                                  className={cn(
                                                                    "h-10 w-10",
                                                                    subQuestion.correctAnswer === option && option 
                                                                      ? "bg-green-50 border-green-200 text-green-600" 
                                                                      : "text-muted-foreground"
                                                                  )}
                                                                  onClick={() => {
                                                                    if (option) {
                                                                      updateSubQuestion(qIndex, sqIndex, 'correctAnswer', option);
                                                                    }
                                                                  }}
                                                                >
                                                                  {subQuestion.correctAnswer === option && option 
                                                                    ? <CheckCircle2 className="h-4 w-4" /> 
                                                                    : <Circle className="h-4 w-4" />
                                                                  }
                                                                </Button>
                                                              </TooltipTrigger>
                                                              <TooltipContent>
                                                                <p>Mark as correct answer</p>
                                                              </TooltipContent>
                                                            </Tooltip>
                                                          </TooltipProvider>
                                                        </div>
                                                      </FormField>
                                                    ))}
                                                  </div>
                                                  
                                                  {validationErrors[qIndex]?.subQuestions?.[sqIndex]?.options && (
                                                    <p className="text-xs text-red-500 -mt-2">{validationErrors[qIndex].subQuestions[sqIndex].options}</p>
                                                  )}

                                                  <FormField 
                                                    label="Correct Answer" 
                                                    required
                                                    className={cn(
                                                      validationErrors[qIndex]?.subQuestions?.[sqIndex]?.correctAnswer && "text-red-500"
                                                    )}
                                                  >
                                                    <div className="relative">
                                                      <Input
                                                        placeholder="Must match one of the options"
                                                        value={subQuestion.correctAnswer}
                                                        onChange={(e) => updateSubQuestion(qIndex, sqIndex, 'correctAnswer', e.target.value)}
                                                        className={cn(
                                                          validationErrors[qIndex]?.subQuestions?.[sqIndex]?.correctAnswer && "border-red-500 focus-visible:ring-red-500",
                                                          subQuestion.options.includes(subQuestion.correctAnswer) && subQuestion.correctAnswer 
                                                            ? "border-green-500 focus-visible:ring-green-500 pr-10" 
                                                            : "pr-10"
                                                        )}
                                                      />
                                                      {subQuestion.options.includes(subQuestion.correctAnswer) && subQuestion.correctAnswer ? (
                                                        <CheckCircle2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-green-500" />
                                                      ) : (
                                                        <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                      )}
                                                    </div>
                                                    {validationErrors[qIndex]?.subQuestions?.[sqIndex]?.correctAnswer && (
                                                      <p className="text-xs text-red-500 mt-1">{validationErrors[qIndex].subQuestions[sqIndex].correctAnswer}</p>
                                                    )}
                                                  </FormField>

                                                  <FormField 
                                                    label="Explanation" 
                                                    required
                                                    className={cn(
                                                      validationErrors[qIndex]?.subQuestions?.[sqIndex]?.explanation && "text-red-500"
                                                    )}
                                                  >
                                                    <Textarea
                                                      placeholder="Explain why this answer is correct"
                                                      value={subQuestion.explanation}
                                                      onChange={(e) => updateSubQuestion(qIndex, sqIndex, 'explanation', e.target.value)}
                                                      className={cn(
                                                        validationErrors[qIndex]?.subQuestions?.[sqIndex]?.explanation && "border-red-500 focus-visible:ring-red-500"
                                                      )}
                                                    />
                                                    {validationErrors[qIndex]?.subQuestions?.[sqIndex]?.explanation && (
                                                      <p className="text-xs text-red-500 mt-1">{validationErrors[qIndex].subQuestions[sqIndex].explanation}</p>
                                                    )}
                                                  </FormField>
                                                </div>
                                              </AccordionContent>
                                            </AccordionItem>
                                          ))}
                                        </Accordion>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          ))}
                        </Accordion>
                      )}
                    </div>

                    {bulkQuestions.length > 0 && (
                      <div className="flex justify-end pt-4">
                        <Button
                          onClick={handleCreateBulkQuestions}
                          disabled={isLoading}
                          className="gap-2"
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Creating...
                            </>
                          ) : (
                            <>
                              <Save className="h-4 w-4" />
                              Save {bulkQuestions.length} Questions
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Comprehensive Question Tab */}
              <TabsContent value="comprehensive">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Add Comprehensive Question</CardTitle>
                    <CardDescription>
                      Create a clinical scenario with multiple sub-questions
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <FormField 
                          label="Topic" 
                          tooltip="Categorize your question by subject area"
                        >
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
                        </FormField>
                        
                        <FormField 
                          label="Clinical Scenario" 
                          required 
                          tooltip="Describe the patient case or clinical situation in detail"
                          className={cn(
                            validationErrors.clinicalScenario && "text-red-500"
                          )}
                        >
                          <Textarea
                            placeholder="e.g., A 28-year-old woman presents with fatigue, easy bruising, and frequent nosebleeds..."
                            value={comprehensiveQuestion.clinicalScenario}
                            onChange={(e) => setComprehensiveQuestion({ ...comprehensiveQuestion, clinicalScenario: e.target.value })}
                            className={cn(
                              "min-h-[150px]",
                              validationErrors.clinicalScenario && "border-red-500 focus-visible:ring-red-500"
                            )}
                          />
                          {validationErrors.clinicalScenario && (
                            <p className="text-xs text-red-500 mt-1">{validationErrors.clinicalScenario}</p>
                          )}
                        </FormField>
                        
                        <FormField 
                          label="Scenario Title" 
                          required 
                          tooltip="A descriptive title for this comprehensive question"
                          className={cn(
                            validationErrors.text && "text-red-500"
                          )}
                        >
                          <Input
                            placeholder="e.g., Aplastic Anemia Case"
                            value={comprehensiveQuestion.text}
                            onChange={(e) => setComprehensiveQuestion({ ...comprehensiveQuestion, text: e.target.value })}
                            className={cn(
                              validationErrors.text && "border-red-500 focus-visible:ring-red-500"
                            )}
                          />
                          {validationErrors.text && (
                            <p className="text-xs text-red-500 mt-1">{validationErrors.text}</p>
                          )}
                        </FormField>
                      </div>
                      
                      <div className="space-y-4">
                        <FormField 
                          label="Difficulty" 
                          tooltip="Set the difficulty level of your question"
                          >
                            <Select
                              options={[
                                { value: 'easy', label: 'Easy' },
                                { value: 'medium', label: 'Medium' },
                                { value: 'hard', label: 'Hard' },
                              ]}
                              value={{ 
                                value: comprehensiveQuestion.difficulty, 
                                label: comprehensiveQuestion.difficulty.charAt(0).toUpperCase() + comprehensiveQuestion.difficulty.slice(1) 
                              }}
                              onChange={(option) => setComprehensiveQuestion({ ...comprehensiveQuestion, difficulty: option.value })}
                              styles={customStyles}
                            />
                          </FormField>
                          
                          <FormField 
                            label="Tags" 
                            tooltip="Add keywords to help with searching and filtering (comma-separated)"
                          >
                            <Input
                              placeholder="e.g., aplastic-anemia, hematology, diagnosis"
                              value={comprehensiveQuestion.tags.join(', ')}
                              onChange={(e) => setComprehensiveQuestion({ 
                                ...comprehensiveQuestion, 
                                tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag) 
                              })}
                            />
                          </FormField>
                          
                          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                            <h4 className="text-sm font-medium text-blue-800 flex items-center mb-2">
                              <Info className="h-4 w-4 mr-2 text-blue-600" />
                              About Comprehensive Questions
                            </h4>
                            <p className="text-xs text-blue-700 mb-2">
                              Comprehensive questions allow you to create a detailed clinical scenario with multiple related sub-questions.
                            </p>
                            <ul className="list-disc text-xs text-blue-700 pl-5 space-y-1">
                              <li>Each sub-question has its own options, correct answer, and explanation</li>
                              <li>All sub-questions relate to the same clinical scenario</li>
                              <li>Ideal for testing multiple aspects of a complex case</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                      
                      <Separator />
                      
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <h3 className="text-sm font-medium flex items-center">
                            <Layers className="h-4 w-4 mr-2" />
                            Sub-Questions ({comprehensiveQuestion.subQuestions.length})
                          </h3>
                          <Button size="sm" onClick={() => addSubQuestion()}>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Sub-Question
                          </Button>
                        </div>
                        
                        {validationErrors.subQuestions && typeof validationErrors.subQuestions === 'string' && (
                          <p className="text-xs text-red-500">{validationErrors.subQuestions}</p>
                        )}
  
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
                                  className={cn(
                                    "border rounded-md mb-2",
                                    validationErrors.subQuestions?.[sqIndex] ? "border-red-300 bg-red-50" : "border-border"
                                  )}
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
                                          removeSubQuestion(null, sqIndex);
                                        }}
                                        className="h-8 w-8 p-0"
                                      >
                                        <Trash2 className="h-4 w-4 text-red-500" />
                                      </Button>
                                    </div>
                                  </AccordionTrigger>
                                  <AccordionContent className="px-4 py-2">
                                    <div className="space-y-4">
                                      <FormField 
                                        label="Sub-Question Text" 
                                        required
                                        className={cn(
                                          validationErrors.subQuestions?.[sqIndex]?.text && "text-red-500"
                                        )}
                                      >
                                        <Input
                                          placeholder="e.g., What is the most likely diagnosis?"
                                          value={subQuestion.text}
                                          onChange={(e) => updateSubQuestion(null, sqIndex, 'text', e.target.value)}
                                          className={cn(
                                            validationErrors.subQuestions?.[sqIndex]?.text && "border-red-500 focus-visible:ring-red-500"
                                          )}
                                        />
                                        {validationErrors.subQuestions?.[sqIndex]?.text && (
                                          <p className="text-xs text-red-500 mt-1">{validationErrors.subQuestions[sqIndex].text}</p>
                                        )}
                                      </FormField>
  
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {subQuestion.options.map((option, oIndex) => (
                                          <FormField 
                                            key={oIndex} 
                                            label={`Option ${oIndex + 1}`} 
                                            required
                                            className={cn(
                                              validationErrors.subQuestions?.[sqIndex]?.options && "text-red-500"
                                            )}
                                          >
                                            <div className="flex gap-2">
                                              <Input
                                                placeholder={`Option ${oIndex + 1}`}
                                                value={option}
                                                onChange={(e) => updateSubQuestion(null, sqIndex, `option${oIndex}`, e.target.value)}
                                                className={cn(
                                                  validationErrors.subQuestions?.[sqIndex]?.options && "border-red-500 focus-visible:ring-red-500"
                                                )}
                                              />
                                              <TooltipProvider>
                                                <Tooltip>
                                                  <TooltipTrigger asChild>
                                                    <Button 
                                                      type="button" 
                                                      variant="outline" 
                                                      size="icon"
                                                      className={cn(
                                                        "h-10 w-10",
                                                        subQuestion.correctAnswer === option && option 
                                                          ? "bg-green-50 border-green-200 text-green-600" 
                                                          : "text-muted-foreground"
                                                      )}
                                                      onClick={() => {
                                                        if (option) {
                                                          updateSubQuestion(null, sqIndex, 'correctAnswer', option);
                                                        }
                                                      }}
                                                    >
                                                      {subQuestion.correctAnswer === option && option 
                                                        ? <CheckCircle2 className="h-4 w-4" /> 
                                                        : <Circle className="h-4 w-4" />
                                                      }
                                                    </Button>
                                                  </TooltipTrigger>
                                                  <TooltipContent>
                                                    <p>Mark as correct answer</p>
                                                  </TooltipContent>
                                                </Tooltip>
                                              </TooltipProvider>
                                            </div>
                                          </FormField>
                                        ))}
                                      </div>
                                      
                                      {validationErrors.subQuestions?.[sqIndex]?.options && (
                                        <p className="text-xs text-red-500 -mt-2">{validationErrors.subQuestions[sqIndex].options}</p>
                                      )}
  
                                      <FormField 
                                        label="Correct Answer" 
                                        required
                                        className={cn(
                                          validationErrors.subQuestions?.[sqIndex]?.correctAnswer && "text-red-500"
                                        )}
                                      >
                                        <div className="relative">
                                          <Input
                                            placeholder="Must match one of the options"
                                            value={subQuestion.correctAnswer}
                                            onChange={(e) => updateSubQuestion(null, sqIndex, 'correctAnswer', e.target.value)}
                                            className={cn(
                                              validationErrors.subQuestions?.[sqIndex]?.correctAnswer && "border-red-500 focus-visible:ring-red-500",
                                              subQuestion.options.includes(subQuestion.correctAnswer) && subQuestion.correctAnswer 
                                                ? "border-green-500 focus-visible:ring-green-500 pr-10" 
                                                : "pr-10"
                                            )}
                                          />
                                          {subQuestion.options.includes(subQuestion.correctAnswer) && subQuestion.correctAnswer ? (
                                            <CheckCircle2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-green-500" />
                                          ) : (
                                            <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                          )}
                                        </div>
                                        {validationErrors.subQuestions?.[sqIndex]?.correctAnswer && (
                                          <p className="text-xs text-red-500 mt-1">{validationErrors.subQuestions[sqIndex].correctAnswer}</p>
                                        )}
                                      </FormField>
  
                                      <FormField 
                                        label="Explanation" 
                                        required
                                        className={cn(
                                          validationErrors.subQuestions?.[sqIndex]?.explanation && "text-red-500"
                                        )}
                                      >
                                        <Textarea
                                          placeholder="Explain why this answer is correct"
                                          value={subQuestion.explanation}
                                          onChange={(e) => updateSubQuestion(null, sqIndex, 'explanation', e.target.value)}
                                          className={cn(
                                            validationErrors.subQuestions?.[sqIndex]?.explanation && "border-red-500 focus-visible:ring-red-500"
                                          )}
                                        />
                                        {validationErrors.subQuestions?.[sqIndex]?.explanation && (
                                          <p className="text-xs text-red-500 mt-1">{validationErrors.subQuestions[sqIndex].explanation}</p>
                                        )}
                                      </FormField>
                                    </div>
                                  </AccordionContent>
                                </AccordionItem>
                              ))}
                            </Accordion>
                          )}
                        </div>
                      </div>
  
                      {comprehensiveQuestion.subQuestions.length > 0 && (
                        <div className="flex justify-end pt-4">
                          <Button
                            onClick={handleCreateComprehensiveQuestion}
                            disabled={isLoading}
                            className="gap-2"
                          >
                            {isLoading ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Creating...
                              </>
                            ) : (
                              <>
                                <Save className="h-4 w-4" />
                                Save Comprehensive Question
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter className="flex justify-between border-t pt-6">
              <Button variant="outline" onClick={() => window.history.back()}>
                Back
              </Button>
              <p className="text-xs text-muted-foreground">
                Questions will be available in the question bank after creation
              </p>
            </CardFooter>
          </Card>
        </div>
      </MainLayout>
    );
  };
  
  // Missing Circle component
  const Circle = ({ className }) => (
    <div className={cn("rounded-full border-2", className)} />
  );
  
  export default CreateQuestionScreen;