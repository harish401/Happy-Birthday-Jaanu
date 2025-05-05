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
import { Search, Edit, Trash2, AlertCircle, Calendar } from 'lucide-react';
import examService from '@/lib/examService';
import batchService from '@/lib/batchService';
import departmentService from '@/lib/departmentService';

const ManageExamSchedules = () => {
  const { toast } = useToast();
  const [schedules, setSchedules] = useState([]);
  const [filteredSchedules, setFilteredSchedules] = useState([]);
  const [newSchedule, setNewSchedule] = useState({
    questionPaper: '',
    startTime: '',
    endTime: '',
    batches: [],
  });
  const [editSchedule, setEditSchedule] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [questionPapers, setQuestionPapers] = useState([]);
  const [batches, setBatches] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [scheduleToDelete, setScheduleToDelete] = useState(null);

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

  useEffect(() => {
    fetchSchedules();
    fetchQuestionPapersAndBatches();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredSchedules(schedules);
    } else {
      const term = searchTerm.toLowerCase();
      const filtered = schedules.filter(schedule => {
        const paperTitle = schedule.questionPaper?.title?.toLowerCase() || '';
        const status = schedule.status?.toLowerCase() || '';
        const startDate = new Date(schedule.startTime).toLocaleDateString();
        
        return paperTitle.includes(term) || 
               status.includes(term) || 
               startDate.includes(term);
      });
      setFilteredSchedules(filtered);
    }
  }, [searchTerm, schedules]);

  const handleCreateSchedule = async () => {
    if (!newSchedule.questionPaper || !newSchedule.startTime || !newSchedule.endTime || !newSchedule.batches.length) {
      toast({
        title: 'Error',
        description: 'Please fill all required fields',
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
      setNewSchedule({ questionPaper: '', startTime: '', endTime: '', batches: [] });
      toast({
        title: 'Success',
        description: 'Exam schedule created successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create exam schedule',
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
      batches: schedule.batches?.map(batch => batch._id || batch) || []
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
        batches: editSchedule.batches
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
      fetchSchedules(); // Refresh the schedules after updating status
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

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl">Manage Exam Schedules</CardTitle>
        <CardDescription>Create, update, and manage examination schedules</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-8 p-4 bg-slate-50 rounded-lg border">
          <h3 className="text-lg font-medium mb-3">Schedule New Exam</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="questionPaper">Question Paper</Label>
              <Select
                onValueChange={(value) => setNewSchedule({ ...newSchedule, questionPaper: value })}
                value={newSchedule.questionPaper}
              >
                <SelectTrigger id="questionPaper" className="w-full">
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
              <Label htmlFor="batch">Batch</Label>
              <Select
                onValueChange={(value) => setNewSchedule({ ...newSchedule, batches: [value] })}
                value={newSchedule.batches[0] || ''}
              >
                <SelectTrigger id="batch" className="w-full">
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
            </div>
            
            <div>
              <Label htmlFor="startTime">Start Time</Label>
              <Input
                id="startTime"
                type="datetime-local"
                value={newSchedule.startTime}
                onChange={(e) => setNewSchedule({ ...newSchedule, startTime: e.target.value })}
                className="w-full"
              />
            </div>
            
            <div>
              <Label htmlFor="endTime">End Time</Label>
              <Input
                id="endTime"
                type="datetime-local"
                value={newSchedule.endTime}
                onChange={(e) => setNewSchedule({ ...newSchedule, endTime: e.target.value })}
                className="w-full"
              />
            </div>
          </div>
          <Button onClick={handleCreateSchedule} className="mt-4">Schedule Exam</Button>
        </div>

        <div className="flex justify-between items-center mb-4">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <Input
              placeholder="Search schedules..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleStatusUpdate} className="flex items-center gap-2">
              <Calendar size={16} />
              Update Statuses
            </Button>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Question Paper</TableHead>
              <TableHead>Start Time</TableHead>
              <TableHead>End Time</TableHead>
              <TableHead>Batch</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                  </div>
                  <div className="mt-2">Loading schedules...</div>
                </TableCell>
              </TableRow>
            ) : filteredSchedules.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <AlertCircle className="mx-auto h-8 w-8 text-gray-400" />
                  <div className="mt-2">No exam schedules found</div>
                </TableCell>
              </TableRow>
            ) : (
              filteredSchedules.map((schedule) => (
                <TableRow key={schedule._id}>
                  <TableCell className="font-medium">{schedule.questionPaper?.title}</TableCell>
                  <TableCell>{new Date(schedule.startTime).toLocaleString()}</TableCell>
                  <TableCell>{new Date(schedule.endTime).toLocaleString()}</TableCell>
                  <TableCell>
                    {schedule.batches?.map(batch => 
                      <span key={batch._id || batch} className="mr-1 px-2 py-1 bg-slate-100 rounded text-xs">
                        {batch.year || batch.name || 'Batch'}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded text-xs ${
                      schedule.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                      schedule.status === 'ongoing' ? 'bg-green-100 text-green-800' :
                      schedule.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {schedule.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        size="icon" 
                        onClick={() => openEditDialog(schedule)}
                        disabled={schedule.status === 'completed' || schedule.status === 'cancelled'}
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
                        disabled={schedule.status === 'cancelled' || schedule.status === 'completed'}
                      >
                        Cancel
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Edit Schedule Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Exam Schedule</DialogTitle>
            </DialogHeader>
            {editSchedule && (
              <div className="grid gap-4 py-4">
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
                  <Label htmlFor="edit-batch">Batch</Label>
                  <Select
                    value={Array.isArray(editSchedule.batches) && editSchedule.batches.length > 0 ? 
                      (typeof editSchedule.batches[0] === 'object' ? editSchedule.batches[0]._id : editSchedule.batches[0]) : ''}
                    onValueChange={(value) => setEditSchedule({ ...editSchedule, batches: [value] })}
                  >
                    <SelectTrigger id="edit-batch">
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
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleUpdateSchedule}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Deletion</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p>Are you sure you want to delete this exam schedule?</p>
              {scheduleToDelete && (
                <div className="mt-2 p-3 bg-slate-50 rounded">
                  <p><strong>Question Paper:</strong> {scheduleToDelete.questionPaper?.title}</p>
                  <p><strong>Start Time:</strong> {new Date(scheduleToDelete.startTime).toLocaleString()}</p>
                  <p><strong>Status:</strong> {scheduleToDelete.status}</p>
                </div>
              )}
              <p className="mt-2 text-red-500 text-sm">This action cannot be undone.</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={handleDeleteSchedule}>Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default ManageExamSchedules;