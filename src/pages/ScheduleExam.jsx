import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronsUpDown } from 'lucide-react';
import examService from '@/lib/examService';
import departmentService from '@/lib/departmentService';
import { cn } from '@/lib/utils';

const ScheduleExam = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    questionPaperId: '',
    startTime: '',
    endTime: '',
    allowedStudentIds: [],
    allowedBatchIds: [],
  });
  const [departments, setDepartments] = useState([]);
  const [departmentId, setDepartmentId] = useState('');
  const [questionPapers, setQuestionPapers] = useState([]);
  const [batches, setBatches] = useState([]);
  const [questionPaperPage, setQuestionPaperPage] = useState(1);
  const [hasMorePapers, setHasMorePapers] = useState(false);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const data = await departmentService.getAll();
        setDepartments(data);
      } catch (error) {
        console.error('Failed to fetch departments:', error);
        toast({
          title: 'Error',
          description: 'Failed to load departments',
          variant: 'destructive',
        });
      }
    };
    fetchDepartments();
  }, [toast]);

  useEffect(() => {
    const fetchQuestionPapers = async () => {
      if (departmentId) {
        try {
          const { questionPapers: fetchedPapers, total, limit } = await examService.getAllQuestionPapers({
            departmentId,
            page: questionPaperPage,
            limit: 10,
          });
          setQuestionPapers((prev) =>
            questionPaperPage === 1 ? fetchedPapers : [...prev, ...fetchedPapers],
          );
          setHasMorePapers(questionPaperPage * limit < total);
        } catch (error) {
          console.error('Failed to fetch question papers:', error);
          toast({
            title: 'Error',
            description: 'Failed to load question papers',
            variant: 'destructive',
          });
        }
      } else {
        setQuestionPapers([]);
        setHasMorePapers(false);
      }
    };
    fetchQuestionPapers();
  }, [departmentId, questionPaperPage, toast]);

  useEffect(() => {
    const fetchBatches = async () => {
      const selectedPaper = questionPapers.find((paper) => paper._id === formData.questionPaperId);
      if (selectedPaper?.batches) {
        try {
          // Assume batches are already populated with _id and year
          setBatches(selectedPaper.batches);
        } catch (error) {
          console.error('Failed to fetch batches:', error);
          toast({
            title: 'Error',
            description: 'Failed to load batches',
            variant: 'destructive',
          });
        }
      } else {
        setBatches([]);
      }
    };
    fetchBatches();
  }, [formData.questionPaperId, questionPapers, toast]);

  const handleBatchToggle = (batchId) => {
    setFormData((prev) => {
      const allowedBatchIds = prev.allowedBatchIds.includes(batchId)
        ? prev.allowedBatchIds.filter((id) => id !== batchId)
        : [...prev.allowedBatchIds, batchId];
      return { ...prev, allowedBatchIds };
    });
  };

  const handleLoadMorePapers = () => {
    setQuestionPaperPage((prev) => prev + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await examService.scheduleExam(formData);
      toast({
        title: 'Success',
        description: 'Exam scheduled successfully. Students will be notified.',
      });
      navigate('/exams');
    } catch (error) {
      console.error('Failed to schedule exam:', error);
      toast({
        title: 'Error',
        description: 'Failed to schedule exam',
        variant: 'destructive',
      });
    }
  };

  const filteredPapers = questionPapers.filter((paper) =>
    paper.title.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <MainLayout requiredRole="admin">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-1">Schedule Exam</h1>
        <p className="text-muted-foreground">Schedule a new exam for students.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Schedule Exam</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="departmentId">Department</Label>
              <select
                id="departmentId"
                value={departmentId}
                onChange={(e) => {
                  setDepartmentId(e.target.value);
                  setFormData({ ...formData, questionPaperId: '', allowedBatchIds: [] });
                  setQuestionPapers([]);
                  setQuestionPaperPage(1);
                }}
                className="w-full border rounded-md p-2"
                required
              >
                <option value="">Select a department</option>
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="questionPaperId">Question Paper</Label>
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between"
                    disabled={!departmentId}
                  >
                    {formData.questionPaperId
                      ? questionPapers.find((paper) => paper._id === formData.questionPaperId)?.title
                      : 'Select a question paper'}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] p-0">
                  <Command>
                    <CommandInput
                      placeholder="Search question papers..."
                      value={search}
                      onValueChange={setSearch}
                    />
                    <CommandList>
                      <CommandEmpty>No question papers found.</CommandEmpty>
                      <CommandGroup>
                        {filteredPapers.map((paper) => (
                          <CommandItem
                            key={paper._id}
                            value={paper._id}
                            onSelect={() => {
                              setFormData({ ...formData, questionPaperId: paper._id, allowedBatchIds: [] });
                              setOpen(false);
                              setSearch('');
                            }}
                          >
                            <Check
                              className={cn(
                                'mr-2 h-4 w-4',
                                formData.questionPaperId === paper._id ? 'opacity-100' : 'opacity-0',
                              )}
                            />
                            {paper.title}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {hasMorePapers && (
                <Button
                  type="button"
                  onClick={handleLoadMorePapers}
                  className="mt-2"
                  variant="outline"
                >
                  Load More Papers
                </Button>
              )}
            </div>

            <div>
              <Label>Batches</Label>
              <div className="space-y-2">
                {batches.map((batch) => (
                  <div key={batch._id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`batch-${batch._id}`}
                      checked={formData.allowedBatchIds.includes(batch._id)}
                      onChange={() => handleBatchToggle(batch._id)}
                    />
                    <Label htmlFor={`batch-${batch._id}`}>{batch.year}</Label>
                  </div>
                ))}
                {batches.length === 0 && (
                  <p className="text-sm text-muted-foreground">No batches available</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="startTime">Start Time</Label>
              <Input
                id="startTime"
                type="datetime-local"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="endTime">End Time</Label>
              <Input
                id="endTime"
                type="datetime-local"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                required
              />
            </div>

            <Button type="submit" >
              Schedule Exam
            </Button>
          </form>
        </CardContent>
      </Card>
    </MainLayout>
  );
};

export default ScheduleExam;