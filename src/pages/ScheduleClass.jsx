// ScheduleClassDialog.jsx
import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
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
import { Loader2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';

import classroomService from '@/lib/classroomService';
import { useToast } from '@/components/ui/use-toast';
import MultiSelect from '@/components/ui/multiselect';

const ScheduleClassDialog = ({ open, onOpenChange, classroomId, video, onScheduled }) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [schedulingType, setSchedulingType] = useState('all');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date(new Date().getTime() + 30 * 60000));
  const [startTime, setStartTime] = useState('12:00');
  const [endTime, setEndTime] = useState('12:30');
  const [calendarOpen, setCalendarOpen] = useState({ start: false, end: false });
  
  // Data for selection
  const [batches, setBatches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [students, setStudents] = useState([]);
  
  // Selected values
  const [selectedBatches, setSelectedBatches] = useState([]);
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);

  // Fetch data on dialog open
  useEffect(() => {
    const fetchData = async () => {
      if (!open) return;
      
      try {
        setLoadingData(true);
        const [batchesRes, departmentsRes, studentsRes] = await Promise.all([
          classroomService.getBatches(),
          classroomService.getDepartments(),
          classroomService.getStudents()
        ]);
        
        setBatches(batchesRes.map(b => ({ value: b._id, label: b.year })));
        setDepartments(departmentsRes.map(d => ({ value: d._id, label: d.name })));
        setStudents(studentsRes.map(s => ({ 
          value: s._id, 
          label: `${s.name} (${s.rollNumber})` 
        })));
      } catch (error) {
        console.error('Failed to fetch data:', error);
        toast({
          title: 'Error',
          description: 'Failed to load scheduling options',
          variant: 'destructive',
        });
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, [open]);

  // Convert to ISO string with Indian timezone offset
  const getISODateWithIndianTime = (date, timeString) => {
    const [hours, minutes] = timeString.split(':').map(Number);
    const newDate = new Date(date);
    newDate.setHours(hours, minutes, 0, 0);
    return newDate.toISOString();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const scheduleData = {
        videoId: video.videoId,
        title: video.title,
        startDate: getISODateWithIndianTime(startDate, startTime),
        endDate: getISODateWithIndianTime(endDate, endTime),
        schedulingType,
        batches: schedulingType === 'batch' ? selectedBatches : undefined,
        departments: schedulingType === 'department' ? selectedDepartments : undefined,
        specificStudents: schedulingType === 'specific' ? selectedStudents : undefined
      };
      
      const response = await classroomService.scheduleVideoClass(
        classroomId, 
        video.videoId, 
        scheduleData
      );
      
      toast({
        title: 'Success',
        description: 'Class scheduled successfully!',
      });
      
      if (onScheduled) onScheduled(response);
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to schedule class:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to schedule class',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderSchedulingOptions = () => {
    switch (schedulingType) {
      case 'batch':
        return (
          <div className="space-y-2">
            <Label>Select Batches</Label>
            <MultiSelect
              options={batches}
              selected={selectedBatches}
              onChange={setSelectedBatches}
              placeholder="Select batches..."
              disabled={loadingData}
            />
          </div>
        );
      
      case 'department':
        return (
          <div className="space-y-2">
            <Label>Select Departments</Label>
            <MultiSelect
              options={departments}
              selected={selectedDepartments}
              onChange={setSelectedDepartments}
              placeholder="Select departments..."
              disabled={loadingData}
            />
          </div>
        );
      
      case 'specific':
        return (
          <div className="space-y-2">
            <Label>Select Students</Label>
            <MultiSelect
              options={students}
              selected={selectedStudents}
              onChange={setSelectedStudents}
              placeholder="Select students..."
              disabled={loadingData}
            />
          </div>
        );
      
      default:
        return (
          <div className="text-sm text-gray-500 italic">
            This class will be available to all students
          </div>
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Schedule Live Class</DialogTitle>
          <DialogDescription>
            Set access and timing for "{video?.title}"
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-2">
            {/* Scheduling Type */}
            <div className="space-y-2">
              <Label>Access Type</Label>
              <Select 
                value={schedulingType} 
                onValueChange={setSchedulingType}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select access type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Students</SelectItem>
                  <SelectItem value="batch">Specific Batches</SelectItem>
                  <SelectItem value="department">Specific Departments</SelectItem>
                  <SelectItem value="specific">Specific Students</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Dynamic Scheduling Options */}
            {renderSchedulingOptions()}

            {/* Start Date and Time */}
            <div className="space-y-2">
              <Label>Start Date and Time (Indian Time)</Label>
              <div className="flex gap-2">
                <Popover open={calendarOpen.start} onOpenChange={(open) => setCalendarOpen({ ...calendarOpen, start: open })}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      {format(startDate, 'PP')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={(date) => {
                        setStartDate(date || new Date());
                        setCalendarOpen({ ...calendarOpen, start: false });
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-24"
                />
              </div>
            </div>
            
            {/* End Date and Time */}
            <div className="space-y-2">
              <Label>End Date and Time (Indian Time)</Label>
              <div className="flex gap-2">
                <Popover open={calendarOpen.end} onOpenChange={(open) => setCalendarOpen({ ...calendarOpen, end: open })}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      {format(endDate, 'PP')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={(date) => {
                        setEndDate(date || new Date());
                        setCalendarOpen({ ...calendarOpen, end: false });
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <Input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-24"
                />
              </div>
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-primary-600 hover:bg-primary-700 text-white"
              disabled={isSubmitting || loadingData}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Scheduling...
                </>
              ) : (
                'Schedule Class'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ScheduleClassDialog;