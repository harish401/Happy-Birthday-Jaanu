// src/pages/AssessmentPage.jsx
import React, { useEffect, useState } from 'react';
import AssessmentTest from './AssestmentTest';
import studentService from '@/lib/studentService';

export default function AssessmentPage({ type = 'pre' }) {
  const [studentId, setStudentId] = useState(null);
  const [batchId, setBatchId] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userId = user?._id || user?.id;
    if (!userId) return;

    (async () => {
      try {
        const student = await studentService.getStudentByUserId(userId);
        setStudentId(student?._id);
        // If your API populates batch, use student.batch?._id; else assume string id:
        setBatchId(student?.batch?._id || student?.batch);
      } catch (e) {
        console.error('Failed to load student', e);
      }
    })();
  }, []);

  if (!studentId || !batchId) return <div>Loading student...</div>;

  return (
    <AssessmentTest
      type={type}
      studentId={studentId}
      batchId={batchId}
      onSubmitted={(result) => {
        console.log('Submitted:', result);
      }}
    />
  );
}