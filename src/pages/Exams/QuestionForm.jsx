import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

const QuestionForm = ({ departmentId, question, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    questionText: question?.questionText || '',
    options: question?.options || ['', '', '', ''],
    correctAnswer: question?.correctAnswer || '',
  });

  const handleChange = (e, index) => {
    const { name, value } = e.target;
    if (name === 'options') {
      const newOptions = [...formData.options];
      newOptions[index] = value;
      setFormData({ ...formData, options: newOptions });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.questionText || formData.options.some((opt) => !opt) || !formData.correctAnswer) {
      toast.error('Please fill all fields');
      return;
    }
    if (!formData.options.includes(formData.correctAnswer)) {
      toast.error('Correct answer must be one of the options');
      return;
    }
    onSubmit({ ...formData, department: departmentId });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">
            {question ? 'Edit Question' : 'Add Question'}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Question Text
            </label>
            <Input
              name="questionText"
              value={formData.questionText}
              onChange={(e) => handleChange(e)}
              className="mt-1"
              placeholder="Enter question text"
            />
          </div>
          {[0, 1, 2, 3].map((index) => (
            <div key={index}>
              <label className="block text-sm font-medium text-gray-700">
                Option {index + 1}
              </label>
              <Input
                name="options"
                value={formData.options[index]}
                onChange={(e) => handleChange(e, index)}
                className="mt-1"
                placeholder={`Option ${index + 1}`}
              />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Correct Answer
            </label>
            <Input
              name="correctAnswer"
              value={formData.correctAnswer}
              onChange={(e) => handleChange(e)}
              className="mt-1"
              placeholder="Enter correct answer"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary-dark">
              {question ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuestionForm;