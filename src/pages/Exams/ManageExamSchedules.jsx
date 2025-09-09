// import React, { useState, useEffect } from 'react';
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
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { Checkbox } from '@/components/ui/checkbox';
// import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from '@/components/ui/table';
// import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// import { Label } from '@/components/ui/label';
// import { Badge } from '@/components/ui/badge';
// import { 
//   Users, 
//   User, 
//   Search, 
//   Plus, 
//   Calendar, 
//   Edit, 
//   Trash2, 
//   AlertCircle,
//   Clock,
//   FileText
// } from 'lucide-react';
// import examService from '@/lib/examService';
// import batchService from '@/lib/batchService';
// import departmentService from '@/lib/departmentService';
// import studentService from '@/lib/studentService';
// import { Group } from 'lucide-react';
import React, { useState, useEffect } from 'react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  User, 
  Search, 
  Plus, 
  Calendar, 
  Edit, 
  Trash2, 
  AlertCircle,
  Clock,
  FileText,
  Building
} from 'lucide-react';
import examService from '@/lib/examService';
import batchService from '@/lib/batchService';
import departmentService from '@/lib/departmentService';
import studentService from '@/lib/studentService';
import { Group } from 'lucide-react';

const ManageExamSchedules = () => {
  const { toast } = useToast();
  const [schedules, setSchedules] = useState([]);
  const [filteredSchedules, setFilteredSchedules] = useState([]);
  const [newSchedule, setNewSchedule] = useState({
    department: '',
    questionPaper: '',
    startTime: '',
    endTime: '',
    schedulingType: 'batch',
    batches: [],
    specificStudents: [],
  });
  const [editSchedule, setEditSchedule] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [questionPapers, setQuestionPapers] = useState([]);
  const [filteredQuestionPapers, setFilteredQuestionPapers] = useState([]);
  const [batches, setBatches] = useState([]);
  const [filteredBatches, setFilteredBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedBatchStudents, setSelectedBatchStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [scheduleToDelete, setScheduleToDelete] = useState(null);
  const [schedulePage, setSchedulePage] = useState(1);
  const [scheduleRowsPerPage, setScheduleRowsPerPage] = useState(10);
  const [studentPage, setStudentPage] = useState(1);
  const [studentRowsPerPage, setStudentRowsPerPage] = useState(5);
  const [departments, setDepartments] = useState([]);

  const fetchSchedules = async () => {
    setIsLoading(true);
    try {
      const deptResponse = await departmentService.getAll();
      const allSchedules = [];
      for (const dept of deptResponse) {
        const schedules = await examService.getExamSchedulesByDepartment(dept._id);
        allSchedules.push(...schedules);
      }
      setSchedules(allSchedules);
      setFilteredSchedules(allSchedules);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch exam schedules',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchQuestionPapersAndBatches = async () => {
    try {
      // Fetch all question papers and batches but don't filter yet
      const deptResponse = await departmentService.getAll();
      const allPapers = [];
      for (const dept of deptResponse) {
        const papers = await examService.getQuestionPapersByDepartment(dept._id);
        // Add department info to each paper for easier filtering
        allPapers.push(...papers.map(paper => ({
          ...paper,
          departmentId: dept._id,
          departmentName: dept.name
        })));
      }
      setQuestionPapers(allPapers);
      
      const batchResponse = await batchService.getAll();
      // Add department info to each batch
      const batchesWithDept = batchResponse.map(batch => ({
        ...batch,
        departmentId: batch.department?._id || batch.department
      }));
      setBatches(batchesWithDept);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch question papers or batches',
        variant: 'destructive',
      });
    }
  };

  const fetchAllStudents = async () => {
    try {
      const allStudents = [];
      for (const batch of batches) {
        const batchStudents = await studentService.getByBatch(batch._id);
        allStudents.push(...batchStudents.map(student => ({
          ...student,
          batchName: batch.year || batch.name,
          departmentId: batch.departmentId
        })));
      }
      setStudents(allStudents);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch students',
        variant: 'destructive',
      });
    }
  };

  const fetchStudentsByBatch = async (batchId) => {
    try {
      const batchStudents = await studentService.getByBatch(batchId);
      setSelectedBatchStudents(batchStudents);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch students for selected batch',
        variant: 'destructive',
      });
    }
  };

  const fetchDepartments = async () => {
    try {
      const departments = await departmentService.getAll();
      setDepartments(departments);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch departments',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    fetchSchedules();
    fetchQuestionPapersAndBatches();
    fetchDepartments();
  }, []);

  useEffect(() => {
    if (batches.length > 0) {
      fetchAllStudents();
    }
  }, [batches]);

  // Filter question papers and batches when department changes
  useEffect(() => {
    if (newSchedule.department) {
      const filteredPapers = questionPapers.filter(
        paper => paper.departmentId === newSchedule.department
      );
      setFilteredQuestionPapers(filteredPapers);
      
      const filteredBatches = batches.filter(
        batch => batch.departmentId === newSchedule.department
      );
      setFilteredBatches(filteredBatches);
    } else {
      setFilteredQuestionPapers([]);
      setFilteredBatches([]);
    }
  }, [newSchedule.department, questionPapers, batches]);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredSchedules(schedules);
    } else {
      const term = searchTerm.toLowerCase();
      const filtered = schedules.filter(schedule => {
        const paperTitle = schedule.questionPaper?.title?.toLowerCase() || '';
        const status = schedule.status?.toLowerCase() || '';
        const startDate = new Date(schedule.startTime).toLocaleDateString();
        const schedulingType = schedule.schedulingType?.toLowerCase() || '';
        
        return paperTitle.includes(term) || 
               status.includes(term) || 
               startDate.includes(term) ||
               schedulingType.includes(term);
      });
      setFilteredSchedules(filtered);
    }
  }, [searchTerm, schedules]);

  const handleDepartmentChange = (departmentId) => {
    setNewSchedule({
      ...newSchedule,
      department: departmentId,
      questionPaper: '', // Reset question paper when department changes
      batches: [], // Reset batches when department changes
    });
    setSelectedBatchStudents([]);
  };

  const handleSchedulingTypeChange = (type) => {
    setNewSchedule({
      ...newSchedule,
      schedulingType: type,
      batches: [],
      specificStudents: [],
      questionPaper: '', // Reset question paper when changing scheduling type
    });
    setSelectedBatchStudents([]);
    
    // Reset question papers to department-based filtering
    if (newSchedule.department) {
      const filteredPapers = questionPapers.filter(
        paper => paper.departmentId === newSchedule.department
      );
      setFilteredQuestionPapers(filteredPapers);
    }
  };

  const handleBatchSelection = (batchId, isForNewSchedule = true) => {
    if (isForNewSchedule) {
      setNewSchedule({ ...newSchedule, batches: [batchId] });
    }
    if (batchId) {
      fetchStudentsByBatch(batchId);
      
      // For specific student scheduling, update question papers based on batch department
      if (newSchedule.schedulingType === 'specific') {
        const selectedBatch = batches.find(batch => batch._id === batchId);
        if (selectedBatch && selectedBatch.departmentId) {
          const filteredPapers = questionPapers.filter(
            paper => paper.departmentId === selectedBatch.departmentId
          );
          setFilteredQuestionPapers(filteredPapers);
        }
      }
    } else {
      setSelectedBatchStudents([]);
    }
  };

  const handleStudentToggle = (studentId, checked) => {
    const updatedStudents = checked 
      ? [...newSchedule.specificStudents, studentId]
      : newSchedule.specificStudents.filter(id => id !== studentId);
    
    setNewSchedule({ ...newSchedule, specificStudents: updatedStudents });
    
    // Update question papers based on selected students' departments
    updateQuestionPapersForSelectedStudents(updatedStudents);
  };

  const handleSelectAllStudents = (checked) => {
    const filteredStudentIds = getFilteredStudents().map(student => student._id);
    const updatedStudents = checked ? filteredStudentIds : [];
    
    setNewSchedule({ 
      ...newSchedule, 
      specificStudents: updatedStudents
    });
    
    // Update question papers based on selected students' departments
    updateQuestionPapersForSelectedStudents(updatedStudents);
  };

  const updateQuestionPapersForSelectedStudents = (selectedStudentIds) => {
    if (newSchedule.schedulingType === 'specific' && selectedStudentIds.length > 0) {
      // Get departments of selected students
      const selectedStudents = students.filter(student => 
        selectedStudentIds.includes(student._id)
      );
      
      const studentDepartments = [...new Set(
        selectedStudents.map(student => student.departmentId).filter(Boolean)
      )];
      
      // Filter question papers to only show papers from departments of selected students
      if (studentDepartments.length > 0) {
        const filteredPapers = questionPapers.filter(
          paper => studentDepartments.includes(paper.departmentId)
        );
        setFilteredQuestionPapers(filteredPapers);
      } else {
        // If no students selected or no department info, show all papers from selected department
        const filteredPapers = questionPapers.filter(
          paper => paper.departmentId === newSchedule.department
        );
        setFilteredQuestionPapers(filteredPapers);
      }
    }
  };

  const getFilteredStudents = () => {
    if (!studentSearchTerm.trim()) return selectedBatchStudents;
    const term = studentSearchTerm.toLowerCase();
    return selectedBatchStudents.filter(student => 
      student.name?.toLowerCase().includes(term) ||
      student.email?.toLowerCase().includes(term) ||
      student.studentId?.toLowerCase().includes(term)
    );
  };

  const validateScheduleForm = () => {
    if (!newSchedule.department) {
      toast({
        title: 'Error',
        description: 'Please select a department',
        variant: 'destructive',
      });
      return false;
    }
    
    if (!newSchedule.questionPaper) {
      toast({
        title: 'Error',
        description: 'Please select a question paper',
        variant: 'destructive',
      });
      return false;
    }
    
    if (!newSchedule.startTime || !newSchedule.endTime) {
      toast({
        title: 'Error',
        description: 'Please set both start and end times',
        variant: 'destructive',
      });
      return false;
    }
    
    if (new Date(newSchedule.startTime) >= new Date(newSchedule.endTime)) {
      toast({
        title: 'Error',
        description: 'End time must be after start time',
        variant: 'destructive',
      });
      return false;
    }

    if (newSchedule.schedulingType === 'batch' && newSchedule.batches.length === 0) {
      toast({
        title: 'Error',
        description: 'Please select at least one batch',
        variant: 'destructive',
      });
      return false;
    }

    if (newSchedule.schedulingType === 'specific' && newSchedule.specificStudents.length === 0) {
      toast({
        title: 'Error',
        description: 'Please select at least one student',
        variant: 'destructive',
      });
      return false;
    }
    
    return true;
  };

  const handleCreateSchedule = async () => {
    if (!validateScheduleForm()) return;

    try {
      setIsLoading(true);
      const response = await examService.scheduleExam({
        ...newSchedule,
        startTime: new Date(newSchedule.startTime).toISOString(),
        endTime: new Date(newSchedule.endTime).toISOString(),
      });
      
      setSchedules([...schedules, response]);
      setFilteredSchedules([...filteredSchedules, response]);
      
      // Reset form
      setNewSchedule({ 
        department: '',
        questionPaper: '', 
        startTime: '', 
        endTime: '', 
        schedulingType: 'batch',
        batches: [],
        specificStudents: []
      });
      setSelectedBatchStudents([]);
      
      toast({
        title: 'Success',
        description: 'Exam schedule created successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to create exam schedule: ${error.message}`,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelSchedule = async (id) => {
    try {
      await examService.cancelExamSchedule(id);
      const updatedSchedules = schedules.map((s) => (s._id === id ? { ...s, status: 'cancelled' } : s));
      setSchedules(updatedSchedules);
      setFilteredSchedules(
        filteredSchedules.map((s) => (s._id === id ? { ...s, status: 'cancelled' } : s))
      );
      toast({
        title: 'Success',
        description: 'Exam schedule cancelled successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to cancel exam schedule',
        variant: 'destructive',
      });
    }
  };

  const openEditDialog = (schedule) => {
    const formattedStartTime = new Date(schedule.startTime).toISOString().slice(0, 16);
    const formattedEndTime = new Date(schedule.endTime).toISOString().slice(0, 16);
    
    const departmentId = schedule.department?._id || schedule.department;
    
    setEditSchedule({
      ...schedule,
      department: departmentId,
      startTime: formattedStartTime,
      endTime: formattedEndTime,
      batches: schedule.batches?.map(batch => batch._id || batch) || [],
      specificStudents: schedule.specificStudents?.map(student => student._id || student) || []
    });
    
    // Filter question papers and batches for the selected department
    if (departmentId) {
      const filteredPapers = questionPapers.filter(paper => paper.departmentId === departmentId);
      setFilteredQuestionPapers(filteredPapers);
      
      const filteredBatches = batches.filter(batch => batch.departmentId === departmentId);
      setFilteredBatches(filteredBatches);
    }
    
    setIsEditDialogOpen(true);
  };

  const handleUpdateSchedule = async () => {
    if (!editSchedule?.department) {
      toast({
        title: 'Error',
        description: 'Please select a department',
        variant: 'destructive',
      });
      return;
    }
    
    if (!editSchedule?.questionPaper) {
      toast({
        title: 'Error',
        description: 'Please select a question paper',
        variant: 'destructive',
      });
      return;
    }
    
    if (!editSchedule?.questionPaper) {
      toast({
        title: 'Error',
        description: 'Please select a question paper',
        variant: 'destructive',
      });
      return;
    }
    
    if (!editSchedule?.startTime || !editSchedule?.endTime) {
      toast({
        title: 'Error',
        description: 'Please set both start and end times',
        variant: 'destructive',
      });
      return;
    }
    
    if (new Date(editSchedule.startTime) >= new Date(editSchedule.endTime)) {
      toast({
        title: 'Error',
        description: 'End time must be after start time',
        variant: 'destructive',
      });
      return;
    }

    if (editSchedule.schedulingType === 'batch' && (!editSchedule.batches || editSchedule.batches.length === 0)) {
      toast({
        title: 'Error',
        description: 'Please select at least one batch',
        variant: 'destructive',
      });
      return;
    }

    if (editSchedule.schedulingType === 'specific' && (!editSchedule.specificStudents || editSchedule.specificStudents.length === 0)) {
      toast({
        title: 'Error',
        description: 'Please select at least one student',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsLoading(true);
      const data = {
        department: editSchedule.department,
        questionPaper: typeof editSchedule.questionPaper === 'object' 
          ? editSchedule.questionPaper._id 
          : editSchedule.questionPaper,
        startTime: new Date(editSchedule.startTime).toISOString(),
        endTime: new Date(editSchedule.endTime).toISOString(),
        schedulingType: editSchedule.schedulingType,
        batches: editSchedule.schedulingType === 'batch' ? editSchedule.batches : [],
        specificStudents: editSchedule.schedulingType === 'specific' ? editSchedule.specificStudents : []
      };

      const response = await examService.updateExamSchedule(editSchedule._id, data);
      
      setSchedules(schedules.map(s => s._id === editSchedule._id ? response : s));
      setFilteredSchedules(filteredSchedules.map(s => s._id === editSchedule._id ? response : s));
      
      setIsEditDialogOpen(false);
      toast({
        title: 'Success',
        description: 'Exam schedule updated successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to update exam schedule: ${error.message}`,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const openDeleteDialog = (schedule) => {
    setScheduleToDelete(schedule);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteSchedule = async () => {
    if (!scheduleToDelete) return;
    
    try {
      setIsLoading(true);
      await examService.deleteExamSchedule(scheduleToDelete._id);
      
      setSchedules(schedules.filter(s => s._id !== scheduleToDelete._id));
      setFilteredSchedules(filteredSchedules.filter(s => s._id !== scheduleToDelete._id));
      
      setIsDeleteDialogOpen(false);
      toast({
        title: 'Success',
        description: 'Exam schedule deleted successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to delete exam schedule: ${error.message}`,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    try {
      setIsLoading(true);
      await examService.updateExamScheduleStatus();
      fetchSchedules();
      toast({
        title: 'Success',
        description: 'Exam schedule statuses updated successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update exam statuses',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderSchedulingTypeIcon = (type) => {
    return type === 'batch' ? <Group size={14} /> : <User size={14} />;
  };

  const renderTargetAudience = (schedule) => {
    if (schedule.schedulingType === 'batch') {
      return schedule.batches?.map(batch => {
        const batchId = typeof batch === 'object' ? batch._id : batch;
        const foundBatch = batches.find(b => b._id === batchId);
        return (
          <Badge key={batchId} variant="secondary" className="mr-1">
            <Users size={12} className="mr-1" />
            {foundBatch
              ? `${foundBatch.year} - ${foundBatch.department?.name || 'Unknown Department'}`
              : 'Unknown Batch'}
          </Badge>
        );
      });
    } else {
      const studentCount = schedule.specificStudents?.length || 0;
      return (
        <Badge variant="outline" className="mr-1">
          <User size={12} className="mr-1" />
          {studentCount} Student{studentCount !== 1 ? 's' : ''}
        </Badge>
      );
    }
  };

  // Calculate total pages for pagination
  const totalSchedulePages = Math.ceil(filteredSchedules.length / scheduleRowsPerPage);
  const totalStudentPages = Math.ceil(getFilteredStudents().length / studentRowsPerPage);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 p-4 md:p-8">
      <div className="w-full max-w-7xl mx-auto bg-white/80 backdrop-blur-sm rounded-xl shadow-md overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold">Exam Schedule Manager</CardTitle>
              <CardDescription className="text-blue-100">
                Create, update, and manage examination schedules for batches or specific students
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-6 md:p-8">
          {/* Schedule New Exam Section */}
          <div className="mb-10 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100/50 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Plus className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800">Schedule New Exam</h3>
            </div>
            
            {/* Scheduling Type Selection */}
            <div className="mb-6">
              <Label className="text-base font-medium text-gray-700 mb-3 block">Scheduling Type</Label>
              <RadioGroup
                value={newSchedule?.schedulingType}
                onValueChange={handleSchedulingTypeChange}
                className="flex flex-col sm:flex-row gap-4 sm:gap-8"
              >
                <div className="flex items-center space-x-3 p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all">
                  <RadioGroupItem value="batch" id="batch" className="border-2" />
                  <Label htmlFor="batch" className="flex items-center gap-2 cursor-pointer font-medium">
                    <Users size={18} className="text-blue-600" />
                    Batch-based Scheduling
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all">
                  <RadioGroupItem value="specific" id="specific" className="border-2" />
                  <Label htmlFor="specific" className="flex items-center gap-2 cursor-pointer font-medium">
                    <User size={18} className="text-blue-600" />
                    Specific Students
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Department Selection - Added as first step */}
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="department" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Building size={16} className="text-blue-600" />
                  Department <span className="text-red-500">*</span>
                </Label>
                <Select
                  onValueChange={handleDepartmentChange}
                  value={newSchedule?.department || ''}
                >
                  <SelectTrigger id="department" className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                    <SelectValue placeholder="Select Department First" />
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
                <Label htmlFor="questionPaper" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <FileText size={16} className="text-blue-600" />
                  Question Paper <span className="text-red-500">*</span>
                </Label>
                <Select
                  onValueChange={(value) => setNewSchedule({ ...newSchedule, questionPaper: value })}
                  value={newSchedule?.questionPaper || ''}
                  disabled={!newSchedule.department}
                >
                  <SelectTrigger id="questionPaper" className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                    <SelectValue placeholder={newSchedule.department ? "Select Question Paper" : "Select Department First"} />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredQuestionPapers.length > 0 ? (
                      filteredQuestionPapers.map((paper) => (
                        <SelectItem key={paper._id} value={paper._id}>
                          {paper.title}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="none" disabled>
                        No question papers available
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              
              {newSchedule.schedulingType === 'batch' && (
                <div className="space-y-2">
                  <Label htmlFor="batch" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Users size={16} className="text-blue-600" />
                    Batch <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    onValueChange={(value) => handleBatchSelection(value)}
                    value={newSchedule.batches[0] || ''}
                    disabled={!newSchedule.department}
                  >
                    <SelectTrigger id="batch" className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                      <SelectValue placeholder={newSchedule.department ? "Select Batch" : "Select Department First"} />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredBatches.length > 0 ? (
                        filteredBatches.map((batch) => (
                          <SelectItem key={batch._id} value={batch._id}>
                            {batch.year + (batch.department?.name ? ` - ${batch.department.name}` : '')}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>
                          No batches available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}
              
              {newSchedule.schedulingType === 'specific' && (
                <div className="space-y-2">
                  <Label htmlFor="batchForStudents" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Users size={16} className="text-blue-600" />
                    Select Batch (to view students)
                  </Label>
                  <Select 
                    onValueChange={(value) => handleBatchSelection(value, false)}
                    disabled={!newSchedule.department}
                  >
                    <SelectTrigger id="batchForStudents" className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                      <SelectValue placeholder={newSchedule.department ? "Select Batch to view students" : "Select Department First"} />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredBatches.length > 0 ? (
                        filteredBatches.map((batch) => (
                          <SelectItem key={batch._id} value={batch._id}>
                            {batch.year + (batch.department?.name ? ` - ${batch.department.name}` : '')}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>
                          No batches available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="startTime" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Clock size={16} className="text-green-600" />
                  Start Time <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="startTime"
                  type="datetime-local"
                  value={newSchedule?.startTime || ''}
                  onChange={(e) => setNewSchedule({ ...newSchedule, startTime: e.target.value })}
                  className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="endTime" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Clock size={16} className="text-red-600" />
                  End Time <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="endTime"
                  type="datetime-local"
                  value={newSchedule?.endTime || ''}
                  onChange={(e) => setNewSchedule({ ...newSchedule, endTime: e.target.value })}
                  className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Student Selection for Specific Scheduling */}
            {newSchedule?.schedulingType === 'specific' && selectedBatchStudents?.length > 0 && (
              <div className="mt-8 p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                  <Label className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <User size={18} className="text-blue-600" />
                    Select Students <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                    <Checkbox
                      id="selectAll"
                      checked={getFilteredStudents().length > 0 && getFilteredStudents().every(student => 
                        newSchedule?.specificStudents?.includes(student._id)
                      )}
                      onCheckedChange={handleSelectAllStudents}
                      className="border-2"
                    />
                    <Label htmlFor="selectAll" className="text-sm font-medium cursor-pointer">
                      Select All ({newSchedule?.specificStudents?.length || 0} selected)
                    </Label>
                  </div>
                </div>
                
                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <Input
                      placeholder="Search students by name, ID, or email..."
                      value={studentSearchTerm || ''}
                      onChange={(e) => setStudentSearchTerm(e.target.value)}
                      className="pl-10 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg bg-gray-50/50">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1 p-2">
                    {getFilteredStudents()
                      .slice((studentPage - 1) * studentRowsPerPage, studentPage * studentRowsPerPage)
                      .map((student) => (
                        <div key={student._id} className="flex items-center space-x-3 p-3 bg-white hover:bg-blue-50 rounded-lg border border-gray-100 transition-colors">
                          <Checkbox
                            id={student._id}
                            checked={newSchedule?.specificStudents?.includes(student._id)}
                            onCheckedChange={(checked) => handleStudentToggle(student._id, checked)}
                            className="border-2"
                          />
                          <Label htmlFor={student._id} className="flex-1 cursor-pointer">
                            <div className="font-medium text-sm text-gray-800">{student.name}</div>
                            <div className="text-xs text-gray-500">{student.studentId || student.email}</div>
                          </Label>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Student Pagination Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Label className="text-sm font-medium text-gray-600">Rows per page:</Label>
                    <Select
                      value={studentRowsPerPage?.toString()}
                      onValueChange={(value) => {
                        setStudentRowsPerPage(Number(value));
                        setStudentPage(1);
                      }}
                    >
                      <SelectTrigger className="w-20 h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[5, 10, 15].map((size) => (
                          <SelectItem key={size} value={size.toString()}>
                            {size}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setStudentPage((prev) => Math.max(prev - 1, 1))}
                      disabled={studentPage === 1}
                      className="h-9"
                    >
                      Previous
                    </Button>
                    {Array.from(
                      { length: Math.min(5, totalStudentPages) },
                      (_, i) => {
                        const pageToShow = studentPage > 3 
                          ? studentPage - 3 + i + (5 - Math.min(totalStudentPages - studentPage + 3, 5))
                          : i + 1;
                        return pageToShow <= totalStudentPages ? pageToShow : null;
                      }
                    )
                      .filter(Boolean)
                      .map((page) => (
                        <Button
                          key={page}
                          variant={page === studentPage ? "default" : "outline"}
                          size="sm"
                          onClick={() => setStudentPage(page)}
                          className="h-9 w-9"
                        >
                          {page}
                        </Button>
                      ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setStudentPage((prev) => Math.min(prev + 1, totalStudentPages))}
                      disabled={studentPage === totalStudentPages || totalStudentPages === 0}
                      className="h-9"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-center md:justify-start">
              <Button 
                onClick={handleCreateSchedule} 
                className="h-12 px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 font-semibold shadow-lg"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Plus size={18} className="mr-2" />
                    Schedule Exam
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Existing Schedules Section */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="relative flex-1 max-w-md w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <Input
                  placeholder="Search schedules..."
                  value={searchTerm || ''}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500 w-full"
                />
              </div>
              <Button 
                variant="outline" 
                onClick={handleStatusUpdate} 
                className="h-11 px-6 border-blue-200 text-blue-700 hover:bg-blue-50 font-medium"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="animate-spin h-4 w-4 border-2 border-blue-700 border-t-transparent rounded-full"></div>
                ) : (
                  <Calendar size={16} className="mr-2" />
                )}
                Update Statuses
              </Button>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-gray-50 to-gray-100">
                      <th className="font-semibold text-gray-700 py-4 px-6 text-left">Question Paper</th>
                      <th className="font-semibold text-gray-700 py-4 px-6 text-left">Type</th>
                      <th className="font-semibold text-gray-700 py-4 px-6 text-left">Target Audience</th>
                      <th className="font-semibold text-gray-700 py-4 px-6 text-left">Start Time</th>
                      <th className="font-semibold text-gray-700 py-4 px-6 text-left">End Time</th>
                      <th className="font-semibold text-gray-700 py-4 px-6 text-left">Status</th>
                      <th className="text-right font-semibold text-gray-700 py-4 px-6">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <tr>
                        <td colSpan={7} className="text-center py-12 px-6">
                          <div className="flex flex-col items-center gap-3">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            <div className="text-gray-600 font-medium">Loading schedules...</div>
                          </div>
                        </td>
                      </tr>
                    ) : filteredSchedules.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-12 px-6">
                          <div className="flex flex-col items-center gap-3">
                            <AlertCircle className="h-12 w-12 text-gray-400" />
                            <div className="text-gray-600 font-medium">No exam schedules found</div>
                            <div className="text-sm text-gray-500">Create your first exam schedule above</div>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredSchedules
                        .slice((schedulePage - 1) * scheduleRowsPerPage, schedulePage * scheduleRowsPerPage)
                        .map((schedule) => (
                          <tr key={schedule._id} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="py-4 px-6 font-medium">{schedule.questionPaper?.title}</td>
                            <td className="py-4 px-6">
                              <Badge variant="outline" className="flex items-center gap-1 w-fit">
                                {renderSchedulingTypeIcon(schedule.schedulingType)}
                                {schedule.schedulingType === 'batch' ? 'Batch' : 'Specific'}
                              </Badge>
                            </td>
                            <td className="py-4 px-6">
                              <div className="flex flex-wrap gap-1">
                                {renderTargetAudience(schedule)}
                              </div>
                            </td>
                            <td className="py-4 px-6">{new Date(schedule.startTime).toLocaleString()}</td>
                            <td className="py-4 px-6">{new Date(schedule.endTime).toLocaleString()}</td>
                            <td className="py-4 px-6">
                              <Badge
                                className={
                                  schedule.status === 'scheduled'
                                    ? 'bg-blue-100 text-blue-800 hover:bg-blue-100'
                                    : schedule.status === 'ongoing'
                                    ? 'bg-green-100 text-green-800 hover:bg-green-100'
                                    : schedule.status === 'completed'
                                    ? 'bg-gray-100 text-gray-800 hover:bg-gray-100'
                                    : 'bg-red-100 text-red-800 hover:bg-red-100'
                                }
                              >
                                {schedule.status}
                              </Badge>
                            </td>
                            <td className="py-4 px-6 text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() => openEditDialog(schedule)}
                                  disabled={['completed', 'cancelled'].includes(schedule.status) || isLoading}
                                >
                                  <Edit size={16} />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() => openDeleteDialog(schedule)}
                                  disabled={isLoading}
                                >
                                  <Trash2 size={16} className="text-red-500" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleCancelSchedule(schedule._id)}
                                  disabled={['completed', 'cancelled'].includes(schedule.status) || isLoading}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Schedule Pagination Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Label className="text-sm font-medium text-gray-600">Rows per page:</Label>
                <Select
                  value={scheduleRowsPerPage?.toString()}
                  onValueChange={(value) => {
                    setScheduleRowsPerPage(Number(value));
                    setSchedulePage(1);
                  }}
                >
                  <SelectTrigger className="w-20 h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[5, 10, 20, 50].map((size) => (
                      <SelectItem key={size} value={size.toString()}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSchedulePage((prev) => Math.max(prev - 1, 1))}
                  disabled={schedulePage === 1}
                  className="h-9"
                >
                  Previous
                </Button>
                {Array.from(
                  { length: Math.min(5, totalSchedulePages) },
                  (_, i) => {
                    const pageToShow = schedulePage > 3 
                      ? schedulePage - 3 + i + (5 - Math.min(totalSchedulePages - schedulePage + 3, 5))
                      : i + 1;
                    return pageToShow <= totalSchedulePages ? pageToShow : null;
                  }
                )
                  .filter(Boolean)
                  .map((page) => (
                    <Button
                      key={page}
                      variant={page === schedulePage ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSchedulePage(page)}
                      className="h-9 w-9"
                    >
                      {page}
                    </Button>
                  ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSchedulePage((prev) => Math.min(prev + 1, totalSchedulePages))}
                  disabled={schedulePage === totalSchedulePages || totalSchedulePages === 0}
                  className="h-9"
                >
                  Next
                </Button>
              </div>
            </div>
          </div>

          {/* Edit Schedule Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader className="pb-4 border-b">
                <DialogTitle className="text-xl font-semibold flex items-center gap-2">
                  <Edit size={20} className="text-blue-600" />
                  Edit Exam Schedule
                </DialogTitle>
              </DialogHeader>
              {editSchedule && (
                <div className="grid gap-6 py-6">
                  {/* Department Selection in Edit Dialog */}
                  <div>
                    <Label htmlFor="edit-department" className="text-sm font-medium flex items-center gap-2">
                      <Building size={16} className="text-blue-600" />
                      Department <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={editSchedule.department || ''}
                      onValueChange={(value) => {
                        // Update department and filter question papers and batches
                        setEditSchedule({ 
                          ...editSchedule, 
                          department: value,
                          questionPaper: '', // Reset when department changes
                          batches: [] // Reset when department changes
                        });
                        
                        // Filter question papers for this department
                        const filteredPapers = questionPapers.filter(paper => paper.departmentId === value);
                        setFilteredQuestionPapers(filteredPapers);
                        
                        // Filter batches for this department
                        const filteredBatches = batches.filter(batch => batch.departmentId === value);
                        setFilteredBatches(filteredBatches);
                      }}
                    >
                      <SelectTrigger id="edit-department">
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
                  
                  <div>
                    <Label htmlFor="edit-questionPaper" className="text-sm font-medium flex items-center gap-2">
                      <FileText size={16} className="text-blue-600" />
                      Question Paper <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={typeof editSchedule.questionPaper === 'object' ? editSchedule.questionPaper._id : editSchedule.questionPaper}
                      onValueChange={(value) => setEditSchedule({ ...editSchedule, questionPaper: value })}
                      disabled={!editSchedule.department}
                    >
                      <SelectTrigger id="edit-questionPaper">
                        <SelectValue placeholder={editSchedule.department ? "Select Question Paper" : "Select Department first"} />
                      </SelectTrigger>
                      <SelectContent>
                        {filteredQuestionPapers.length > 0 ? (
                          filteredQuestionPapers.map((paper) => (
                            <SelectItem key={paper._id} value={paper._id}>
                              {paper.title}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="none" disabled>
                            No question papers available
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                
                  <div>
                    <Label htmlFor="edit-startTime" className="text-sm font-medium flex items-center gap-2">
                      <Clock size={16} className="text-green-600" />
                      Start Time <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="edit-startTime"
                      type="datetime-local"
                      value={editSchedule.startTime}
                      onChange={(e) => setEditSchedule({ ...editSchedule, startTime: e.target.value })}
                    />
                  </div>
                
                  <div>
                    <Label htmlFor="edit-endTime" className="text-sm font-medium flex items-center gap-2">
                      <Clock size={16} className="text-red-600" />
                      End Time <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="edit-endTime"
                      type="datetime-local"
                      value={editSchedule.endTime}
                      onChange={(e) => setEditSchedule({ ...editSchedule, endTime: e.target.value })}
                    />
                  </div>
                
                  <div>
                    <Label className="text-base font-medium">Scheduling Type</Label>
                    <RadioGroup
                      value={editSchedule.schedulingType}
                      onValueChange={(value) => setEditSchedule({ 
                        ...editSchedule, 
                        schedulingType: value,
                        batches: value === 'batch' ? editSchedule.batches : [],
                        specificStudents: value === 'specific' ? editSchedule.specificStudents : []
                      })}
                      className="flex gap-6 mt-2"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="batch" id="edit-batch" />
                        <Label htmlFor="edit-batch" className="flex items-center gap-2 cursor-pointer">
                          <Users size={16} />
                          Batch-based
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="specific" id="edit-specific" />
                        <Label htmlFor="edit-specific" className="flex items-center gap-2 cursor-pointer">
                          <User size={16} />
                          Specific Students
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {editSchedule.schedulingType === 'batch' && (
                    <div>
                      <Label htmlFor="edit-batch-select" className="text-sm font-medium flex items-center gap-2">
                        <Users size={16} className="text-blue-600" />
                        Batch <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={Array.isArray(editSchedule.batches) && editSchedule.batches.length > 0 ? 
                          (typeof editSchedule.batches[0] === 'object' ? editSchedule.batches[0]._id : editSchedule.batches[0]) : ''}
                        onValueChange={(value) => setEditSchedule({ ...editSchedule, batches: [value] })}
                        disabled={!editSchedule.department}
                      >
                        <SelectTrigger id="edit-batch-select">
                          <SelectValue placeholder={editSchedule.department ? "Select Batch" : "Select Department first"} />
                        </SelectTrigger>
                        <SelectContent>
                          {filteredBatches.length > 0 ? (
                            filteredBatches.map((batch) => (
                              <SelectItem key={batch._id} value={batch._id}>
                                {batch.year + (batch.department?.name ? ` - ${batch.department.name}` : '')}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="none" disabled>
                              No batches available
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  
                  {editSchedule.schedulingType === 'specific' && (
                    <div>
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <User size={16} className="text-blue-600" />
                        Select Students <span className="text-red-500">*</span>
                      </Label>
                      <div className="mb-3 mt-2">
                        <div className="relative">
                          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                          <Input
                            placeholder="Search students..."
                            value={studentSearchTerm}
                            onChange={(e) => setStudentSearchTerm(e.target.value)}
                            className="pl-8"
                          />
                        </div>
                      </div>
                      <div className="max-h-32 overflow-y-auto border rounded p-2">
                        {students
                          .filter(student => student.departmentId === editSchedule.department)
                          .slice((studentPage - 1) * studentRowsPerPage, studentPage * studentRowsPerPage)
                          .filter(
                            (student) =>
                              !studentSearchTerm.trim() ||
                              student.name?.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
                              student.email?.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
                              student.studentId?.toLowerCase().includes(studentSearchTerm.toLowerCase())
                          )
                          .map((student) => (
                            <div key={student._id} className="flex items-center space-x-2 py-1">
                              <Checkbox
                                checked={editSchedule.specificStudents?.includes(student._id)}
                                onCheckedChange={(checked) => {
                                  const updatedStudents = checked
                                    ? [...(editSchedule.specificStudents || []), student._id]
                                    : (editSchedule.specificStudents || []).filter((id) => id !== student._id);
                                  setEditSchedule({ ...editSchedule, specificStudents: updatedStudents });
                                }}
                              />
                              <Label className="text-sm">{student.name} ({student.email})</Label>
                            </div>
                          ))}
                      </div>
                      {/* Edit Dialog Student Pagination Controls */}
                      <div className="flex items-center justify-between mt-3 text-sm">
                        <div className="flex items-center gap-2">
                          <Label>Rows per page:</Label>
                          <Select
                            value={studentRowsPerPage.toString()}
                            onValueChange={(value) => {
                              setStudentRowsPerPage(Number(value));
                              setStudentPage(1); // Reset to first page
                            }}
                          >
                            <SelectTrigger className="w-20">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[5, 10, 15].map((size) => (
                                <SelectItem key={size} value={size.toString()}>
                                  {size}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setStudentPage((prev) => Math.max(prev - 1, 1))}
                            disabled={studentPage === 1}
                          >
                            Previous
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setStudentPage((prev) => prev + 1)}
                            disabled={studentPage * studentRowsPerPage >= students.filter(student => student.departmentId === editSchedule.department).length}
                          >
                            Next
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
              <DialogFooter className="pt-4 border-t sticky bottom-0 bg-background">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="px-6">
                  Cancel
                </Button>
                <Button 
                  onClick={handleUpdateSchedule} 
                  className="px-6 bg-blue-600 hover:bg-blue-700"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Delete Confirmation Dialog */}
          <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <DialogContent className="max-w-md">
              <DialogHeader className="pb-4">
                <DialogTitle className="text-xl font-semibold flex items-center gap-2 text-red-600">
                  <Trash2 size={20} />
                  Confirm Deletion
                </DialogTitle>
              </DialogHeader>
              <div className="py-4">
                <p className="text-gray-700 mb-4">Are you sure you want to delete this exam schedule?</p>
                {scheduleToDelete && (
                  <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                    <p className="font-medium text-gray-800 mb-1">
                      <strong>Question Paper:</strong> {scheduleToDelete.questionPaper?.title}
                    </p>
                    <p className="text-sm text-gray-600 mb-1">
                      <strong>Start Time:</strong> {new Date(scheduleToDelete.startTime).toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-600">
                      <strong>Status:</strong> {scheduleToDelete.status}
                    </p>
                  </div>
                )}
                <p className="mt-4 text-red-600 text-sm font-medium">⚠️ This action cannot be undone.</p>
              </div>
              <DialogFooter className="pt-4 border-t">
                <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} className="px-6">
                  Cancel
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={handleDeleteSchedule} 
                  className="px-6"
                  disabled={isLoading}
                >
                                   {isLoading ? (
                    <>
                      <div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                      Deleting...
                    </>
                  ) : (
                    'Delete Schedule'
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </div>
    </div>
  );
};

export default ManageExamSchedules;