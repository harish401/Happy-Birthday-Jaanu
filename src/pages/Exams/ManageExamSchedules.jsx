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
// import { Search, Edit, Trash2, AlertCircle, Calendar } from 'lucide-react';
// import examService from '@/lib/examService';
// import batchService from '@/lib/batchService';
// import departmentService from '@/lib/departmentService';

// const ManageExamSchedules = () => {
//   const { toast } = useToast();
//   const [schedules, setSchedules] = useState([]);
//   const [filteredSchedules, setFilteredSchedules] = useState([]);
//   const [newSchedule, setNewSchedule] = useState({
//     questionPaper: '',
//     startTime: '',
//     endTime: '',
//     batches: [],
//   });
//   const [editSchedule, setEditSchedule] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [questionPapers, setQuestionPapers] = useState([]);
//   const [batches, setBatches] = useState([]);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
//   const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
//   const [scheduleToDelete, setScheduleToDelete] = useState(null);

//   const fetchSchedules = async () => {
//     setIsLoading(true);
//     try {
//       const deptResponse = await departmentService.getAll();
//       const allSchedules = [];
//       for (const dept of deptResponse) {
//         const schedules = await examService.getExamSchedulesByDepartment(dept._id);
//         allSchedules.push(...schedules);
//       }
//       setSchedules(allSchedules);
//       setFilteredSchedules(allSchedules);
//     } catch (error) {
//       toast({
//         title: 'Error',
//         description: 'Failed to fetch exam schedules',
//         variant: 'destructive',
//       });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const fetchQuestionPapersAndBatches = async () => {
//     try {
//       const deptResponse = await departmentService.getAll();
//       const allPapers = [];
//       for (const dept of deptResponse) {
//         const papers = await examService.getQuestionPapersByDepartment(dept._id);
//         allPapers.push(...papers);
//       }
//       setQuestionPapers(allPapers);
//       const batchResponse = await batchService.getAll();
//       setBatches(batchResponse);
//     } catch (error) {
//       toast({
//         title: 'Error',
//         description: 'Failed to fetch question papers or batches',
//         variant: 'destructive',
//       });
//     }
//   };

//   useEffect(() => {
//     fetchSchedules();
//     fetchQuestionPapersAndBatches();
//   }, []);

//   useEffect(() => {
//     if (searchTerm.trim() === '') {
//       setFilteredSchedules(schedules);
//     } else {
//       const term = searchTerm.toLowerCase();
//       const filtered = schedules.filter(schedule => {
//         const paperTitle = schedule.questionPaper?.title?.toLowerCase() || '';
//         const status = schedule.status?.toLowerCase() || '';
//         const startDate = new Date(schedule.startTime).toLocaleDateString();
        
//         return paperTitle.includes(term) || 
//                status.includes(term) || 
//                startDate.includes(term);
//       });
//       setFilteredSchedules(filtered);
//     }
//   }, [searchTerm, schedules]);

//   const handleCreateSchedule = async () => {
//     if (!newSchedule.questionPaper || !newSchedule.startTime || !newSchedule.endTime || !newSchedule.batches.length) {
//       toast({
//         title: 'Error',
//         description: 'Please fill all required fields',
//         variant: 'destructive',
//       });
//       return;
//     }
//     try {
//       const response = await examService.scheduleExam({
//         ...newSchedule,
//         startTime: new Date(newSchedule.startTime).toISOString(),
//         endTime: new Date(newSchedule.endTime).toISOString(),
//       });
//       setSchedules([...schedules, response]);
//       setFilteredSchedules([...filteredSchedules, response]);
//       setNewSchedule({ questionPaper: '', startTime: '', endTime: '', batches: [] });
//       toast({
//         title: 'Success',
//         description: 'Exam schedule created successfully',
//       });
//     } catch (error) {
//       toast({
//         title: 'Error',
//         description: 'Failed to create exam schedule',
//         variant: 'destructive',
//       });
//     }
//   };

