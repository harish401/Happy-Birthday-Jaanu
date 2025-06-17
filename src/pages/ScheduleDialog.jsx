// ScheduleClassDialog.jsx
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar, Loader2 } from 'lucide-react';
import { format, addDays } from 'date-fns';
import { Calendar as CalendarPicker } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';
import classroomService from '@/lib/classroomService';

const ScheduleClassDialog = ({ open, onOpenChange, classroomId, video, onScheduled }) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);

  const [formData, setFormData] = useState({
    videoId: video?.videoId || '',
    title: video?.title || '',
    startDate: video?.startDate ? new Date(video.startDate) : new Date(),
    endDate: video?.endDate ? new Date(video.endDate) : addDays(new Date(), 7),
    schedulingType: video?.schedule?.schedulingType || 'batch',
    batches: video?.schedule?.batches || [],
    department: video?.schedule?.department || '',
    specificStudents: video?.schedule?.specificStudents || [],
  });

  // Fetch departments, batches, and students when dialog opens
  useEffect(() => {
    if (open) {
      setIsLoading(true);
      const fetchData = async () => {
        try {
          const [deptResponse, batchResponse, studentsResponse] = await Promise.all([
            classroomService.getDepartments(),
            classroomService.getBatches(),
            classroomService.getStudents(),
          ]);
          setDepartments(deptResponse);
          setBatches(batchResponse);
          setStudents(studentsResponse);
        } catch (error) {
          console.error('Failed to fetch data:', error);
          toast({
            title: 'Error',
            description: 'Failed to load scheduling options',
            variant: 'destructive',
          });
        } finally {
          setIsLoading(false);
        }
      };
      fetchData();
    }
  }, [open, toast]);

  // Handle scheduling type change
  const handleSchedulingTypeChange = (value) => {
    setFormData({
      ...formData,
      schedulingType: value,
      batches: [],
      department: '',
      specificStudents: [],
    });
  };

  // Toggle batch selection
  const toggleBatchSelection = (batchId) => {
    setFormData((prev) => ({
      ...prev,
      batches: prev.batches.includes(batchId)
        ? prev.batches.filter((id) => id !== batchId)
        : [...prev.batches, batchId],
    }));
  };

  // Toggle student selection
  const toggleStudentSelection = (studentId) => {
    setFormData((prev) => ({
      ...prev,
      specificStudents: prev.specificStudents.includes(studentId)
        ? prev.specificStudents.filter((id) => id !== studentId)
        : [...prev.specificStudents, studentId],
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Validate required fields
    if (formData.schedulingType === 'batch' && formData.batches.length === 0) {
      toast({
        title: 'Error',
        description: 'Please select at least one batch',
        variant: 'destructive',
      });
      setIsSubmitting(false);
      return;
    }
    if (formData.schedulingType === 'department' && !formData.department) {
      toast({
        title: 'Error',
        description: 'Please select a department',
        variant: 'destructive',
      });
      setIsSubmitting(false);
      return;
    }
    if (formData.schedulingType === 'specific' && formData.specificStudents.length === 0) {
      toast({
        title: 'Error',
        description: 'Please select at least one student',
        variant: 'destructive',
      });
      setIsSubmitting(false);
      return;
    }

    // Construct payload
    const videoData = {
      videoId: formData.videoId,
      title: formData.title,
      startDate: formData.startDate.toISOString(),
      endDate: formData.endDate.toISOString(),
      schedulingType: formData.schedulingType,
    };

    // Add scheduling-specific fields
    if (formData.schedulingType === 'batch') {
      videoData.batches = formData.batches;
    } else if (formData.schedulingType === 'department') {
      videoData.department = formData.department;
    } else if (formData.schedulingType === 'specific') {
      videoData.specificStudents = formData.specificStudents;
    }

    try {
      let response;
      // If video._id exists, update schedule; otherwise, add new video
      if (video?._id) {
        response = await classroomService.updateVideoSchedule(classroomId, video.videoId, videoData);
      } else {
        response = await classroomService.addVideoToClassroom(classroomId, videoData);
      }
      onScheduled(response);
      onOpenChange(false);
      toast({
        title: 'Success',
        description: 'Video scheduled successfully!',
      });
    } catch (error) {
      console.error('Failed to schedule video:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to schedule video',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Schedule Video</DialogTitle>
          <DialogDescription>
            Configure the scheduling details for the video: {video?.title || 'New Video'}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Video Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter video title"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !formData.startDate && 'text-muted-foreground'
                      )}
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {formData.startDate ? format(formData.startDate, 'PPP') : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarPicker
                      mode="single"
                      selected={formData.startDate}
                      onSelect={(date) => {
                        setFormData({ ...formData, startDate: date });
                        setStartDateOpen(false);
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>End Date</Label>
                <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !formData.endDate && 'text-muted-foreground'
                      )}
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {formData.endDate ? format(formData.endDate, 'PPP') : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarPicker
                      mode="single"
                      selected={formData.endDate}
                      onSelect={(date) => {
                        setFormData({ ...formData, endDate: date });
                        setEndDateOpen(false);
                      }}
                      initialFocus
                      fromDate={formData.startDate}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Scheduling Type</Label>
              <Select value={formData.schedulingType} onValueChange={handleSchedulingTypeChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select scheduling type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="batch">Batch</SelectItem>
                  <SelectItem value="department">Department</SelectItem>
                  <SelectItem value="specific">Specific Students</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.schedulingType === 'batch' && (
              <div className="space-y-2">
                <Label>Batches</Label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border rounded">
                  {batches.map((batch) => (
                    <div key={batch._id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`batch-${batch._id}`}
                        checked={formData.batches.includes(batch._id)}
                        onChange={() => toggleBatchSelection(batch._id)}
                        className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                      />
                      <label htmlFor={`batch-${batch._id}`} className="text-sm">
                        {batch.year}
                      </label>
                    </div>
                  ))}
                </div>
                {formData.batches.length === 0 && (
                  <p className="text-sm text-gray-500">Please select at least one batch</p>
                )}
              </div>
            )}

            {formData.schedulingType === 'department' && (
              <div className="space-y-2">
                <Label>Department</Label>
                <Select
                  value={formData.department}
                  onValueChange={(value) => setFormData({ ...formData, department: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a department" />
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
            )}

            {formData.schedulingType === 'specific' && (
              <div className="space-y-2">
                <Label>Students</Label>
                <div className="max-h-40 overflow-y-auto p-2 border rounded">
                  {students.length > 0 ? (
                    students.map((student) => (
                      <div key={student._id} className="flex items-center space-x-2 py-1">
                        <input
                          type="checkbox"
                          id={`student-${student._id}`}
                          checked={formData.specificStudents.includes(student._id)}
                          onChange={() => toggleStudentSelection(student._id)}
                          className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                        />
                        <label htmlFor={`student-${student._id}`} className="text-sm">
                          {student.name} ({student.email})
                        </label>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No students available</p>
                  )}
                </div>
                {formData.specificStudents.length === 0 && (
                  <p className="text-sm text-gray-500">Please select at least one student</p>
                )}
              </div>
            )}

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                onClick={handleSubmit}
                disabled={
                  isSubmitting ||
                  (formData.schedulingType === 'batch' && formData.batches.length === 0) ||
                  (formData.schedulingType === 'department' && !formData.department) ||
                  (formData.schedulingType === 'specific' && formData.specificStudents.length === 0)
                }
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Scheduling...
                  </>
                ) : (
                  'Schedule Video'
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ScheduleClassDialog;