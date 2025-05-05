import React, { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/use-toast';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import examService from '@/lib/examService';
import { jsPDF } from 'jspdf';

const DownloadQuestionPaper = () => {
  const { toast } = useToast();
  const [questionPapers, setQuestionPapers] = useState([]);
  const [selectedPaperId, setSelectedPaperId] = useState('');

  useEffect(() => {
    // Mock fetching question papers
    const fetchQuestionPapers = async () => {
      try {
        // Assume an API to get all question papers
        const mockPapers = [
          { _id: 'mockPaperId1', title: 'Hematology Exam' },
        ];
        setQuestionPapers(mockPapers);
      } catch (error) {
        console.error('Failed to fetch question papers:', error);
        toast({
          title: 'Error',
          description: 'Failed to load question papers',
          variant: 'destructive',
        });
      }
    };
    fetchQuestionPapers();
  }, [toast]);

  const handleDownload = async () => {
    if (!selectedPaperId) {
      toast({
        title: 'Error',
        description: 'Please select a question paper',
        variant: 'destructive',
      });
      return;
    }

    try {
      const paperData = await examService.getQuestionPaperForDownload(selectedPaperId);
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text(paperData.title, 20, 20);
      doc.setFontSize(12);
      let y = 30;

      paperData.questions.forEach((question) => {
        doc.text(`${question.number}. ${question.text}`, 20, y);
        y += 10;
        question.options.forEach((option) => {
          doc.text(`  ${option.id.toUpperCase()}. ${option.text}`, 25, y);
          y += 7;
        });
        y += 5;
      });

      doc.save(`${paperData.title}.pdf`);
      toast({
        title: 'Success',
        description: 'Question paper downloaded successfully',
      });
    } catch (error) {
      console.error('Failed to download question paper:', error);
      toast({
        title: 'Error',
        description: 'Failed to download question paper',
        variant: 'destructive',
      });
    }
  };

  return (
    <MainLayout requiredRole="admin">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-1">Download Question Paper</h1>
        <p className="text-muted-foreground">Download a question paper as a PDF.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Question Paper</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="questionPaperId">Question Paper</Label>
              <select
                id="questionPaperId"
                value={selectedPaperId}
                onChange={(e) => setSelectedPaperId(e.target.value)}
                className="w-full border rounded-md p-2"
              >
                <option value="">Select a question paper</option>
                {questionPapers.map((paper) => (
                  <option key={paper._id} value={paper._id}>
                    {paper.title}
                  </option>
                ))}
              </select>
            </div>

            <Button onClick={handleDownload}>Download PDF</Button>
          </div>
        </CardContent>
      </Card>
    </MainLayout>
  );
};

export default DownloadQuestionPaper;