//   const handleCancelSchedule = async (id) => {
//     try {
//       await examService.cancelExamSchedule(id);
//       const updatedSchedules = schedules.map((s) => (s._id === id ? { ...s, status: 'cancelled' } : s));
//       setSchedules(updatedSchedules);
//       setFilteredSchedules(
//         filteredSchedules.map((s) => (s._id === id ? { ...s, status: 'cancelled' } : s))
//       );
//       toast({
//         title: 'Success',
//         description: 'Exam schedule cancelled successfully',
//       });
//     } catch (error) {
//       toast({
//         title: 'Error',
//         description: 'Failed to cancel exam schedule',
//         variant: 'destructive',
//       });
//     }
//   };

//   const openEditDialog = (schedule) => {
//     const formattedStartTime = new Date(schedule.startTime).toISOString().slice(0, 16);
//     const formattedEndTime = new Date(schedule.endTime).toISOString().slice(0, 16);
    
//     setEditSchedule({
//       ...schedule,
//       startTime: formattedStartTime,
//       endTime: formattedEndTime,
//       batches: schedule.batches?.map(batch => batch._id || batch) || []
//     });
//     setIsEditDialogOpen(true);
//   };

//   const handleUpdateSchedule = async () => {
//     if (!editSchedule?.questionPaper || !editSchedule?.startTime || !editSchedule?.endTime) {
//       toast({
//         title: 'Error',
//         description: 'Please fill all required fields',
//         variant: 'destructive',
//       });
//       return;
//     }

//     try {
//       const data = {
//         questionPaper: typeof editSchedule.questionPaper === 'object' 
//           ? editSchedule.questionPaper._id 
//           : editSchedule.questionPaper,
//         startTime: new Date(editSchedule.startTime).toISOString(),
//         endTime: new Date(editSchedule.endTime).toISOString(),
//         batches: editSchedule.batches
//       };

//       const response = await examService.updateExamSchedule(editSchedule._id, data);
      
//       setSchedules(schedules.map(s => s._id === editSchedule._id ? response : s));
//       setFilteredSchedules(filteredSchedules.map(s => s._id === editSchedule._id ? response : s));
      
//       setIsEditDialogOpen(false);
//       toast({
//         title: 'Success',
//         description: 'Exam schedule updated successfully',
//       });
//     } catch (error) {
//       toast({
//         title: 'Error',
//         description: `Failed to update exam schedule: ${error.message}`,
//         variant: 'destructive',
//       });
//     }
//   };

//   const openDeleteDialog = (schedule) => {
//     setScheduleToDelete(schedule);
//     setIsDeleteDialogOpen(true);
//   };

//   const handleDeleteSchedule = async () => {
//     if (!scheduleToDelete) return;
    
//     try {
//       await examService.deleteExamSchedule(scheduleToDelete._id);
      
//       setSchedules(schedules.filter(s => s._id !== scheduleToDelete._id));
//       setFilteredSchedules(filteredSchedules.filter(s => s._id !== scheduleToDelete._id));
      
//       setIsDeleteDialogOpen(false);
//       toast({
//         title: 'Success',
//         description: 'Exam schedule deleted successfully',
//       });
//     } catch (error) {
//       toast({
//         title: 'Error',
//         description: `Failed to delete exam schedule: ${error.message}`,
//         variant: 'destructive',
//       });
//     }
//   };

//   const handleStatusUpdate = async () => {
//     try {
//       await examService.updateExamScheduleStatus();
//       fetchSchedules(); // Refresh the schedules after updating status
//       toast({
//         title: 'Success',
//         description: 'Exam schedule statuses updated successfully',
//       });
//     } catch (error) {
//       toast({
//         title: 'Error',
//         description: 'Failed to update exam statuses',
//         variant: 'destructive',
//       });
//     }
//   };

//   return (
//     <Card className="w-full">
//       <CardHeader>
//         <CardTitle className="text-2xl">Manage Exam Schedules</CardTitle>
//         <CardDescription>Create, update, and manage examination schedules</CardDescription>
//       </CardHeader>
//       <CardContent>
//         <div className="mb-8 p-4 bg-slate-50 rounded-lg border">
//           <h3 className="text-lg font-medium mb-3">Schedule New Exam</h3>
//           <div className="grid md:grid-cols-2 gap-4">
//             <div>
//               <Label htmlFor="questionPaper">Question Paper</Label>
//               <Select
//                 onValueChange={(value) => setNewSchedule({ ...newSchedule, questionPaper: value })}
//                 value={newSchedule.questionPaper}
//               >
//                 <SelectTrigger id="questionPaper" className="w-full">
//                   <SelectValue placeholder="Select Question Paper" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {questionPapers.map((paper) => (
//                     <SelectItem key={paper._id} value={paper._id}>
//                       {paper.title}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
            
