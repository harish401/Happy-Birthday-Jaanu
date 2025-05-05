import React, { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ManageQuestions from './Exams/ManageQuestion';
import ManageQuestionPapers from './Exams/ManageQuestionPapers';
import ManageExamSchedules from './Exams/ManageExamSchedules';

const Exams = () => {
  const [activeTab, setActiveTab] = useState('questions');

  return (
    <MainLayout requiredRole="admin">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-1">Exams</h1>
        <p className="text-muted-foreground">
          Manage questions, question papers, and exam schedules.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="questions">Questions</TabsTrigger>
          <TabsTrigger value="papers">Question Papers</TabsTrigger>
          <TabsTrigger value="schedules">Exam Schedules</TabsTrigger>
        </TabsList>
        <TabsContent value="questions">
          <ManageQuestions />
        </TabsContent>
        <TabsContent value="papers">
          <ManageQuestionPapers />
        </TabsContent>
        <TabsContent value="schedules">
          <ManageExamSchedules />
        </TabsContent>
      </Tabs>
    </MainLayout>
  );
};

export default Exams;