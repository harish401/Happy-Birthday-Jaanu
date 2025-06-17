import React, { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ManageQuestions from './Exams/ManageQuestion';
import ManageQuestionPapers from './Exams/ManageQuestionPapers';
import ManageExamSchedules from './Exams/ManageExamSchedules';
import { Card } from '@/components/ui/card';
import { BookOpen, FileText, Calendar } from 'lucide-react';

const Exams = () => {
  const [activeTab, setActiveTab] = useState('questions');

  return (
    <MainLayout requiredRole="admin">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-1">Exams Management</h1>
        <p className="text-muted-foreground">
          Create and organize questions, question papers, and schedule exams
        </p>
      </div>

      <Card className="border-none shadow-sm">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 p-1 bg-muted/30">
            <TabsTrigger value="questions" className="flex items-center gap-2 py-3">
              <BookOpen className="h-4 w-4" />
              <span>Questions</span>
            </TabsTrigger>
            <TabsTrigger value="papers" className="flex items-center gap-2 py-3">
              <FileText className="h-4 w-4" />
              <span>Question Papers</span>
            </TabsTrigger>
            <TabsTrigger value="schedules" className="flex items-center gap-2 py-3">
              <Calendar className="h-4 w-4" />
              <span>Exam Schedules</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="questions" className="mt-0 pt-2">
            <ManageQuestions />
          </TabsContent>
          <TabsContent value="papers" className="mt-0 pt-2">
            <ManageQuestionPapers />
          </TabsContent>
          <TabsContent value="schedules" className="mt-0 pt-2">
            <ManageExamSchedules />
          </TabsContent>
        </Tabs>
      </Card>
    </MainLayout>
  );
};

export default Exams;