//             <div>
//               <Label htmlFor="batch">Batch</Label>
//               <Select
//                 onValueChange={(value) => setNewSchedule({ ...newSchedule, batches: [value] })}
//                 value={newSchedule.batches[0] || ''}
//               >
//                 <SelectTrigger id="batch" className="w-full">
//                   <SelectValue placeholder="Select Batch" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {batches.map((batch) => (
//                     <SelectItem key={batch._id} value={batch._id}>
//                       {batch.year || batch.name}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
            
//             <div>
//               <Label htmlFor="startTime">Start Time</Label>
//               <Input
//                 id="startTime"
//                 type="datetime-local"
//                 value={newSchedule.startTime}
//                 onChange={(e) => setNewSchedule({ ...newSchedule, startTime: e.target.value })}
//                 className="w-full"
//               />
//             </div>
            
//             <div>
//               <Label htmlFor="endTime">End Time</Label>
//               <Input
//                 id="endTime"
//                 type="datetime-local"
//                 value={newSchedule.endTime}
//                 onChange={(e) => setNewSchedule({ ...newSchedule, endTime: e.target.value })}
//                 className="w-full"
//               />
//             </div>
//           </div>
//           <Button onClick={handleCreateSchedule} className="mt-4">Schedule Exam</Button>
//         </div>

//         <div className="flex justify-between items-center mb-4">
//           <div className="relative w-full max-w-sm">
//             <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
//             <Input
//               placeholder="Search schedules..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="pl-8"
//             />
//           </div>
//           <div className="flex gap-2">
//             <Button variant="outline" onClick={handleStatusUpdate} className="flex items-center gap-2">
//               <Calendar size={16} />
//               Update Statuses
//             </Button>
//           </div>
//         </div>

//         <Table>
//           <TableHeader>
//             <TableRow>
//               <TableHead>Question Paper</TableHead>
//               <TableHead>Start Time</TableHead>
//               <TableHead>End Time</TableHead>
//               <TableHead>Batch</TableHead>
//               <TableHead>Status</TableHead>
//               <TableHead className="text-right">Actions</TableHead>
//             </TableRow>
//           </TableHeader>
//           <TableBody>
//             {isLoading ? (
//               <TableRow>
//                 <TableCell colSpan={6} className="text-center py-8">
//                   <div className="flex justify-center">
//                     <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
//                   </div>
//                   <div className="mt-2">Loading schedules...</div>
//                 </TableCell>
//               </TableRow>
//             ) : filteredSchedules.length === 0 ? (
//               <TableRow>
//                 <TableCell colSpan={6} className="text-center py-8">
//                   <AlertCircle className="mx-auto h-8 w-8 text-gray-400" />
//                   <div className="mt-2">No exam schedules found</div>
//                 </TableCell>
//               </TableRow>
//             ) : (
//               filteredSchedules.map((schedule) => (
//                 <TableRow key={schedule._id}>
//                   <TableCell className="font-medium">{schedule.questionPaper?.title}</TableCell>
//                   <TableCell>{new Date(schedule.startTime).toLocaleString()}</TableCell>
//                   <TableCell>{new Date(schedule.endTime).toLocaleString()}</TableCell>
//                   <TableCell>
//                     {schedule.batches?.map(batch => 
//                       <span key={batch._id || batch} className="mr-1 px-2 py-1 bg-slate-100 rounded text-xs">
//                         {batch.year || batch.name || 'Batch'}
//                       </span>
//                     )}
//                   </TableCell>
//                   <TableCell>
//                     <span className={`px-2 py-1 rounded text-xs ${
//                       schedule.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
//                       schedule.status === 'ongoing' ? 'bg-green-100 text-green-800' :
//                       schedule.status === 'completed' ? 'bg-gray-100 text-gray-800' :
//                       'bg-red-100 text-red-800'
//                     }`}>
//                       {schedule.status}
//                     </span>
//                   </TableCell>
//                   <TableCell className="text-right">
//                     <div className="flex justify-end gap-2">
//                       <Button 
//                         variant="outline" 
//                         size="icon" 
//                         onClick={() => openEditDialog(schedule)}
//                         disabled={schedule.status === 'completed' || schedule.status === 'cancelled'}
//                       >
//                         <Edit size={16} />
//                       </Button>
//                       <Button 
//                         variant="outline" 
//                         size="icon"
//                         onClick={() => openDeleteDialog(schedule)}
//                       >
//                         <Trash2 size={16} className="text-red-500" />
//                       </Button>
//                       <Button
//                         variant="outline"
//                         size="sm"
//                         onClick={() => handleCancelSchedule(schedule._id)}
//                         disabled={schedule.status === 'cancelled' || schedule.status === 'completed'}
//                       >
//                         Cancel
//                       </Button>
//                     </div>
//                   </TableCell>
//                 </TableRow>
//               ))
//             )}
//           </TableBody>
//         </Table>

