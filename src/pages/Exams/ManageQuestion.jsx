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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info } from 'lucide-react';
import examService from '@/lib/examService';

const ITEMS_PER_PAGE = 5;

const ManageQuestions = () => {
  const { toast } = useToast();
  const [questions, setQuestions] = useState([]);
  const [newQuestion, setNewQuestion] = useState({
    text: '',
    options: ['', '', '', ''],
    correctAnswer: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchQuestions = async () => {
    setIsLoading(true);
    try {
      console.log('Fetching questions via GET /questions');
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
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    console.log('useEffect for fetchQuestions triggered');
    fetchQuestions();
  }, []);

  const handleCreateQuestion = async () => {
    if (!newQuestion.text || newQuestion.options.some((opt) => !opt) || !newQuestion.correctAnswer) {
      toast({
        title: 'Error',
        description: 'Please fill all fields',
        variant: 'destructive',
      });
      return;
    }
    try {
      console.log('Creating question:', newQuestion);
      const response = await examService.createQuestion(newQuestion);
      console.log('Created question:', response);
      await fetchQuestions();
      setNewQuestion({ text: '', options: ['', '', '', ''], correctAnswer: '' });
      toast({
        title: 'Success',
        description: 'Question created successfully',
      });
    } catch (error) {
      console.error('Failed to create question:', error.message, error.response?.data);
      toast({
        title: 'Error',
        description: `Failed to create question: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    }
  };

  const handleDeleteQuestion = async (id) => {
    try {
      console.log('Deleting question with id:', id);
      await examService.deleteQuestion(id);
      await fetchQuestions();
      toast({
        title: 'Success',
        description: 'Question deleted successfully',
      });
    } catch (error) {
      console.error('Failed to delete question:', error.message, error.response?.data);
      toast({
        title: 'Error',
        description: `Failed to delete question: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    }
  };

  // Pagination
  const totalPages = Math.ceil(questions.length / ITEMS_PER_PAGE);
  const paginatedQuestions = questions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Questions</CardTitle>
      </CardHeader>
      <CardContent>
        <Alert className="mb-6">
          <Info className="h-4 w-4" />
          <AlertTitle>How to Manage Questions</AlertTitle>
          <AlertDescription>
            Create questions by filling out the form below. Each question requires a text, four options, and a correct answer. Use the table to view and delete questions. Navigate pages using the pagination controls.
          </AlertDescription>
        </Alert>

        <div className="mb-6">
          <h3 className="text-lg font-medium mb-2">Add New Question</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Input
                  placeholder="Question text"
                  value={newQuestion.text}
                  onChange={(e) => setNewQuestion({ ...newQuestion, text: e.target.value })}
                  className="mb-2"
                />
              </TooltipTrigger>
              <TooltipContent>Enter the question text (e.g., "What is 2 + 2?")</TooltipContent>
            </Tooltip>
            {newQuestion.options.map((option, index) => (
              <Tooltip key={index}>
                <TooltipTrigger asChild>
                  <Input
                    placeholder={`Option ${index + 1}`}
                    value={option}
                    onChange={(e) => {
                      const newOptions = [...newQuestion.options];
                      newOptions[index] = e.target.value;
                      setNewQuestion({ ...newQuestion, options: newOptions });
                    }}
                    className="mb-2"
                  />
                </TooltipTrigger>
                <TooltipContent>Enter option {index + 1} (e.g., "4" for correct)</TooltipContent>
              </Tooltip>
            ))}
            <Tooltip>
              <TooltipTrigger asChild>
                <Input
                  placeholder="Correct Answer"
                  value={newQuestion.correctAnswer}
                  onChange={(e) => setNewQuestion({ ...newQuestion, correctAnswer: e.target.value })}
                  className="mb-2"
                />
              </TooltipTrigger>
              <TooltipContent>Enter the correct answer (must match one option, e.g., "4")</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <Button onClick={handleCreateQuestion}>Add Question</Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Question</TableHead>
              <TableHead>Options</TableHead>
              <TableHead>Correct Answer</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4}>Loading...</TableCell>
              </TableRow>
            ) : paginatedQuestions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4}>No questions found</TableCell>
              </TableRow>
            ) : (
              paginatedQuestions.map((question) => (
                <TableRow key={question._id}>
                  <TableCell>{question.text}</TableCell>
                  <TableCell>{question.options.join(', ')}</TableCell>
                  <TableCell>{question.correctAnswer}</TableCell>
                  <TableCell>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteQuestion(question._id)}
                          >
                            Delete
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Remove this question permanently</TooltipContent>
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
      </CardContent>
    </Card>
  );
};

export default ManageQuestions;