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

  const fetchQuestions = async () => {
    try {
      console.log('Fetching all questions');
      const response = await examService.getAllQuestions();
      console.log('Questions response:', response);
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

  useEffect(() => {
    console.log('useEffect for initial fetches triggered');
    fetchDepartments();
    fetchBatches();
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
      // Transform payload to match backend expectations
      const payload = {
        title: newPaper.title,
        description: newPaper.description,
        duration: newPaper.duration,
        department: newPaper.departmentId, // Map departmentId to department
        assignedBatches: [newPaper.batchId], // Map batchId to assignedBatches array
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
// Add this function to the ManageQuestionPapers component
const handleDownloadPaper = async (paperId) => {
    try {
      // Direct browser to download the PDF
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
    await fetchQuestions();
    setIsModalOpen(true);
  };

  // Pagination for question papers
  const totalPages = Math.ceil(questionPapers.length / ITEMS_PER_PAGE);
  const paginatedPapers = questionPapers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Pagination for questions in modal
  const totalQuestionPages = Math.ceil(questions.length / ITEMS_PER_PAGE);
  const paginatedQuestions = questions.slice(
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
                          {batch.year || batch.name}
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

        {/* Modal for Adding Questions */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Questions to Question Paper</DialogTitle>
            </DialogHeader>
            <Alert className="mb-4">
              <Info className="h-4 w-4" />
              <AlertTitle>Select Questions</AlertTitle>
              <AlertDescription>
                Check the boxes to select questions, then click "Add Selected Questions" to add them to the paper.
              </AlertDescription>
            </Alert>
            <div className="max-h-[400px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Select</TableHead>
                    <TableHead>Question Text</TableHead>
                    <TableHead>Options</TableHead>
                    <TableHead>Correct Answer</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedQuestions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4}>No questions available</TableCell>
                    </TableRow>
                  ) : (
                    paginatedQuestions.map((question) => (
                      <TableRow key={question._id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedQuestions.includes(question._id)}
                            onCheckedChange={(checked) => {
                              setSelectedQuestions(
                                checked
                                  ? [...selectedQuestions, question._id]
                                  : selectedQuestions.filter((id) => id !== question._id)
                              );
                            }}
                          />
                        </TableCell>
                        <TableCell>{question.text}</TableCell>
                        <TableCell>{question.options.join(', ')}</TableCell>
                        <TableCell>{question.correctAnswer}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            {totalQuestionPages > 1 && (
              <div className="flex justify-between mt-4">
                <Button
                  disabled={questionPage === 1}
                  onClick={() => setQuestionPage(questionPage - 1)}
                >
                  Previous
                </Button>
                <span>
                  Page {questionPage} of {totalQuestionPages}
                </span>
                <Button
                  disabled={questionPage === totalQuestionPages}
                  onClick={() => setQuestionPage(questionPage + 1)}
                >
                  Next
                </Button>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddQuestions}>Add Selected Questions</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Confirmation Dialog for Creation */}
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
      </CardContent>
    </Card>
  );
};

export default ManageQuestionPapers;