//         {/* Edit Schedule Dialog */}
//         <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
//           <DialogContent>
//             <DialogHeader>
//               <DialogTitle>Edit Exam Schedule</DialogTitle>
//             </DialogHeader>
//             {editSchedule && (
//               <div className="grid gap-4 py-4">
//                 <div>
//                   <Label htmlFor="edit-questionPaper">Question Paper</Label>
//                   <Select
//                     value={typeof editSchedule.questionPaper === 'object' ? editSchedule.questionPaper._id : editSchedule.questionPaper}
//                     onValueChange={(value) => setEditSchedule({ ...editSchedule, questionPaper: value })}
//                   >
//                     <SelectTrigger id="edit-questionPaper">
//                       <SelectValue placeholder="Select Question Paper" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       {questionPapers.map((paper) => (
//                         <SelectItem key={paper._id} value={paper._id}>
//                           {paper.title}
//                         </SelectItem>
//                       ))}
//                     </SelectContent>
//                   </Select>
//                 </div>
                
//                 <div>
//                   <Label htmlFor="edit-startTime">Start Time</Label>
//                   <Input
//                     id="edit-startTime"
//                     type="datetime-local"
//                     value={editSchedule.startTime}
//                     onChange={(e) => setEditSchedule({ ...editSchedule, startTime: e.target.value })}
//                   />
//                 </div>
                
//                 <div>
//                   <Label htmlFor="edit-endTime">End Time</Label>
//                   <Input
//                     id="edit-endTime"
//                     type="datetime-local"
//                     value={editSchedule.endTime}
//                     onChange={(e) => setEditSchedule({ ...editSchedule, endTime: e.target.value })}
//                   />
//                 </div>
                
//                 <div>
//                   <Label htmlFor="edit-batch">Batch</Label>
//                   <Select
//                     value={Array.isArray(editSchedule.batches) && editSchedule.batches.length > 0 ? 
//                       (typeof editSchedule.batches[0] === 'object' ? editSchedule.batches[0]._id : editSchedule.batches[0]) : ''}
//                     onValueChange={(value) => setEditSchedule({ ...editSchedule, batches: [value] })}
//                   >
//                     <SelectTrigger id="edit-batch">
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
//                 </div>
//               </div>
//             )}
//             <DialogFooter>
//               <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
//               <Button onClick={handleUpdateSchedule}>Save Changes</Button>
//             </DialogFooter>
//           </DialogContent>
//         </Dialog>

//         {/* Delete Confirmation Dialog */}
//         <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
//           <DialogContent>
//             <DialogHeader>
//               <DialogTitle>Confirm Deletion</DialogTitle>
//             </DialogHeader>
//             <div className="py-4">
//               <p>Are you sure you want to delete this exam schedule?</p>
//               {scheduleToDelete && (
//                 <div className="mt-2 p-3 bg-slate-50 rounded">
//                   <p><strong>Question Paper:</strong> {scheduleToDelete.questionPaper?.title}</p>
//                   <p><strong>Start Time:</strong> {new Date(scheduleToDelete.startTime).toLocaleString()}</p>
//                   <p><strong>Status:</strong> {scheduleToDelete.status}</p>
//                 </div>
//               )}
//               <p className="mt-2 text-red-500 text-sm">This action cannot be undone.</p>
//             </div>
//             <DialogFooter>
//               <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
//               <Button variant="destructive" onClick={handleDeleteSchedule}>Delete</Button>
//             </DialogFooter>
//           </DialogContent>
//         </Dialog>
//       </CardContent>
//     </Card>
//   );
// };

