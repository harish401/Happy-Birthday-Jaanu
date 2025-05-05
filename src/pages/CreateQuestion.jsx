import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import examService from '@/lib/examService';

const CreateQuestion = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    text: '',
    options: [
      { text: '', optionId: 'a' },
      { text: '', optionId: 'b' },
      { text: '', optionId: 'c' },
    ],
    correctOptionId: '',
    departmentId: '68085e0e01b327a6bd9ad180', // Hardcoded for now
  });

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index].text = value;
    setFormData({ ...formData, options: newOptions });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await examService.createQuestion(formData);
      toast({
        title: 'Success',
        description: 'Question created successfully',
      });
      navigate('/exams');
      return response._id; // For chaining in future
    } catch (error) {
      console.error('Failed to create question:', error);
      toast({
        title: 'Error',
        description: 'Failed to create question',
        variant: 'destructive',
      });
    }
  };

  return (
    <MainLayout requiredRole="admin">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-1">Create Question</h1>
        <p className="text-muted-foreground">Add a new question for exams.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New Question</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="text">Question Text</Label>
              <Input
                id="text"
                value={formData.text}
                onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                placeholder="Enter question text"
                required
              />
            </div>

            {formData.options.map((option, index) => (
              <div key={option.optionId}>
                <Label htmlFor={`option-${option.optionId}`}>Option {option.optionId.toUpperCase()}</Label>
                <Input
                  id={`option-${option.optionId}`}
                  value={option.text}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  placeholder={`Enter option ${option.optionId.toUpperCase()}`}
                  required
                />
              </div>
            ))}

            <div>
              <Label htmlFor="correctOptionId">Correct Option</Label>
              <select
                id="correctOptionId"
                value={formData.correctOptionId}
                onChange={(e) => setFormData({ ...formData, correctOptionId: e.target.value })}
                className="w-full border rounded-md p-2"
                required
              >
                <option value="">Select correct option</option>
                {formData.options.map((option) => (
                  <option key={option.optionId} value={option.optionId}>
                    {option.optionId.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <Button type="submit">Create Question</Button>
          </form>
        </CardContent>
      </Card>
    </MainLayout>
  );
};

export default CreateQuestion;