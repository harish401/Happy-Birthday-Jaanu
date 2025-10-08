import React, { useEffect, useMemo, useState } from 'react';
import { startAssessment, submitAssessment } from '@/lib/assestmentService';
import MainLayout from '@/components/layout/MainLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { useNavigate } from 'react-router-dom';
import studentService from '@/lib/studentService';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  FileText,
  ArrowRight,
  ChevronRight,
  Minimize2,
  ChevronLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AssessmentTest() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [type, setType] = useState('pre');
  const [studentId, setStudentId] = useState(null);
  const [batchId, setBatchId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(null);
  const [sections, setSections] = useState([]);
  const [questionsBySection, setQuestionsBySection] = useState({});
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState('');
  const [currentSection, setCurrentSection] = useState(0);
  const [instructionStep, setInstructionStep] = useState(0); // 0: instructions, 1: sections
  const [isFullscreen, setIsFullscreen] = useState(false);

  const enterFullscreen = () => {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) {
      elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) {
      elem.msRequestFullscreen();
    }
    setIsFullscreen(true);
  };

  const exitFullscreen = () => {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen();
    }
    setIsFullscreen(false);
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('msfullscreenchange', handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const student = await studentService.getStudentByUserId(user._id);
        setStudentId(student._id);
        setBatchId(student.batch?._id || student.batch);
      } catch (e) {
        toast({
          title: 'Error',
          description: 'Failed to load student data',
          variant: 'destructive',
        });
      }
    };
    if (user?._id) fetchStudent();
  }, [user, toast]);

  useEffect(() => {
    if (!studentId || !batchId) return;
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const data = await startAssessment(type);
        if (!mounted) return;
        setForm(data.form);
        setSections(data.sections?.sort((a, b) => a.order - b.order) || []);
        setQuestionsBySection(data.questionsBySection || {});
        setError('');
      } catch (e) {
        setError(e?.response?.data?.message || 'Failed to load assessment');
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [type, studentId, batchId]);

  const allQuestionCount = useMemo(
    () => Object.values(questionsBySection).reduce((sum, arr) => sum + (arr?.length || 0), 0),
    [questionsBySection]
  );

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

  const progressPercentage = useMemo(
    () => (allQuestionCount > 0 ? Math.round((answeredCount / allQuestionCount) * 100) : 0),
    [answeredCount, allQuestionCount]
  );

  const handleOption = (qid, optionKey) => {
    setAnswers((prev) => ({ ...prev, [qid]: optionKey }));
  };
  useEffect(() => {
    if (instructionStep === 2) {
      const scrollContainer = document.querySelector('.overflow-y-auto');
      if (scrollContainer) {
        scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [currentSection, instructionStep]);
  const handleSubmit = async () => {
    if (!form?._id) return;
    
    if (answeredCount < allQuestionCount) {
      const unanswered = allQuestionCount - answeredCount;
      if (
        !window.confirm(
          `You have ${unanswered} unanswered question${unanswered > 1 ? 's' : ''}. Submit anyway?`
        )
      ) {
        return;
      }
    }

    try {
      setSubmitting(true);
      const responses = [];
      for (const sectionId of Object.keys(questionsBySection)) {
        (questionsBySection[sectionId] || []).forEach((q) => {
          if (answers[q._id]) {
            responses.push({ questionId: q._id, optionKey: answers[q._id] });
          }
        });
      }

      const result = await submitAssessment({
        formId: form._id,
        type,
        studentId,
        batchId,
        responses,
      });

      if (isFullscreen) {
        exitFullscreen();
      }

      toast({
        title: 'Success!',
        description: `Assessment submitted successfully. Score: ${result.summary?.overallPercentage}%`,
      });

      setTimeout(() => {
        navigate('/student-assessment-report');
      }, 2000);
    } catch (e) {
      toast({
        title: 'Error',
        description: e?.response?.data?.message || 'Submission failed',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartAssessment = () => {
    setInstructionStep(2);
    enterFullscreen();
  };

  const handleNextInstruction = () => {
    setInstructionStep(1);
  };

  const currentSectionData = sections[currentSection];
  const currentQuestions = currentSectionData ? questionsBySection[currentSectionData._id] || [] : [];

  if (loading) {
    return (
      <MainLayout requiredRole="student">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto" />
            <p className="text-gray-600">Loading assessment...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout requiredRole="student">
        <div className="flex items-center justify-center min-h-screen p-4">
          <div className="max-w-md w-full bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-900 mb-2">Error</h3>
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!form) {
    return (
      <MainLayout requiredRole="student">
        <div className="flex items-center justify-center min-h-screen p-4">
          <div className="max-w-md w-full bg-amber-50 border border-amber-200 rounded-xl p-6 text-center">
            <AlertCircle className="h-12 w-12 text-amber-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-amber-900 mb-2">No Assessment Available</h3>
            <p className="text-amber-700">
              There is no active {type} assessment form at the moment.
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }
const handlereport = () => {
  navigate('/student-assessment-report');
}
  if (instructionStep === 0) {
    return (
      <MainLayout requiredRole="student">
        <div className="min-h-screen   ">
          <div className="max-w-9xl mx-auto">
            <div className=" overflow-hidden">
              <div className=" p-8 ">
              <div className="flex justify-between items-start mb-6">
  {/* Left side: Icon and title */}
  <div className="flex items-center gap-4">
    <div className="h-16 w-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
      <FileText className="h-8 w-8" />
    </div>
    <div>
      <h1 className="text-3xl font-bold">{form.title}</h1>
      <p className="text-lg">
        {type.toUpperCase()} Assessment • Version {form.version}
      </p>
    </div>
  </div>

  {/* Right side: Button */}
  <Button 
    onClick={handlereport} 
    size="lg" 
    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white h-12 text-md"
  >
    View Report
    <ArrowRight className="ml-2 h-5 w-5" />
  </Button>
</div>

              </div>

              <div className="p-8 space-y-8">
                <div className=" rounded-xl p-6">
                  <div className="flex items-start gap-3 mb-4">
                    <Clock className="h-5 w-5 text-blue-600 mt-1" />
                    <div>
                      <h3 className="font-semibold  mb-2">Instructions</h3>
                      <ul className="space-y-2 text-gray-700">
                        <li className="flex items-start gap-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span>This assessment contains {allQuestionCount} questions across {sections.length} sections</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span>Read each question carefully before selecting your answer</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span>You can navigate between sections using the section tabs</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span>Your progress is tracked automatically as you answer</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span>Make sure to answer all questions before submitting</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span>Once submitted, you cannot change your answers</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span className="font-semibold">The assessment will enter full-screen mode for better focus</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={handleNextInstruction} 
                  size="lg" 
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white h-14 text-lg"
                >
                  Next
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (instructionStep === 1) {
    return (
      <MainLayout requiredRole="student">
        <div className="min-h-screen  py-2 px-4">
          <div className="max-w-6xl mx-auto">
            <div className=" overflow-hidden">
              <div className=" p-2 ">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-16 w-16 rounded-full  backdrop-blur flex items-center justify-center">
                    <FileText className="h-8 w-8" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold">{form.title}</h1>
                    <p className=" text-lg">
                      {type.toUpperCase()} Assessment • Version {form.version}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-8 space-y-8">
                <div>
                  <h3 className="font-semibold  mb-4">Assessment Sections:</h3>
                  <div className="grid gap-3">
                    {sections.map((sec, idx) => {
                      const qCount = questionsBySection[sec._id]?.length || 0;
                      return (
                        <div
                          key={sec._id}
                          className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center font-semibold">
                              {idx + 1}
                            </div>
                            <div>
                              <p className="font-medium ">{sec.title}</p>
                              <p className="text-sm text-gray-600">{qCount} questions</p>
                            </div>
                          </div>
                          <ChevronRight className="h-5 w-5 text-gray-400" />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <Button 
                  onClick={handleStartAssessment} 
                  size="lg" 
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white h-14 text-lg"
                >
                  Start Assessment
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Fixed Top Bar */}
      <div className="flex-shrink-0  backdrop-blur-sm border-b border-gray-200 shadow-sm z-50">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-bold ">{form.title}</h2>
              <span className="text-sm text-gray-500 hidden sm:inline">•</span>
              <p className="text-sm text-gray-600 hidden sm:block">{type.toUpperCase()} Assessment</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600 hidden sm:inline">Progress</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 sm:w-48">
                    <Progress value={progressPercentage} className="h-2" />
                  </div>
                  <span className="text-sm font-semibold  whitespace-nowrap">
                    {answeredCount}/{allQuestionCount}
                  </span>
                </div>
              </div>

              {isFullscreen && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={exitFullscreen}
                  className="text-gray-600 hover: hidden md:flex"
                >
                  <Minimize2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Section Tabs */}
      <div className="flex-shrink-0  border-b border-gray-200 shadow-sm z-40">
        <div className="px-6 py-3">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {sections.map((sec, idx) => {
              const qCount = questionsBySection[sec._id]?.length || 0;
              const answeredInSection = (questionsBySection[sec._id] || []).filter(
                (q) => answers[q._id]
              ).length;
              const isComplete = answeredInSection === qCount;
              const isCurrent = idx === currentSection;

              return (
                <button
                  key={sec._id}
                  onClick={() => setCurrentSection(idx)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap text-sm',
                    isCurrent
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  )}
                >
                  <span>{sec.title}</span>
                  {isComplete && <CheckCircle2 className="h-3.5 w-3.5" />}
                  <span className={cn(
                    'px-2 py-0.5 rounded-full text-xs font-semibold',
                    isCurrent ? 'bg-white/20' : 'bg-white'
                  )}>
                    {answeredInSection}/{qCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Scrollable Questions Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-6 py-6">
          {currentSectionData && (
            <div>
              {/* Section Header */}
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                  {currentSection + 1}
                </div>
                <div>
                  <h3 className="text-xl font-bold ">{currentSectionData.title}</h3>
                  <p className="text-sm text-gray-600">Answer all questions in this section</p>
                </div>
              </div>

              {/* Questions Grid */}
              <div className="space-y-6">
                {currentQuestions.map((q) => {
                  const isAnswered = !!answers[q._id];
                  return (
                    <div key={q._id} className="  transition-shadow">
                      {/* Question */}
                      <div className="flex items-start gap-3 mb-4">
                        <div className={cn(
                          'px-2.5 py-1 rounded-md font-semibold text-sm flex-shrink-0',
                          isAnswered 
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
                            : 'bg-gray-200 text-gray-700'
                        )}>
                          Q{q.order}
                        </div>
                        <p className="text-base font-medium  leading-relaxed flex-1">
                          {q.text}
                        </p>
                      </div>

                      {/* Options */}
                      <div className="grid gap-2.5 ml-11">
                        {q.options?.map((opt) => {
                          const isSelected = answers[q._id] === opt.key;
                          return (
                            <label
                              key={opt.key}
                              className={cn(
                                'flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all border-2',
                                isSelected
                                  ? 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-500 shadow-sm'
                                  : 'bg-gray-50 border-transparent hover:border-blue-300 hover:bg-blue-50/50'
                              )}
                            >
                              <input
                                type="radio"
                                name={q._id}
                                value={opt.key}
                                checked={isSelected}
                                onChange={() => handleOption(q._id, opt.key)}
                                className="h-4 w-4 text-blue-600 focus:ring-2 focus:ring-blue-500 flex-shrink-0"
                              />
                              <div className="flex-1 flex items-center gap-2">
                                <span className="font-semibold  text-sm">
                                  {opt.key.toUpperCase()})
                                </span>
                                <span className="text-gray-700 text-sm">{opt.text}</span>
                              </div>
                              {isSelected && (
                                <CheckCircle2 className="h-5 w-5 text-blue-600 flex-shrink-0" />
                              )}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fixed Bottom Navigation */}
      <div className="flex-shrink-0  border-t border-gray-200 shadow-lg z-50">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentSection((prev) => Math.max(0, prev - 1))}
              disabled={currentSection === 0}
              className="px-5 h-10 font-medium"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            {currentSection < sections.length - 1 ? (
              <Button
                onClick={() => setCurrentSection((prev) => Math.min(sections.length - 1, prev + 1))}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-5 h-10 font-medium"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button 
                onClick={handleSubmit} 
                disabled={submitting}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 px-6 h-10 font-semibold shadow-lg"
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Assessment
                    <CheckCircle2 className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}