// export default ManageExamSchedules;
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
  FileText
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
  const [batches, setBatches] = useState([]);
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
      const deptResponse = await departmentService.getAll();
      const allPapers = [];
      for (const dept of deptResponse) {
        const papers = await examService.getQuestionPapersByDepartment(dept._id);
        allPapers.push(...papers);
      }
      setQuestionPapers(allPapers);
      const batchResponse = await batchService.getAll();
      setBatches(batchResponse);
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
          batchName: batch.year || batch.name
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
      console.log('Fetched students for batch:', batchId, batchStudents);
      setSelectedBatchStudents(batchStudents);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch students for selected batch',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    fetchSchedules();
    fetchQuestionPapersAndBatches();
  }, []);

  useEffect(() => {
    if (batches.length > 0) {
      fetchAllStudents();
    }
  }, [batches]);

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

  const handleSchedulingTypeChange = (type) => {
    setNewSchedule({
      ...newSchedule,
      schedulingType: type,
      batches: [],
      specificStudents: [],
    });
    setSelectedBatchStudents([]);
  };

  const handleBatchSelection = (batchId, isForNewSchedule = true) => {
    if (isForNewSchedule) {
      setNewSchedule({ ...newSchedule, batches: [batchId] });
    }
    if (batchId) {
      fetchStudentsByBatch(batchId);
    } else {
      setSelectedBatchStudents([]);
    }
  };

  const handleStudentToggle = (studentId, checked) => {
    const updatedStudents = checked 
      ? [...newSchedule.specificStudents, studentId]
      : newSchedule.specificStudents.filter(id => id !== studentId);
    
    setNewSchedule({ ...newSchedule, specificStudents: updatedStudents });
  };

  const handleSelectAllStudents = (checked) => {
    const filteredStudentIds = getFilteredStudents().map(student => student._id);
    setNewSchedule({ 
      ...newSchedule, 
      specificStudents: checked ? filteredStudentIds : []
    });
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

  const handleCreateSchedule = async () => {
    if (!newSchedule.questionPaper || !newSchedule.startTime || !newSchedule.endTime) {
      toast({
        title: 'Error',
        description: 'Please fill all required fields',
        variant: 'destructive',
      });
      return;
    }

    if (newSchedule.schedulingType === 'batch' && newSchedule.batches.length === 0) {
      toast({
        title: 'Error',
        description: 'Please select at least one batch',
        variant: 'destructive',
      });
      return;
    }

    if (newSchedule.schedulingType === 'specific' && newSchedule.specificStudents.length === 0) {
      toast({
        title: 'Error',
        description: 'Please select at least one student',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await examService.scheduleExam({
        ...newSchedule,
        startTime: new Date(newSchedule.startTime).toISOString(),
        endTime: new Date(newSchedule.endTime).toISOString(),
      });
      setSchedules([...schedules, response]);
      setFilteredSchedules([...filteredSchedules, response]);
      setNewSchedule({ 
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
    
    setEditSchedule({
      ...schedule,
      startTime: formattedStartTime,
      endTime: formattedEndTime,
      batches: schedule.batches?.map(batch => batch._id || batch) || [],
      specificStudents: schedule.specificStudents?.map(student => student._id || student) || []
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateSchedule = async () => {
    if (!editSchedule?.questionPaper || !editSchedule?.startTime || !editSchedule?.endTime) {
      toast({
        title: 'Error',
        description: 'Please fill all required fields',
        variant: 'destructive',
      });
      return;
    }

    try {
      const data = {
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
    }
  };

  const openDeleteDialog = (schedule) => {
    setScheduleToDelete(schedule);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteSchedule = async () => {
    if (!scheduleToDelete) return;
    
    try {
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
    }
  };

  const handleStatusUpdate = async () => {
    try {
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
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 p-6">
      <Card className="w-full max-w-7xl mx-auto shadow-xl border-0 bg-white/80 backdrop-blur-sm">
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
        
        <CardContent className="p-8">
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
                className="flex gap-8"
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

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="questionPaper" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <FileText size={16} className="text-blue-600" />
                  Question Paper
                </Label>
                <Select
                  onValueChange={(value) => setNewSchedule({ ...newSchedule, questionPaper: value })}
                  value={newSchedule?.questionPaper || ''}
                >
                  <SelectTrigger id="questionPaper" className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                    <SelectValue placeholder="Select Question Paper" />
                  </SelectTrigger>
                  <SelectContent>
                  {questionPapers.map((paper) => (
                    <SelectItem key={paper._id} value={paper._id}>
                      {paper.title}
                    </SelectItem>
                  ))}
                </SelectContent>
                </Select>
              </div>
              {newSchedule?.schedulingType === 'batch' && (
                <div className="space-y-2">
                  <Label htmlFor="batchForStudents" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Users size={16} className="text-blue-600" />
                    Select Batch 
                  </Label>
                  <Select onValueChange={(value) => handleBatchSelection(value, false)}>
                    <SelectTrigger id="batchForStudents" className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                      <SelectValue placeholder="Select Batch to view students" />
                    </SelectTrigger>
                    <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch._id} value={batch._id}>
                        {batch.year + ' - ' + batch?.department?.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                  </Select>
                </div>
              )}
              {newSchedule.schedulingType === 'batch' && (
              <div>
                <Label htmlFor="batch">Batch</Label>
                <Select
                  onValueChange={(value) => handleBatchSelection(value)}
                  value={newSchedule.batches[0] || ''}
                >
                  <SelectTrigger id="batch" className="w-full">
                    <SelectValue placeholder="Select Batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch._id} value={batch._id}>
                        {batch.year + ' - ' + batch.department?.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
              {newSchedule?.schedulingType === 'specific' && (
                <div className="space-y-2">
                  <Label htmlFor="batchForStudents" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Users size={16} className="text-blue-600" />
                    Select Batch (to view students)
                  </Label>
                  <Select onValueChange={(value) => handleBatchSelection(value, false)}>
                    <SelectTrigger id="batchForStudents" className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                      <SelectValue placeholder="Select Batch to view students" />
                    </SelectTrigger>
                    <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch._id} value={batch._id}>
                        {batch.year + ' - ' + batch?.department?.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                  </Select>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="startTime" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Clock size={16} className="text-green-600" />
                  Start Time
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
                  End Time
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
                <div className="flex items-center justify-between mb-4">
                  <Label className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <User size={18} className="text-blue-600" />
                    Select Students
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
                            <div className="text-xs text-gray-500">{student.studentId} • {student.email}</div>
                          </Label>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Student Pagination Controls */}
                <div className="flex items-center justify-between mt-4 p-3 bg-gray-50 rounded-lg">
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
                      { length: Math.ceil(getFilteredStudents().length / studentRowsPerPage) },
                      (_, i) => i + 1
                    )
                      .slice(
                        Math.max(0, studentPage - 3),
                        Math.min(studentPage + 2, Math.ceil(getFilteredStudents().length / studentRowsPerPage))
                      )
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
                      onClick={() =>
                        setStudentPage((prev) =>
                          Math.min(prev + 1, Math.ceil(getFilteredStudents().length / studentRowsPerPage))
                        )
                      }
                      disabled={studentPage === Math.ceil(getFilteredStudents().length / studentRowsPerPage)}
                      className="h-9"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </div>
            )}

            <Button 
              onClick={handleCreateSchedule} 
              className="mt-6 h-12 px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 font-semibold shadow-lg"
            >
              <Plus size={18} className="mr-2" />
              Schedule Exam
            </Button>
          </div>

          {/* Existing Schedules Section */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <Input
                  placeholder="Search schedules..."
                  value={searchTerm || ''}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <Button 
                variant="outline" 
                onClick={handleStatusUpdate} 
                className="h-11 px-6 border-blue-200 text-blue-700 hover:bg-blue-50 font-medium"
              >
                <Calendar size={16} className="mr-2" />
                Update Statuses
              </Button>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
  <table className="w-full">
    <thead>
      <tr className="bg-gradient-to-r from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-150">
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
            <TableRow key={schedule._id}>
              <TableCell className="font-medium">{schedule.questionPaper?.title}</TableCell>
              <TableCell>
                <Badge variant="outline" className="flex items-center gap-1 w-fit">
                  {renderSchedulingTypeIcon(schedule.schedulingType)}
                  {schedule.schedulingType === 'batch' ? 'Batch' : 'Specific'}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {renderTargetAudience(schedule)}
                </div>
              </TableCell>
              <TableCell>{new Date(schedule.startTime).toLocaleString()}</TableCell>
              <TableCell>{new Date(schedule.endTime).toLocaleString()}</TableCell>
              <TableCell>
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
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => openEditDialog(schedule)}
                    disabled={['completed', 'cancelled'].includes(schedule.status)}
                  >
                    <Edit size={16} />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => openDeleteDialog(schedule)}
                  >
                    <Trash2 size={16} className="text-red-500" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCancelSchedule(schedule._id)}
                    disabled={['completed', 'cancelled'].includes(schedule.status)}
                  >
                    Cancel
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))
      )}
    </tbody>
  </table>
</div>


            {/* Schedule Pagination Controls */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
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
                {/* Your existing pagination logic would go here */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSchedulePage((prev) => prev + 1)}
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
                        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Exam Schedule</DialogTitle>
            </DialogHeader>
            {editSchedule && (
              <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto">
                <div>
                  <Label htmlFor="edit-questionPaper">Question Paper</Label>
                  <Select
                    value={typeof editSchedule.questionPaper === 'object' ? editSchedule.questionPaper._id : editSchedule.questionPaper}
                    onValueChange={(value) => setEditSchedule({ ...editSchedule, questionPaper: value })}
                  >
                    <SelectTrigger id="edit-questionPaper">
                      <SelectValue placeholder="Select Question Paper" />
                    </SelectTrigger>
                    <SelectContent>
                      {questionPapers.map((paper) => (
                        <SelectItem key={paper._id} value={paper._id}>
                          {paper.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="edit-startTime">Start Time</Label>
                  <Input
                    id="edit-startTime"
                    type="datetime-local"
                    value={editSchedule.startTime}
                    onChange={(e) => setEditSchedule({ ...editSchedule, startTime: e.target.value })}
                  />
                </div>
                
                <div>
                  <Label htmlFor="edit-endTime">End Time</Label>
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
                    <Label htmlFor="edit-batch-select">Batch</Label>
                    <Select
                      value={Array.isArray(editSchedule.batches) && editSchedule.batches.length > 0 ? 
                        (typeof editSchedule.batches[0] === 'object' ? editSchedule.batches[0]._id : editSchedule.batches[0]) : ''}
                      onValueChange={(value) => setEditSchedule({ ...editSchedule, batches: [value] })}
                    >
                      <SelectTrigger id="edit-batch-select">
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
                </div>
)}

{editSchedule.schedulingType === 'specific' && (
  <div>
    <Label>Select Students</Label>
    <div className="mb-3">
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
            <Label className="text-sm">{student.name} ({student.studentId})</Label>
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
        {Array.from(
          { length: Math.ceil(students.length / studentRowsPerPage) },
          (_, i) => i + 1
        )
          .slice(
            Math.max(0, studentPage - 3),
            Math.min(studentPage + 2, Math.ceil(students.length / studentRowsPerPage))
          )
          .map((page) => (
            <Button
              key={page}
              variant={page === studentPage ? "default" : "outline"}
              size="sm"
              onClick={() => setStudentPage(page)}
            >
              {page}
            </Button>
          ))}
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            setStudentPage((prev) =>
              Math.min(prev + 1, Math.ceil(students.length / studentRowsPerPage))
            )
          }
          disabled={studentPage === Math.ceil(students.length / studentRowsPerPage)}
        >
          Next
        </Button>
      </div>
    </div>
  </div>
)}
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleUpdateSchedule}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
                </div>
              )}
              <DialogFooter className="pt-4 border-t">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="px-6">
                  Cancel
                </Button>
                <Button onClick={handleUpdateSchedule} className="px-6 bg-blue-600 hover:bg-blue-700">
                  Save Changes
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
                <Button variant="destructive" onClick={handleDeleteSchedule} className="px-6">
                  Delete Schedule
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
};

export default ManageExamSchedules;