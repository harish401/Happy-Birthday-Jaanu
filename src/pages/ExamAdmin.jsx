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
   
       
           <ManageExamSchedules />
</MainLayout>
  );
};

export default Exams;