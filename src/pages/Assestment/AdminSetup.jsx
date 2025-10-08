import React, { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/use-toast';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Loader2,
  Plus,
  Trash,
  Save,
  Pencil,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import api from '@/lib/assestmentService'; // Assuming api is exported

export default function AdminAssessmentSetup() {
  const { toast } = useToast();
  const [sections, setSections] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [forms, setForms] = useState({ pre: null, post: null });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('sections');
  const [newSection, setNewSection] = useState({ key: '', title: '', order: '' });
  const [newQuestion, setNewQuestion] = useState({
    sectionKey: '',
    order: '',
    text: '',
    options: [{ key: 'a', text: '', score: '' }, { key: 'b', text: '', score: '' }],
  });
  const [editSectionIdx, setEditSectionIdx] = useState(-1);
  const [editQuestionIdx, setEditQuestionIdx] = useState(-1);

  // Fetch existing assessment data
  useEffect(() => {
    fetchAssessmentData();
  }, []);

  const fetchAssessmentData = async () => {
    setLoading(true);
    try {
      // Hypothetical GET endpoint to fetch current assessment config
      const response = await api.get('/assessments/admin/config');
      const { sections: fetchedSections, questions: fetchedQuestions, forms: fetchedForms } = response.data || {};
      setSections(fetchedSections || []);
      setQuestions(fetchedQuestions || []);
      setForms(fetchedForms || { pre: null, post: null });
    } catch (error) {
      console.error('Error fetching assessment data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load assessment data. Using default state.',
        variant: 'destructive',
      });
      setSections([
        { key: 'decision_making', title: 'Decision Making & Critical Thinking', order: 1 },
        { key: 'confidence_grooming', title: 'Confidence, Grooming & Styling', order: 2 },
        { key: 'financial_literacy', title: 'Financial Literacy', order: 3 },
        { key: 'time_management', title: 'Time Management', order: 4 },
        { key: 'stress_management', title: 'Stress Management', order: 5 },
      ]);
      setForms({ pre: '68dbd69e98c4b0606e489408', post: '68dbd69e98c4b0606e489409' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddSection = () => {
    if (newSection.key && newSection.title && newSection.order) {
      setSections([...sections, { ...newSection, order: parseInt(newSection.order) }]);
      setNewSection({ key: '', title: '', order: '' });
    }
  };

  const handleEditSection = (index) => {
    setEditSectionIdx(index);
    setNewSection({ ...sections[index] });
  };

  const handleSaveSection = () => {
    if (editSectionIdx >= 0 && newSection.key && newSection.title && newSection.order) {
      const updatedSections = [...sections];
      updatedSections[editSectionIdx] = { ...newSection, order: parseInt(newSection.order) };
      setSections(updatedSections);
      setEditSectionIdx(-1);
      setNewSection({ key: '', title: '', order: '' });
    }
  };

  const handleDeleteSection = (index) => {
    setSections(sections.filter((_, i) => i !== index));
  };

  const handleAddOption = (question) => {
    const updatedQuestions = [...questions];
    const qIdx = updatedQuestions.indexOf(question);
    updatedQuestions[qIdx].options.push({ key: String.fromCharCode(97 + updatedQuestions[qIdx].options.length), text: '', score: '' });
    setQuestions(updatedQuestions);
  };

  const handleAddQuestion = () => {
    if (newQuestion.sectionKey && newQuestion.order && newQuestion.text && newQuestion.options.every(opt => opt.text && opt.score)) {
      setQuestions([...questions, { ...newQuestion, order: parseInt(newQuestion.order) }]);
      setNewQuestion({
        sectionKey: '',
        order: '',
        text: '',
        options: [{ key: 'a', text: '', score: '' }, { key: 'b', text: '', score: '' }],
      });
    }
  };

  const handleEditQuestion = (index) => {
    setEditQuestionIdx(index);
    setNewQuestion({ ...questions[index] });
  };

  const handleSaveQuestion = () => {
    if (editQuestionIdx >= 0 && newQuestion.sectionKey && newQuestion.order && newQuestion.text && newQuestion.options.every(opt => opt.text && opt.score)) {
      const updatedQuestions = [...questions];
      updatedQuestions[editQuestionIdx] = { ...newQuestion, order: parseInt(newQuestion.order) };
      setQuestions(updatedQuestions);
      setEditQuestionIdx(-1);
      setNewQuestion({
        sectionKey: '',
        order: '',
        text: '',
        options: [{ key: 'a', text: '', score: '' }, { key: 'b', text: '', score: '' }],
      });
    }
  };

  const handleDeleteQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = {
        sections,
        questions,
        forms: {
          pre: forms.pre || { version: 1, title: 'Soft Skills Pre Assessment' },
          post: forms.post || { version: 1, title: 'Soft Skills Post Assessment' },
        },
      };
  
      await api.post('/assessments/admin/seed-bulk', payload, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
  
      toast({
        title: 'Success',
        description: 'Assessment data seeded successfully',
      });
  
      fetchAssessmentData(); // Refresh data after submission
    } catch (error) {
      console.error('Error submitting assessment data:', error);
      toast({
        title: 'Error',
        description: 'Failed to seed assessment data',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <MainLayout>
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Assessment Setup</h1>
        <p className="text-muted-foreground">Configure sections, questions, and forms for assessments</p>

        <Card>
          <CardHeader>
            <CardTitle>Assessment Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList>
                <TabsTrigger value="sections">Sections</TabsTrigger>
                <TabsTrigger value="questions">Questions</TabsTrigger>
                <TabsTrigger value="forms">Forms</TabsTrigger>
              </TabsList>

              <TabsContent value="sections">
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Key"
                      value={newSection.key}
                      onChange={(e) => setNewSection({ ...newSection, key: e.target.value })}
                    />
                    <Input
                      placeholder="Title"
                      value={newSection.title}
                      onChange={(e) => setNewSection({ ...newSection, title: e.target.value })}
                    />
                    <Input
                      type="number"
                      placeholder="Order"
                      value={newSection.order}
                      onChange={(e) => setNewSection({ ...newSection, order: e.target.value })}
                    />
                    {editSectionIdx >= 0 ? (
                      <Button onClick={handleSaveSection} disabled={loading}>
                        <Save className="h-4 w-4 mr-2" /> Save
                      </Button>
                    ) : (
                      <Button onClick={handleAddSection} disabled={loading}>
                        <Plus className="h-4 w-4 mr-2" /> Add Section
                      </Button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {sections.map((section, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-accent rounded">
                        <span>{section.title} (Order: {section.order})</span>
                        <Button variant="ghost" size="sm" onClick={() => handleEditSection(index)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteSection(index)}>
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="questions">
                <div className="space-y-4">
                  <div className="flex flex-col gap-2">
                    <Select onValueChange={(value) => setNewQuestion({ ...newQuestion, sectionKey: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Section" />
                      </SelectTrigger>
                      <SelectContent>
                        {sections.map((section) => (
                          <SelectItem key={section.key} value={section.key}>
                            {section.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="Order"
                      value={newQuestion.order}
                      onChange={(e) => setNewQuestion({ ...newQuestion, order: e.target.value })}
                    />
                    <Input
                      placeholder="Question Text"
                      value={newQuestion.text}
                      onChange={(e) => setNewQuestion({ ...newQuestion, text: e.target.value })}
                    />
                    {newQuestion.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex gap-2">
                        <Input
                          placeholder={`Option ${opt.key} Text`}
                          value={opt.text}
                          onChange={(e) => {
                            const updatedOptions = [...newQuestion.options];
                            updatedOptions[optIdx].text = e.target.value;
                            setNewQuestion({ ...newQuestion, options: updatedOptions });
                          }}
                        />
                        <Input
                          type="number"
                          placeholder="Score"
                          value={opt.score}
                          onChange={(e) => {
                            const updatedOptions = [...newQuestion.options];
                            updatedOptions[optIdx].score = e.target.value;
                            setNewQuestion({ ...newQuestion, options: updatedOptions });
                          }}
                        />
                        {optIdx >= 2 && (
                          <Button variant="ghost" size="sm" onClick={() => {
                            const updatedOptions = newQuestion.options.filter((_, i) => i !== optIdx);
                            setNewQuestion({ ...newQuestion, options: updatedOptions });
                          }}>
                            <Trash className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button onClick={() => handleAddOption(newQuestion)} disabled={loading}>
                      <Plus className="h-4 w-4 mr-2" /> Add Option
                    </Button>
                    {editQuestionIdx >= 0 ? (
                      <Button onClick={handleSaveQuestion} disabled={loading}>
                        <Save className="h-4 w-4 mr-2" /> Save Question
                      </Button>
                    ) : (
                      <Button onClick={handleAddQuestion} disabled={loading}>
                        <Plus className="h-4 w-4 mr-2" /> Add Question
                      </Button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {questions.map((question, index) => (
                      <div key={index} className="flex flex-col gap-2 p-2 bg-accent rounded">
                        <span>{question.text} (Section: {question.sectionKey}, Order: {question.order})</span>
                        <div className="ml-4">
                          {question.options.map((opt) => (
                            <div key={opt.key} className="flex gap-2">
                              <span>{opt.key}: {opt.text} (Score: {opt.score})</span>
                            </div>
                          ))}
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => handleEditQuestion(index)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteQuestion(index)}>
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="forms">
                <div className="space-y-4">
                  <div className="flex flex-col gap-2">
                    <Input
                      placeholder="Pre-Assessment Form ID"
                      value={forms.pre || ''}
                      onChange={(e) => setForms({ ...forms, pre: e.target.value })}
                    />
                    <Input
                      placeholder="Post-Assessment Form ID"
                      value={forms.post || ''}
                      onChange={(e) => setForms({ ...forms, post: e.target.value })}
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <Button onClick={handleSubmit} className="mt-4" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save & Seed
            </Button>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}