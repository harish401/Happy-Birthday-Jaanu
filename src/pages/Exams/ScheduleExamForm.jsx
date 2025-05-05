import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

const ScheduleExamForm = ({ questionPapers, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    questionPaper: '',
    startTime: '',
    duration: '',
    assignedBatch: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.questionPaper || !formData.startTime || !formData.duration || !formData.assignedBatch) {
      toast.error('Please fill all fields');
      return;
    }
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Schedule Exam</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Question Paper</label>
            <Select
              onValueChange={(value) => setFormData({ ...formData, questionPaper: value })}
              value={formData.questionPaper}
            >
              <SelectTrigger className="mt-1">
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
            <label className="block text-sm font-medium text-gray-700">Start Time</label>
            <Input
              name="startTime"
              type="datetime-local"
              value={formData.startTime}
              onChange={handleChange}
              className="mt-1"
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
            <Input
              name="assignedBatch"
              value={formData.assignedBatch}
              onChange={handleChange}
              className="mt-1"
              placeholder="Enter batch ID"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary-dark">
              Schedule
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleExamForm;