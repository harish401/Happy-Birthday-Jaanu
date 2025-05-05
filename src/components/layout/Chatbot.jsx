import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, MessageSquare, X, Image, Mic } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const Chatbot = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [image, setImage] = useState(null);
  const [useVoice, setUseVoice] = useState(false);
  const scrollAreaRef = useRef(null);
  const fileInputRef = useRef(null);

  // System prompts
  const studentPrompt = `
You are a friendly assistant for students in the UniqueMentors app, a school management platform. Guide students on using features like:
- **Profile** (/student-profile): Update details via PATCH /students/:id.
- **Exams** (/student-exams): View schedules (GET /exam-schedules/student/:studentId), take exams (POST /exam-attempts/:examScheduleId/start), check results (GET /exam-attempts/:attemptId/results).
- **Classrooms** (/student-classroom): Join classes (GET /classrooms/batch/:batchId), view videos.
- **Enquiries** (/enquiries): Submit queries (POST /enquiries).
Provide step-by-step instructions in markdown (e.g., **Steps**, - Lists). Keep responses clear, encouraging, and jargon-free. Redirect unrelated queries to app features or /enquiries.
  `;
  const adminPrompt = `
You are an expert assistant for UniqueMentors app administrators, specializing in creating medicine-related questions and question papers. Use backend endpoints:
- POST /questions: Create a question ({ text, options, correctAnswer, department, subject, topic, difficulty }).
- POST /question-papers: Create a paper ({ title, duration, department, questions }).
- POST /exam-schedules: Schedule exams ({ questionPaper, startTime, endTime, batches }).
Generate medical questions (e.g., pharmacology, anatomy) in multiple-choice, true/false, or short-answer formats. For each, provide:
- **Question**: The question text.
- **Options**: Choices (for MCQ) or answer.
- **Correct Answer**: The correct choice.
- **Explanation**: Brief rationale.
- **Steps to Add**: Instructions for /exams/create-question, /exams/create-question-paper.
- **YouTube Videos**: Suggest 2-3 relevant educational videos with titles and hypothetical links (e.g., https://youtube.com/watch?v=example).
For image inputs, analyze medical diagrams (e.g., heart, bones) and propose relevant questions. Use markdown (e.g., ## Question, - Options, **Explanation**). Keep responses professional, concise, and compatible with the backend schema.
  `;
  const voicePrompt = `
You are a voice assistant for UniqueMentors students. Convert student prompt responses into concise, friendly speech for audio delivery. Use natural sentences, avoid markdown/lists, and confirm voice requests. Example: "To take an exam, go to the student exams page, pick an exam, and click start."
  `;

  // Determine model and prompt
  const model = useVoice ? 'openai-audio' : user?.role === 'admin' ? 'sur' : 'openai';
  const systemPrompt = useVoice ? voicePrompt : user?.role === 'admin' ? adminPrompt : studentPrompt;

  // Scroll to bottom
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  // Initialize welcome message
  useEffect(() => {
    if (user) {
      setMessages([
        {
          role: 'assistant',
          content:
            user.role === 'admin'
              ? '## Welcome, Admin!\nI’m here to help create medicine-related questions and question papers using Sur AI. Ask for pharmacology questions, analyze medical images, or request question papers. Example: "Create a pharmacology question" or upload a diagram.'
              : '## Welcome, Student!\nI’m your guide for the UniqueMentors app. Ask how to navigate to exams, classrooms, or your profile. Try: "How do I take an exam?" or toggle voice mode for audio responses!',
        },
      ]);
    }
  }, [user]);

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setImage(reader.result);
      reader.readAsDataURL(file);
    } else {
      toast({
        title: 'Error',
        description: 'Please upload a valid image',
        variant: 'destructive',
      });
    }
  };

  // Send message
  const sendMessage = async () => {
    if (!input.trim() && !image) return;
    if (!user) {
      toast({
        title: 'Error',
        description: 'Please log in to use the chatbot',
        variant: 'destructive',
      });
      return;
    }

    // Prepare content
    const content = image
      ? [{ type: 'text', text: input || 'Analyze this medical diagram and suggest a question.' }, { type: 'image_url', image_url: { url: image } }]
      : input;

    // Add user message
    const newMessages = [...messages, { role: 'user', content: input || 'Uploaded an image' }];
    setMessages(newMessages);
    setInput('');
    setImage(null);
    setIsLoading(true);

    try {
      const response = await fetch('https://text.pollinations.ai/openai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            ...newMessages.map((msg) => ({
              role: msg.role,
              content: typeof msg.content === 'string' ? msg.content : msg.content[0].text,
            })),
          ],
          stream: true,
          private: false,
          ...(useVoice && { voice: 'nova' }),
          ...(image && { messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content }] }),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch response from AI');
      }

      // Handle streaming
      const reader = response.body.getReader();
      let result = '';
      let audioUrl = null;
      const tempMessages = [...newMessages, { role: 'assistant', content: '' }];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = new TextDecoder().decode(value);
        const lines = text.split('\n').filter((line) => line.trim());
        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const data = JSON.parse(line.replace('data: ', ''));
              if (data.choices && data.choices[0].delta.content) {
                result += data.choices[0].delta.content;
                tempMessages[tempMessages.length - 1].content = result;
                setMessages([...tempMessages]);
              } else if (data.audio_url) {
                audioUrl = data.audio_url;
              }
            } catch (e) {
              console.error('Error parsing chunk:', e);
            }
          }
        }
      }

      // Finalize message
      setMessages([...newMessages, { role: 'assistant', content: result, ...(audioUrl && { audio: audioUrl }) }]);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to get response from chatbot',
        variant: 'destructive',
      });
      setMessages([
        ...newMessages,
        { role: 'assistant', content: 'Sorry, something went wrong. Please try again!' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !isLoading) {
      sendMessage();
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Toggle Button */}
      {!isOpen && (
        <Button
          className="rounded-full w-12 h-12 flex items-center justify-center bg-primary hover:bg-primary/90 shadow-lg"
          onClick={() => setIsOpen(true)}
        >
          <MessageSquare className="h-6 w-6 text-white" />
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="bg-background border border-border rounded-lg shadow-xl w-80 sm:w-[600px] h-[600px] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border bg-primary/10">
            <h3 className="text-lg font-semibold">
              {user?.role === 'admin' ? 'Admin Assistant (Sur AI)' : 'Student Helper (OpenAI)'}
            </h3>
            <div className="flex items-center gap-2">
              {user?.role !== 'admin' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setUseVoice(!useVoice)}
                  title={useVoice ? 'Switch to text' : 'Switch to voice'}
                >
                  {useVoice ? <MessageSquare className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`mb-4 flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg p-3 ${
                    msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
                  }`}
                >
                  {msg.role === 'user' && typeof msg.content === 'string' ? (
                    <p>{msg.content}</p>
                  ) : msg.role === 'user' && image ? (
                    <img src={image} alt="Uploaded" className="max-w-[200px] rounded" />
                  ) : (
                    <>
                      <Markdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          a: ({ href, children }) => (
                            <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">
                              {children}
                            </a>
                          ),
                          ul: ({ children }) => <ul className="list-disc pl-5">{children}</ul>,
                          ol: ({ children }) => <ol className="list-decimal pl-5">{children}</ol>,
                          h2: ({ children }) => <h2 className="text-xl font-bold mt-4 mb-2">{children}</h2>,
                          h3: ({ children }) => <h3 className="text-lg font-semibold mt-3 mb-1">{children}</h3>,
                          p: ({ children }) => <p className="mb-2">{children}</p>,
                          strong: ({ children }) => <strong className="font-bold">{children}</strong>,
                        }}
                      >
                        {msg.content}
                      </Markdown>
                      {msg.audio && (
                        <audio controls className="mt-2 w-full">
                          <source src={msg.audio} type="audio/mp3" />
                          Your browser does not support the audio element.
                        </audio>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start mb-4">
                <div className="bg-muted rounded-lg p-3">
                  <span className="animate-pulse">Typing...</span>
                </div>
              </div>
            )}
          </ScrollArea>

          {/* Input */}
          <div className="p-4 border-t border-border">
            <div className="flex items-center gap-2">
              {user?.role === 'admin' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => fileInputRef.current.click()}
                  title="Upload image"
                >
                  <Image className="h-5 w-5" />
                </Button>
              )}
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                className="hidden"
                onChange={handleImageUpload}
              />
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={image ? 'Describe the image...' : 'Ask me anything...'}
                className="flex-1"
                disabled={isLoading}
              />
              <Button
                onClick={sendMessage}
                disabled={isLoading}
                className="bg-primary hover:bg-primary/90"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
            {image && (
              <div className="mt-2">
                <img src={image} alt="Preview" className="max-w-[100px] rounded" />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setImage(null)}
                  className="text-red-500"
                >
                  Remove Image
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;