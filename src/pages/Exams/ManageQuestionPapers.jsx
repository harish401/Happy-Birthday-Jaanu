
import React, { useState, useEffect } from 'react';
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
  DialogDescription,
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
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Info,
  FileText,
  Plus,
  Download,
  Trash2,
  Clock,
  BookOpen,
  Users,
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  FileQuestion,
  Loader2,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Edit,
  Eye,
  Calendar,
  ArrowUpDown,
  RefreshCw,
  Clipboard,
  ClipboardCheck,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import examService from '@/lib/examService';
import EnhancedQuestionDialog from '@/components/questionsdialog/QuestionDialog';
import MainLayout from '@/components/layout/MainLayout';
import { cn } from '@/lib/utils';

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
  const [questionTopicFilter, setQuestionTopicFilter] = useState('all');
  const [topics, setTopics] = useState([]);
  const [activeTab, setActiveTab] = useState('create');
  const [isViewPaperOpen, setIsViewPaperOpen] = useState(false);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'title', direction: 'asc' });
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editPaper, setEditPaper] = useState(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const fetchQuestionPapers = async () => {
    if (!newPaper.departmentId && departmentFilter === 'all') return;
    setIsLoading(true);
    try {
      const deptId = departmentFilter !== 'all' ? departmentFilter : newPaper.departmentId;
      console.log('Fetching question papers for department:', deptId);
      const response = await examService.getQuestionPapersByDepartment(deptId);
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

  const refreshQuestionPapers = async () => {
    setIsRefreshing(true);
    try {
      await fetchQuestionPapers();
      toast({
        title: 'Refreshed',
        description: 'Question papers list has been updated',
      });
    } catch (error) {
      console.error('Failed to refresh:', error);
    } finally {
      setIsRefreshing(false);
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
      setTopics(['all', ...response]);
    } catch (error) {
      console.error('Failed to fetch topics:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch topics',
        variant: 'destructive',
      });
    }
  };

  const fetchPaperDetails = async (paperId) => {
    try {
      const response = await examService.getQuestionPaperById(paperId);
      setSelectedPaper(response);
      return response;
    } catch (error) {
      console.error('Failed to fetch paper details:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch question paper details',
        variant: 'destructive',
      });
      return null;
    }
  };

  useEffect(() => {
    console.log('useEffect for initial fetches triggered');
    fetchDepartments();
    fetchBatches();
    fetchTopics();
  }, []);

  useEffect(() => {
    if (newPaper.departmentId || departmentFilter !== 'all') {
      console.log('useEffect for fetchQuestionPapers triggered');
      fetchQuestionPapers();
    }
  }, [newPaper.departmentId, departmentFilter]);

  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Filter and sort question papers
  const filteredAndSortedPapers = React.useMemo(() => {
    let filtered = [...questionPapers];
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(paper => 
        paper.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (paper.description && paper.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (paper.department?.name && paper.department.name.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    // Apply department filter
    if (departmentFilter !== 'all') {
      filtered = filtered.filter(paper => paper.department?._id === departmentFilter);
    }
    
    // Apply sorting
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        // Handle nested properties
        const aValue = sortConfig.key.includes('.') 
          ? sortConfig.key.split('.').reduce((obj, key) => obj?.[key], a) 
          : a[sortConfig.key];
        const bValue = sortConfig.key.includes('.')
          ? sortConfig.key.split('.').reduce((obj, key) => obj?.[key], b)
          : b[sortConfig.key];
        
        // Handle numeric values
        if (sortConfig.key === 'duration' || sortConfig.key === 'questions.length') {
          const aNum = sortConfig.key === 'questions.length' ? (a.questions?.length || 0) : (aValue || 0);
          const bNum = sortConfig.key === 'questions.length' ? (b.questions?.length || 0) : (bValue || 0);
          return sortConfig.direction === 'asc' ? aNum - bNum : bNum - aNum;
        }
        
        // Handle string values
        const aString = String(aValue || '').toLowerCase();
        const bString = String(bValue || '').toLowerCase();
        
        return sortConfig.direction === 'asc' 
          ? aString.localeCompare(bString)
          : bString.localeCompare(aString);
      });
    }
    
    return filtered;
  }, [questionPapers, searchTerm, departmentFilter, sortConfig]);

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
      setActiveTab('manage');
    } catch (error) {
      console.error('Failed to create question paper:', error.message, error.response?.data);
      toast({
        title: 'Error',
        description: `Failed to create question paper: ${error.response?.data?.message || error.message}`,
        variant: 'destructive',
      });
    }
  };

  const handleUpdatePaper = async () => {
    if (!editPaper.title || !editPaper.departmentId || !editPaper.duration) {
      toast({
        title: 'Error',
        description: 'Please fill all required fields (Title, Department, Duration)',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      const payload = {
        title: editPaper.title,
        description: editPaper.description,
        duration: editPaper.duration,
        department: editPaper.departmentId,
      };
      
      await examService.updateQuestionPaper(editPaper._id, payload);
      await fetchQuestionPapers();
      setIsEditDialogOpen(false);
      toast({
        title: 'Success',
        description: `Question paper "${editPaper.title}" updated successfully`,
      });
    } catch (error) {
      console.error('Failed to update question paper:', error);
      toast({
        title: 'Error',
        description: `Failed to update question paper: ${error.response?.data?.message || error.message}`,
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
      
      // Refresh the selected paper if it's currently being viewed
      if (selectedPaper && selectedPaper._id === selectedPaperId) {
        const updatedPaper = await fetchPaperDetails(selectedPaperId);
        setSelectedPaper(updatedPaper);
      }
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
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
      window.open(`${API_URL}/question-papers/${paperId}/download`, '_blank');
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
    setQuestionTopicFilter('all');
    setSelectedQuestions([]);
    setQuestionPage(1);
    await fetchQuestions('all');
    setIsModalOpen(true);
  };

  const openViewPaperDialog = async (paperId) => {
    const paper = await fetchPaperDetails(paperId);
    if (paper) {
      setSelectedPaper(paper);
      setIsViewPaperOpen(true);
    }
  };

  const openEditPaperDialog = async (paper) => {
    setEditPaper({
      _id: paper._id,
      title: paper.title,
      description: paper.description || '',
      departmentId: paper.department?._id || '',
      duration: paper.duration || 60,
    });
    setIsEditDialogOpen(true);
  };

  const handleRemoveQuestion = async (paperId, questionId) => {
    try {
      await examService.removeQuestionFromPaper(paperId, questionId);
      
      // Refresh the paper details
      if (selectedPaper && selectedPaper._id === paperId) {
        const updatedPaper = await fetchPaperDetails(paperId);
        setSelectedPaper(updatedPaper);
      }
      
      await fetchQuestionPapers();
      
      toast({
        title: 'Success',
        description: 'Question removed from paper successfully',
      });
    } catch (error) {
      console.error('Failed to remove question:', error);
      toast({
        title: 'Error',
        description: 'Failed to remove question from paper',
        variant: 'destructive',
      });
    }
  };

  // Pagination for question papers
  const totalPages = Math.ceil(filteredAndSortedPapers.length / ITEMS_PER_PAGE);
  const paginatedPapers = filteredAndSortedPapers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Calculate completion percentage for form
  const formCompletion = () => {
    const requiredFields = ['title', 'departmentId', 'batchId', 'duration'];
    const filledFields = requiredFields.filter(field => newPaper[field]);
    return (filledFields.length / requiredFields.length) * 100;
  };

  // Get department name by ID
  const getDepartmentName = (id) => {
    const dept = departments.find(d => d._id === id);
    return dept ? dept.name : 'Unknown Department';
  };

  // Get batch name by ID
  const getBatchName = (id) => {
    const batch = batches.find(b => b._id === id);
    return batch ? `${batch.year}` : 'Unknown Batch';
  };

  return (
    <MainLayout requiredRole="admin">
      <div className="container mx-auto p-4 max-w-7xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <FileText className="h-8 w-8 text-primary" />
              Question Papers
            </h1>
            <p className="text-muted-foreground mt-1">
              Create and manage question papers for exams and assessments
            </p>
          </div>
          
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={refreshQuestionPapers}
              disabled={isRefreshing}
              className="gap-2"
            >
              <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
              Refresh
            </Button>
            
            <Button 
              onClick={() => setActiveTab('create')}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              New Question Paper
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="create" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              <span>Create New</span>
            </TabsTrigger>
            <TabsTrigger value="manage" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span>Manage Papers</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="create">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Plus className="h-5 w-5 text-primary" />
                  Create New Question Paper
                </CardTitle>
                <CardDescription>
                  Fill in the details to create a new question paper for exams
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
       

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                  
                    <span className="text-sm text-muted-foreground">{Math.round(formCompletion())}%</span>
                  </div>
                  <Progress value={formCompletion()} className="h-2" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1">
                        <label className="text-sm font-medium">Title <span className="text-red-500">*</span></label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">Enter a descriptive title for the question paper (e.g., "Anatomy Midterm Exam 2023")</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Input
                        placeholder="e.g., Anatomy Midterm Exam 2023"
                        value={newPaper.title}
                        onChange={(e) => setNewPaper({ ...newPaper, title: e.target.value })}
                        className="border-input focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-1">
                        <label className="text-sm font-medium">Description</label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">Provide additional details about this question paper (optional)</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Textarea
                        placeholder="Additional details about this question paper (optional)"
                        value={newPaper.description}
                        onChange={(e) => setNewPaper({ ...newPaper, description: e.target.value })}
                        className="min-h-[100px] border-input focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1">
                        <label className="text-sm font-medium">Department <span className="text-red-500">*</span></label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">Select the department this question paper belongs to</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Select
                        value={newPaper.departmentId}
                        onValueChange={(value) => setNewPaper({ ...newPaper, departmentId: value })}
                      >
                        <SelectTrigger className="border-input focus:ring-1 focus:ring-primary">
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
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-1">
                        <label className="text-sm font-medium">Batch <span className="text-red-500">*</span></label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">Select the batch this question paper is intended for</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Select
                        value={newPaper.batchId}
                        onValueChange={(value) => setNewPaper({ ...newPaper, batchId: value })}
                      >
                        <SelectTrigger className="border-input focus:ring-1 focus:ring-primary">
                          <SelectValue placeholder="Select Batch" />
                        </SelectTrigger>
                        <SelectContent>
                          {batches.map((batch) => (
                            <SelectItem key={batch._id} value={batch._id}>
                              {batch.year} - {batch?.department?.name || 'Unknown Department'}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-1">
                        <label className="text-sm font-medium">Duration (minutes) <span className="text-red-500">*</span></label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">Set the time limit for this exam in minutes</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="number"
                          placeholder="60"
                          value={newPaper.duration}
                          onChange={(e) => setNewPaper({ ...newPaper, duration: parseInt(e.target.value) || 60 })}
                          className="pl-10 border-input focus:ring-1 focus:ring-primary"
                          min="1"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between border-t pt-6">
                <Button variant="outline" onClick={() => setActiveTab('manage')}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreatePaper}
                  disabled={!newPaper.title || !newPaper.departmentId || !newPaper.batchId || !newPaper.duration}
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Create Question Paper
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          <TabsContent value="manage">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                  <div>
                    <CardTitle className="text-xl flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      Manage Question Papers
                    </CardTitle>
                    <CardDescription>
                      View, edit, and manage your question papers
                    </CardDescription>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search papers..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-full sm:w-[200px] md:w-[250px]"
                      />
                    </div>
                    
                    <Select
                      value={departmentFilter}
                      onValueChange={setDepartmentFilter}
                    >
                      <SelectTrigger className="w-full sm:w-[200px]">
                        <SelectValue placeholder="Filter by department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Departments</SelectItem>
                        {departments.map((dept) => (
                          <SelectItem key={dept._id} value={dept._id}>
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex justify-center items-center py-12">
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      <p className="text-muted-foreground">Loading question papers...</p>
                    </div>
                  </div>
                ) : filteredAndSortedPapers.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <FileQuestion className="h-16 w-16 text-muted-foreground/30 mb-4" />
                    <h3 className="text-lg font-medium mb-2">No Question Papers Found</h3>
                    <p className="text-muted-foreground max-w-md mb-6">
                      {searchTerm || departmentFilter !== 'all' 
                        ? 'No question papers match your current filters. Try adjusting your search criteria.'
                        : 'You haven\'t created any question papers yet. Create your first question paper to get started.'}
                    </p>
                    <Button onClick={() => setActiveTab('create')} className="gap-2">
                      <Plus className="h-4 w-4" />
                      Create New Question Paper
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-[50px]">#</TableHead>
                            <TableHead className="cursor-pointer" onClick={() => handleSort('title')}>
                              <div className="flex items-center gap-1">
                                Title
                                {sortConfig.key === 'title' && (
                                  <ArrowUpDown className={`h-4 w-4 ${sortConfig.direction === 'desc' ? 'rotate-180' : ''}`} />
                                )}
                              </div>
                            </TableHead>
                            <TableHead className="cursor-pointer" onClick={() => handleSort('department.name')}>
                              <div className="flex items-center gap-1">
                                Department
                                {sortConfig.key === 'department.name' && (
                                  <ArrowUpDown className={`h-4 w-4 ${sortConfig.direction === 'desc' ? 'rotate-180' : ''}`} />
                                )}
                              </div>
                            </TableHead>
                            <TableHead className="cursor-pointer" onClick={() => handleSort('duration')}>
                              <div className="flex items-center gap-1">
                                Duration
                                {sortConfig.key === 'duration' && (
                                  <ArrowUpDown className={`h-4 w-4 ${sortConfig.direction === 'desc' ? 'rotate-180' : ''}`} />
                                )}
                              </div>
                            </TableHead>
                            <TableHead className="cursor-pointer" onClick={() => handleSort('questions.length')}>
                              <div className="flex items-center gap-1">
                                Questions
                                {sortConfig.key === 'questions.length' && (
                                  <ArrowUpDown className={`h-4 w-4 ${sortConfig.direction === 'desc' ? 'rotate-180' : ''}`} />
                                )}
                              </div>
                            </TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paginatedPapers.map((paper, index) => (
                            <TableRow key={paper._id} className="group">
                              <TableCell className="font-medium">
                                {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                              </TableCell>
                              <TableCell>
                                <div className="flex flex-col">
                                  <span className="font-medium hover:text-primary cursor-pointer" onClick={() => openViewPaperDialog(paper._id)}>
                                    {paper.title}
                                  </span>
                                  {paper.description && (
                                    <span className="text-xs text-muted-foreground line-clamp-1">
                                      {paper.description}
                                    </span>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                  <BookOpen className="h-3 w-3 mr-1" />
                                  {paper.department?.name || 'N/A'}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1">
                                  <Clock className="h-4 w-4 text-muted-foreground" />
                                  <span>{paper.duration} min</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant={paper.questions?.length > 0 ? "success" : "secondary"} className={
                                  paper.questions?.length > 0 
                                    ? "bg-green-100 text-green-800 border-green-200" 
                                    : "bg-gray-100 text-gray-800 border-gray-200"
                                }>
                                  {paper.questions?.length || 0} questions
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          onClick={() => openViewPaperDialog(paper._id)}
                                          className="h-8 w-8 text-blue-600"
                                        >
                                          <Eye className="h-4 w-4" />
                                        </Button>
                                      </TooltipTrigger>
                                      <TooltipContent>View details</TooltipContent>
                                    </Tooltip>
                                    
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          onClick={() => openAddQuestionsModal(paper._id)}
                                          className="h-8 w-8 text-green-600"
                                        >
                                          <Plus className="h-4 w-4" />
                                        </Button>
                                      </TooltipTrigger>
                                      <TooltipContent>Add questions</TooltipContent>
                                    </Tooltip>
                                    
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          onClick={() => openEditPaperDialog(paper)}
                                          className="h-8 w-8 text-amber-600"
                                        >
                                          <Edit className="h-4 w-4" />
                                        </Button>
                                      </TooltipTrigger>
                                      <TooltipContent>Edit paper</TooltipContent>
                                    </Tooltip>
                                    
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          onClick={() => handleDownloadPaper(paper._id)}
                                          className="h-8 w-8 text-purple-600"
                                        >
                                          <Download className="h-4 w-4" />
                                        </Button>
                                      </TooltipTrigger>
                                      <TooltipContent>Download PDF</TooltipContent>
                                    </Tooltip>
                                    
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          onClick={() => handleDeletePaper(paper._id)}
                                          className="h-8 w-8 text-red-600"
                                        >
                                          <Trash2 className="h-4 w-4" />
                                        </Button>
                                      </TooltipTrigger>
                                      <TooltipContent>Delete paper</TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </div>
                                
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                      <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuItem onClick={() => openViewPaperDialog(paper._id)}>
                                      <Eye className="h-4 w-4 mr-2" />
                                      View Details
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => openAddQuestionsModal(paper._id)}>
                                      <Plus className="h-4 w-4 mr-2" />
                                      Add Questions
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => openEditPaperDialog(paper)}>
                                      <Edit className="h-4 w-4 mr-2" />
                                      Edit Paper
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleDownloadPaper(paper._id)}>
                                      <Download className="h-4 w-4 mr-2" />
                                      Download PDF
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem 
                                      onClick={() => handleDeletePaper(paper._id)}
                                      className="text-red-600"
                                    >
                                      <Trash2 className="h-4 w-4 mr-2" />
                                      Delete Paper
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    {totalPages > 1 && (
                      <div className="flex justify-between items-center mt-4">
                        <div className="text-sm text-muted-foreground">
                          Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedPapers.length)} of {filteredAndSortedPapers.length} papers
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(currentPage - 1)}
                            disabled={currentPage === 1}
                          >
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            Previous
                          </Button>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                              const pageNumber = i + 1;
                              return (
                                <Button
                                  key={pageNumber}
                                  variant={currentPage === pageNumber ? "default" : "outline"}
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => setCurrentPage(pageNumber)}
                                >
                                  {pageNumber}
                                </Button>
                              );
                            })}
                            {totalPages > 5 && (
                              <>
                                {currentPage > 3 && <span className="mx-1">...</span>}
                                {currentPage > 3 && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 w-8 p-0"
                                    onClick={() => setCurrentPage(totalPages)}
                                  >
                                    {totalPages}
                                  </Button>
                                )}
                              </>
                            )}
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(currentPage + 1)}
                            disabled={currentPage === totalPages}
                          >
                            Next
                            <ChevronRight className="h-4 w-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* View Question Paper Dialog */}
        <Dialog open={isViewPaperOpen} onOpenChange={setIsViewPaperOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <DialogTitle className="text-xl flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Question Paper Details
              </DialogTitle>
            </DialogHeader>
            
            {selectedPaper ? (
              <div className="flex-1 overflow-hidden flex flex-col">
                <div className="bg-muted/30 p-4 rounded-lg mb-4">
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                    <div>
                      <h2 className="text-xl font-bold">{selectedPaper.title}</h2>
                      {selectedPaper.description && (
                
                        <p className="text-muted-foreground mt-1">{selectedPaper.description}</p>
                      )}
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 flex items-center gap-1">
                        <BookOpen className="h-3 w-3" />
                        {selectedPaper.department?.name || 'Unknown Department'}
                      </Badge>
                      
                      <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {selectedPaper.assignedBatches?.map(b => b.year || b.name).join(', ') || 'No Batch'}
                      </Badge>
                      
                      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {selectedPaper.duration} minutes
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium flex items-center gap-2">
                    <FileQuestion className="h-5 w-5 text-primary" />
                    Questions ({selectedPaper.questions?.length || 0})
                  </h3>
                  
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => openAddQuestionsModal(selectedPaper._id)}
                      className="gap-1"
                    >
                      <Plus className="h-4 w-4" />
                      Add Questions
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleDownloadPaper(selectedPaper._id)}
                      className="gap-1"
                    >
                      <Download className="h-4 w-4" />
                      Download PDF
                    </Button>
                  </div>
                </div>
                
                <ScrollArea className="flex-1 border rounded-md">
                  {selectedPaper.questions?.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <FileQuestion className="h-12 w-12 text-muted-foreground/30 mb-4" />
                      <h3 className="text-lg font-medium mb-2">No Questions Added Yet</h3>
                      <p className="text-muted-foreground max-w-md mb-6">
                        This question paper doesn't have any questions yet. Add questions to complete the paper.
                      </p>
                      <Button onClick={() => openAddQuestionsModal(selectedPaper._id)} className="gap-2">
                        <Plus className="h-4 w-4" />
                        Add Questions
                      </Button>
                    </div>
                  ) : (
                    <div className="p-4 space-y-4">
                      {selectedPaper.questions.map((question, index) => (
                        <div 
                          key={question._id} 
                          className="border rounded-lg p-4 bg-card hover:shadow-sm transition-shadow"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex items-start gap-2">
                              <div className="bg-primary/10 text-primary rounded-full h-6 w-6 flex items-center justify-center text-sm font-medium">
                                {index + 1}
                              </div>
                              <div>
                                <p className="font-medium">{question.text}</p>
                                {question.topic && (
                                  <Badge variant="outline" className="mt-2 text-xs">
                                    {question.topic}
                                  </Badge>
                                )}
                              </div>
                            </div>
                            
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveQuestion(selectedPaper._id, question._id)}
                              className="h-7 w-7 text-red-500 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          
                          {question.options && question.options.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3">
                              {question.options.map((option, optionIndex) => {
                                const isCorrect = option === question.correctAnswer;
                                return (
                                  <div
                                    key={optionIndex}
                                    className={cn(
                                      "p-2 rounded-md text-sm border",
                                      isCorrect 
                                        ? "bg-green-50 border-green-200 text-green-800" 
                                        : "bg-muted/30 border-muted"
                                    )}
                                  >
                                    <span className="font-medium mr-1">
                                      {String.fromCharCode(65 + optionIndex)}.
                                    </span>
                                    {option}
                                    {isCorrect && (
                                      <CheckCircle className="h-3.5 w-3.5 inline-block ml-1 text-green-600" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                          
                          {question.explanation && (
                            <div className="mt-3 bg-blue-50 border border-blue-200 rounded-md p-3 text-sm text-blue-800">
                              <p className="font-medium mb-1">Explanation:</p>
                              <p>{question.explanation}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </div>
            ) : (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}
            
            <DialogFooter className="border-t pt-4 mt-4">
              <Button variant="outline" onClick={() => setIsViewPaperOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Question Paper Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl flex items-center gap-2">
                <Edit className="h-5 w-5 text-primary" />
                Edit Question Paper
              </DialogTitle>
              <DialogDescription>
                Update the details of your question paper
              </DialogDescription>
            </DialogHeader>
            
            {editPaper && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Title <span className="text-red-500">*</span></label>
                  <Input
                    placeholder="Question Paper Title"
                    value={editPaper.title}
                    onChange={(e) => setEditPaper({ ...editPaper, title: e.target.value })}
                    className="border-input focus:ring-1 focus:ring-primary"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    placeholder="Description (optional)"
                    value={editPaper.description}
                    onChange={(e) => setEditPaper({ ...editPaper, description: e.target.value })}
                    className="min-h-[100px] border-input focus:ring-1 focus:ring-primary"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Department <span className="text-red-500">*</span></label>
                  <Select
                    value={editPaper.departmentId}
                    onValueChange={(value) => setEditPaper({ ...editPaper, departmentId: value })}
                  >
                    <SelectTrigger className="border-input focus:ring-1 focus:ring-primary">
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
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Duration (minutes) <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="number"
                      placeholder="60"
                      value={editPaper.duration}
                      onChange={(e) => setEditPaper({ ...editPaper, duration: parseInt(e.target.value) || 60 })}
                      className="pl-10 border-input focus:ring-1 focus:ring-primary"
                      min="1"
                    />
                  </div>
                </div>
              </div>
            )}
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleUpdatePaper}
                disabled={!editPaper?.title || !editPaper?.departmentId || !editPaper?.duration}
                className="gap-2"
              >
                <CheckCircle className="h-4 w-4" />
                Update Paper
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Confirm Create Dialog */}
        <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-xl flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-primary" />
                Confirm Question Paper Creation
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="mb-4">Please review the details before creating the question paper:</p>
              <div className="space-y-3 bg-muted/30 p-4 rounded-lg">
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-sm font-medium">Title:</div>
                  <div className="col-span-2">{newPaper.title}</div>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-sm font-medium">Description:</div>
                  <div className="col-span-2">{newPaper.description || 'N/A'}</div>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-sm font-medium">Department:</div>
                  <div className="col-span-2">{getDepartmentName(newPaper.departmentId)}</div>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-sm font-medium">Batch:</div>
                  <div className="col-span-2">{getBatchName(newPaper.batchId)}</div>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-sm font-medium">Duration:</div>
                  <div className="col-span-2">{newPaper.duration} minutes</div>
                </div>
              </div>
              
              <Alert className="mt-4 bg-blue-50 border-blue-200">
                <Info className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-700">
                  After creation, you'll be able to add questions to this paper.
                </AlertDescription>
              </Alert>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsConfirmOpen(false)}>
                Cancel
              </Button>
              <Button onClick={confirmCreatePaper} className="gap-2">
                <ClipboardCheck className="h-4 w-4" />
                Create Question Paper
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Enhanced Question Dialog */}
        <EnhancedQuestionDialog
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onAddQuestions={handleAddQuestions}
          questions={questions}
          topics={topics}
          selectedQuestions={selectedQuestions}
          setSelectedQuestions={setSelectedQuestions}
        />
      </div>
    </MainLayout>
  );
};

export default ManageQuestionPapers;
