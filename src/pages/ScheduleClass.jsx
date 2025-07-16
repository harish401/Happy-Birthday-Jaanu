// ScheduleClassDialog.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Loader2, Search, X, Building2, Users, GraduationCap } from 'lucide-react';

// NEW: Import Sheet components instead of Dialog
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetTrigger, // Keep if you trigger it from a button
} from '@/components/ui/sheet';

import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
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
import { cn } from '@/lib/utils';

const ScheduleClassDialog = ({ open, onOpenChange, classroomId, video, onScheduled }) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [schedulingType, setSchedulingType] = useState('all');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [calendarOpen, setCalendarOpen] = useState({ start: false, end: false });
  
  // Data for selection
  const [batches, setBatches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [allStudents, setAllStudents] = useState([]); // Store all students for filtering
  
  // Selected values
  const [selectedBatches, setSelectedBatches] = useState([]);
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  
  // New states for specific student selection
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterBatch, setFilterBatch] = useState('');
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  
  const [accessRestrictionsEnabled, setAccessRestrictionsEnabled] = useState(false);
  const [maxAccessCount, setMaxAccessCount] = useState(2);
  const [lengthLockEnabled, setLengthLockEnabled] = useState(false);
  const [minimumViewPercentage, setMinimumViewPercentage] = useState(80);
  const [repeatViewsAllowed, setRepeatViewsAllowed] = useState(2);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const scheduleData = {
        videoId: video.videoId,
        title: video.title,
        startDate: getISODateWithIndianTime(startDate),
        endDate: getISODateWithIndianTime(endDate),
        schedulingType,
        batches: schedulingType === 'batch' ? selectedBatches : undefined,
        departments: schedulingType === 'department' ? selectedDepartments : undefined,
        specificStudents: schedulingType === 'specific' ? selectedStudents : undefined,
        maxAccessCount: accessRestrictionsEnabled ? maxAccessCount : undefined,
        lengthLockEnabled: accessRestrictionsEnabled ? lengthLockEnabled : undefined,
        minimumViewPercentage: accessRestrictionsEnabled && lengthLockEnabled ? minimumViewPercentage : undefined,
        repeatViewsAllowed: accessRestrictionsEnabled ? repeatViewsAllowed : undefined,
      };
      
      const response = await classroomService.scheduleVideoClass(classroomId, video.videoId, scheduleData);
      
      toast({ title: 'Success', description: 'Class scheduled successfully!' });
      
      if (onScheduled) onScheduled(response);
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to schedule class:', error);
      toast({ title: 'Error', description: error.response?.data?.message || 'Failed to schedule class', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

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
        setAllStudents(studentsRes);
      } catch (error) {
        console.error('Failed to fetch data:', error);
        toast({ title: 'Error', description: 'Failed to load scheduling options', variant: 'destructive' });
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, [open, toast]);

  useEffect(() => {
    if (schedulingType !== 'specific') {
      setFilterDepartment('');
      setFilterBatch('');
      setStudentSearchTerm('');
      setSelectedStudents([]);
    }
  }, [schedulingType]);

  const filteredStudents = useMemo(() => {
    if (schedulingType !== 'specific') return [];
    let filtered = allStudents;
    if (filterDepartment) {
      filtered = filtered.filter(s => s.department?._id === filterDepartment || s.departmentId === filterDepartment);
    }
    if (filterBatch) {
      filtered = filtered.filter(s => s.batch?._id === filterBatch || s.batchId === filterBatch);
    }
    if (studentSearchTerm.trim()) {
      const search = studentSearchTerm.toLowerCase();
      filtered = filtered.filter(s => 
        s.name?.toLowerCase().includes(search) ||
        s.email?.toLowerCase().includes(search) ||
        s.rollNumber?.toLowerCase().includes(search) ||
        s.studentId?.toLowerCase().includes(search)
      );
    }
    return filtered.map(s => ({ value: s._id, label: `${s.name} (${s.rollNumber || s.studentId || 'N/A'})` }));
  }, [allStudents, filterDepartment, filterBatch, studentSearchTerm, schedulingType]);

  const getISODateWithIndianTime = (date) => {
    return new Date(date).toISOString();
  };

  const renderSchedulingOptions = () => {
    switch (schedulingType) {
      case 'batch':
        return ( <div className="space-y-2"> <Label>Select Batches</Label> <MultiSelect options={batches} selected={selectedBatches} onChange={setSelectedBatches} placeholder="Select batches..." disabled={loadingData} /> </div> );
      case 'department':
        return ( <div className="space-y-2"> <Label>Select Departments</Label> <MultiSelect options={departments} selected={selectedDepartments} onChange={setSelectedDepartments} placeholder="Select departments..." disabled={loadingData} /> </div> );
      case 'specific':
        return (
          <div className="space-y-6 rounded-md border p-4">
            <h4 className="font-medium text-lg mb-2">Filter Students</h4>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="dept-filter" className="flex items-center gap-2"><Building2 className="h-4 w-4 text-gray-500" />1. Select Department</Label>
                <Select value={filterDepartment} onValueChange={(v) => { setFilterDepartment(v); setFilterBatch(''); setSelectedStudents([]); }}>
                  <SelectTrigger id="dept-filter"><SelectValue placeholder="Select department" /></SelectTrigger>
                  <SelectContent>{departments.map(d => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="batch-filter" className="flex items-center gap-2"><Users className="h-4 w-4 text-gray-500" />2. Select Batch</Label>
                <Select value={filterBatch} onValueChange={(v) => { setFilterBatch(v); setSelectedStudents([]); }} disabled={!filterDepartment}>
                  <SelectTrigger id="batch-filter"><SelectValue placeholder={filterDepartment ? "Select batch" : "Select department first"} /></SelectTrigger>
                  <SelectContent>{batches.map(b => <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="student-search" className="flex items-center gap-2"><Search className="h-4 w-4 text-gray-500" />3. Search Students</Label>
                <div className="relative">
                  <Input id="student-search" placeholder="Search by name, email, or ID..." value={studentSearchTerm} onChange={(e) => setStudentSearchTerm(e.target.value)} disabled={!filterBatch} className="pl-9" />
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  {studentSearchTerm && <Button type="button" variant="ghost" size="sm" className="absolute right-1 top-1 h-7 w-7 p-0" onClick={() => setStudentSearchTerm('')}><X className="h-4 w-4" /></Button>}
                </div>
                {filterBatch && <p className="text-xs text-gray-500 pt-1">{filteredStudents.length} student{filteredStudents.length !== 1 ? 's' : ''} found</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="student-select" className="flex items-center gap-2"><GraduationCap className="h-4 w-4 text-gray-500" />4. Select Students</Label>
                <MultiSelect id="student-select" options={filteredStudents} selected={selectedStudents} onChange={setSelectedStudents} placeholder={!filterBatch ? "Select batch first" : filteredStudents.length === 0 ? "No students found" : "Select students..."} disabled={!filterBatch || loadingData} />
              </div>
            </div>
          </div>
        );
      default:
        return ( <div className="text-sm text-gray-500 p-4 bg-gray-50 rounded-md">This class will be available to all students in the classroom.</div> );
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="sm:max-w-2xl w-full flex flex-col">
        <SheetHeader className="flex-shrink-0">
          <SheetTitle className="text-2xl">Schedule Class</SheetTitle>
          <SheetDescription>
            Set access and timing for video: <span className="font-medium text-primary">{video?.title}</span>
          </SheetDescription>
        </SheetHeader>
        
        <div className="flex-1 overflow-y-auto pr-6 -mr-6 py-4">
          <form id="schedule-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label>Access Type</Label>
              <Select value={schedulingType} onValueChange={setSchedulingType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All Students</SelectItem><SelectItem value="batch">Specific Batches</SelectItem><SelectItem value="department">Specific Departments</SelectItem><SelectItem value="specific">Specific Students</SelectItem></SelectContent></Select>
            </div>
            
            {renderSchedulingOptions()}

            <div className="space-y-2">
              <Label>Start Date</Label>
              <div className="flex gap-2">
                <Popover open={calendarOpen.start} onOpenChange={(o) => setCalendarOpen(p => ({...p, start: o}))}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !startDate && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, 'PP') : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar 
                      mode="single" 
                      selected={startDate} 
                      onSelect={(d) => {
                        setStartDate(d || new Date());
                        setCalendarOpen(p => ({...p, start: false}));
                      }} 
                      initialFocus 
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>End Date</Label>
              <div className="flex gap-2">
                <Popover open={calendarOpen.end} onOpenChange={(o) => setCalendarOpen(p => ({...p, end: o}))}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !endDate && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, 'PP') : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar 
                      mode="single" 
                      selected={endDate} 
                      onSelect={(d) => {
                        setEndDate(d || new Date());
                        setCalendarOpen(p => ({...p, end: false}));
                      }} 
                      initialFocus 
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="space-y-4 rounded-md border p-4">
              <div className="flex items-center space-x-2"><input type="checkbox" id="access-restrictions" checked={accessRestrictionsEnabled} onChange={(e) => setAccessRestrictionsEnabled(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" /><Label htmlFor="access-restrictions" className="font-medium">Enable Viewing Restrictions</Label></div>
              {accessRestrictionsEnabled && (
                <div className="space-y-4 pl-6 border-l-2 ml-2">
                  <div className="space-y-2"><Label>Maximum Access Count: {maxAccessCount}</Label><Input type="range" min="1" max="10" value={maxAccessCount} onChange={(e) => setMaxAccessCount(Number(e.target.value))} /></div>
                  <div className="flex items-center space-x-2"><input type="checkbox" id="length-lock" checked={lengthLockEnabled} onChange={(e) => setLengthLockEnabled(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" /><Label htmlFor="length-lock">Enable Length-Based Lock</Label></div>
                  {lengthLockEnabled && (
                    <div className="space-y-4 pl-6 border-l-2 ml-2">
                      <div className="space-y-2"><Label>Minimum Watch Percentage: {minimumViewPercentage}%</Label><Input type="range" min="50" max="100" step="5" value={minimumViewPercentage} onChange={(e) => setMinimumViewPercentage(Number(e.target.value))} /></div>
                      <div className="space-y-2"><Label>Maximum Repeat Views: {repeatViewsAllowed}</Label><Input type="range" min="1" max="5" value={repeatViewsAllowed} onChange={(e) => setRepeatViewsAllowed(Number(e.target.value))} /></div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </form>
        </div>

        <SheetFooter className="flex-shrink-0 pt-4 border-t">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>Cancel</Button>
          <Button type="submit" form="schedule-form" className="bg-primary hover:bg-primary/90" disabled={isSubmitting || loadingData}>
            {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Scheduling...</> : 'Schedule Class'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default ScheduleClassDialog;
