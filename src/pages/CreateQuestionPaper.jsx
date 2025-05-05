import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import examService from '@/lib/examService';
import departmentService from '@/lib/departmentService';

const CreateQuestionPaper = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    title: '',
    questionIds: [],
    duration: 60,
    departmentId: '',
    batchIds: [],
  });
  const [departments, setDepartments] = useState([]);
  const [batches, setBatches] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [selectedQuestionId, setSelectedQuestionId] = useState('');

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

    const fetchQuestions = async () => {
      try {
        // Assume an API to get all questions
        const mockQuestions = [
          { _id: 'mockQuestionId1', text: 'The anticoagulant of choice for most routine coagulation studies is' },
        ];
        setQuestions(mockQuestions);
      } catch (error) {
        console.error('Failed to fetch questions:', error);
        toast({
          title: 'Error',
          description: 'Failed to load questions',
          variant: 'destructive',
        });
      }
    };

    fetchDepartments();
    fetchQuestions();
  }, [toast]);

  useEffect(() => {
    const fetchBatches = async () => {
      if (formData.departmentId) {
        try {
          const data = await departmentService.getBatches(formData.departmentId);
          setBatches(data);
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
  }, [formData.departmentId, toast]);

  const handleAddQuestion = () => {
    if (selectedQuestionId && !formData.questionIds.includes(selectedQuestionId)) {
      setFormData({ ...formData, questionIds: [...formData.questionIds, selectedQuestionId] });
      setSelectedQuestionId('');
    }
  };

  const handleBatchToggle = (batchId) => {
    setFormData((prev) => {
      const batchIds = prev.batchIds.includes(batchId)
        ? prev.batchIds.filter((id) => id !== batchId)
        : [...prev.batchIds, batchId];
      return { ...prev, batchIds };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await examService.createQuestionPaper(formData);
      toast({
        title: 'Success',
        description: 'Question paper created successfully',
      });
      navigate('/exams');
      return response._id;
    } catch (error) {
      console.error('Failed to create question paper:', error);
      toast({
        title: 'Error',
        description: 'Failed to create question paper',
        variant: 'destructive',
      });
    }
  };

  return (
    <MainLayout requiredRole="admin">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-1">Create Question Paper</h1>
        <p className="text-muted-foreground">Create a new question paper for exams.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New Question Paper</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter question paper title"
                required
              />
            </div>

            <div>
              <Label htmlFor="departmentId">Department</Label>
              <select
                id="departmentId"
                value={formData.departmentId}
                onChange={(e) => setFormData({ ...formData, departmentId: e.target.value, batchIds: [] })}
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
              <Label>Batches</Label>
              <div className="space-y-2">
                {batches.map((batch) => (
                  <div key={batch._id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`batch-${batch._id}`}
                      checked={formData.batchIds.includes(batch._id)}
                      onChange={() => handleBatchToggle(batch._id)}
                    />
                    <Label htmlFor={`batch-${batch._id}`}>{batch.name}</Label>
                  </div>
                ))}
                {batches.length === 0 && (
                  <p className="text-sm text-muted-foreground">No batches available</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                placeholder="Enter duration"
                required
              />
            </div>

            <div>
              <Label htmlFor="questions">Add Question</Label>
              <select
                id="questions"
                value={selectedQuestionId}
                onChange={(e) => setSelectedQuestionId(e.target.value)}
                className="w-full border rounded-md p-2"
              >
                <option value="">Select a question</option>
                {questions.map((q) => (
                  <option key={q._id} value={q._id}>
                    {q.text}
                  </option>
                ))}
              </select>
              <Button type="button" onClick={handleAddQuestion} className="mt-2">
                Add Question
              </Button>
              <ul className="mt-2">
                {formData.questionIds.map((id) => (
                  <li key={id} className="text-sm">
                    {questions.find((q) => q._id === id)?.text}
                  </li>
                ))}
              </ul>
            </div>

            <Button type="submit">Create Question Paper</Button>
          </form>
        </CardContent>
      </Card>
    </MainLayout>
  );
};

export default CreateQuestionPaper;