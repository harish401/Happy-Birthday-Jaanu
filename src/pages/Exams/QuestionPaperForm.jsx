import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import batchService from '@/lib/batchService';

const QuestionPaperForm = ({ departmentId, questions, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    title: '',
    questions: [],
    duration: '',
    batch: '',
  });
  const [batches, setBatches] = useState([]);

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const data = await batchService.getAll(departmentId);
        setBatches(data);
      } catch (error) {
        toast.error('Failed to load batches');
        console.error(error);
      }
    };
    fetchBatches();
  }, [departmentId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleQuestionToggle = (questionId) => {
    setFormData((prev) => ({
      ...prev,
      questions: prev.questions.includes(questionId)
        ? prev.questions.filter((id) => id !== questionId)
        : [...prev.questions, questionId],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.duration || !formData.batch || formData.questions.length === 0) {
      toast.error('Please fill all fields and select at least one question');
      return;
    }
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Create Question Paper</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Title</label>
            <Input
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="mt-1"
              placeholder="Enter question paper title"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Duration (minutes)</label>
            <Input
              name="duration"
              type="number"
              value={formData.duration}
              onChange={handleChange}
              className="mt-1"
              placeholder="Enter duration"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Batch</label>
            <Select
              onValueChange={(value) => setFormData({ ...formData, batch: value })}
              value={formData.batch}
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select Batch" />
              </SelectTrigger>
              <SelectContent>
                {batches.map((batch) => (
                  <SelectItem key={batch._id} value={batch._id}>
                    {batch.year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Questions</label>
            <div className="mt-2 max-h-60 overflow-y-auto border rounded-md p-2">
              {questions.length === 0 ? (
                <p className="text-gray-500">No questions available</p>
              ) : (
                questions.map((q) => (
                  <div key={q._id} className="flex items-center gap-2 py-1">
                    <input
                      type="checkbox"
                      checked={formData.questions.includes(q._id)}
                      onChange={() => handleQuestionToggle(q._id)}
                      className="h-4 w-4"
                    />
                    <span>{q.questionText}</span>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary-dark">
              Create
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuestionPaperForm;