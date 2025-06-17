import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Mic, X, Download, MessageSquare, Copy, CheckCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { Slider } from '@/components/ui/slider';

const medicalCategories = [
  'Anatomy',
  'Physiology',
  'Biochemistry',
  'Pharmacology',
  'Pathology',
  'Microbiology',
  'Internal Medicine',
  'Surgery',
  'Obstetrics & Gynecology',
  'Pediatrics',
  'Psychiatry',
  'Dermatology',
  'Ophthalmology',
  'ENT',
  'Orthopedics',
  'Radiology',
  'Anesthesiology',
  'Emergency Medicine',
  'Neurology',
  'Cardiology'
];

const MedicalQuestionGenerator = () => {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [jsonData, setJsonData] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [category, setCategory] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // Initialize welcome message
  useEffect(() => {
    const welcomeMessage = {
      id: Date.now(),
      role: 'assistant',
      content: `## Welcome to the Medical Question Generator\n\nI can help you create professional medical question papers in JSON format. You can:\n\n- Type "Generate [number] [category] questions" (e.g., "Generate 25 Pharmacology questions")\n- Use the category buttons below and adjust the question count\n- Ask for a specific format or difficulty level\n\nHow may I assist you today?`
    };
    setMessages([welcomeMessage]);
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Reset copied state after 2 seconds
  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  const engineerPrompt = (category, count) => {
    return `You are a professional medical question creator for exams and assessments. 
    
Task: Create ${count} high-quality multiple-choice questions on ${category} for medical students.

Instructions:
1. Generate exactly ${count} questions on ${category}
2. Each question should have exactly 4 options with ONE correct answer
3. Vary difficulty levels (easy, moderate, difficult)
4. Cover different subtopics within ${category}
5. Format as proper JSON array following this exact schema:
[
  {
    "text": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "Option that matches EXACTLY one of the options"
  }
]

6. Ensure correctAnswer EXACTLY matches one of the options string
7. Return ONLY the JSON array - no explanations before or after
8. Questions should be factually accurate for medical education
9. Use clear, concise language appropriate for medical students

Return the complete JSON array of ${count} questions.`;
  };

  const handleSendMessage = async () => {
    if (!input.trim() && !category) return;
    
    let userMessage = input;
    if (category) {
      userMessage = `Generate ${questionCount} ${category} questions`;
      setCategory('');
    }
    
    // Add user message to chat
    const newUserMessage = { id: Date.now(), role: 'user', content: userMessage };
    setMessages(prev => [...prev, newUserMessage]);
    setInput('');
    setIsLoading(true);
    
    // Check for question generation intent
    const questionMatch = userMessage.match(/generate\s+(\d+)?\s*(\w+(?:\s+\w+)*)\s+questions/i);
    
    if (questionMatch) {
      const requestedCount = parseInt(questionMatch[1]) || questionCount;
      const requestedCategory = questionMatch[2];
      
      // Add processing message
      setMessages(prev => [
        ...prev, 
        { 
          id: Date.now(), 
          role: 'assistant', 
          content: `Generating ${requestedCount} ${requestedCategory} questions. This may take a moment...`, 
          isProcessing: true 
        }
      ]);
      
      await generateQuestions(requestedCategory, requestedCount);
    } else {
      // Handle regular chat
      const prompt = `You are a medical question paper generation assistant. The user says: "${userMessage}". 
      If they're asking about generating medical questions, guide them to use the format "Generate [number] [category] questions". 
      If they're asking about medical topics, provide helpful information. Use markdown formatting for your response.`;
      
      try {
        const encodedPrompt = encodeURIComponent(prompt);
        const response = await fetch(`https://text.pollinations.ai/${encodedPrompt}?model=mistral&private=true`);
        const data = await response.text();
        
        // Remove any processing messages
        setMessages(prev => prev.filter(msg => !msg.isProcessing));
        
        setMessages(prev => [
          ...prev, 
          { id: Date.now(), role: 'assistant', content: data }
        ]);
      } catch (error) {
        console.error('Error fetching chat response:', error);
        toast({
          title: "Error",
          description: "Failed to get a response. Please try again.",
          variant: "destructive"
        });
        
        // Remove any processing messages
        setMessages(prev => prev.filter(msg => !msg.isProcessing));
      }
    }
    
    setIsLoading(false);
  };

  const generateQuestions = async (requestedCategory, requestedCount) => {
    try {
      const prompt = engineerPrompt(requestedCategory, requestedCount);
      const encodedPrompt = encodeURIComponent(prompt);
      
      const response = await fetch(`https://text.pollinations.ai/${encodedPrompt}?model=mistral&json=true&private=true`);
      const data = await response.text();
      
      // Try to parse the JSON
      let parsedJson;
      try {
        // Find JSON content - looking for array pattern
        const jsonMatch = data.match(/\[\s*\{[\s\S]*\}\s*\]/);
        const jsonContent = jsonMatch ? jsonMatch[0] : data;
        parsedJson = JSON.parse(jsonContent);
      } catch (e) {
        console.error('JSON parsing error:', e);
        parsedJson = { error: "Could not parse JSON", raw: data };
      }
      
      // Remove any processing messages
      setMessages(prev => prev.filter(msg => !msg.isProcessing));
      
      // Format for display
      setJsonData(parsedJson);
      
      setMessages(prev => [
        ...prev, 
        { 
          id: Date.now(), 
          role: 'assistant', 
          content: `### ${requestedCount} ${requestedCategory} Questions Generated\n\nYou can download this JSON file or copy it to your clipboard.`,
          hasJson: true
        }
      ]);
      
      // Switch to JSON tab automatically
      setActiveTab('json');
      
    } catch (error) {
      console.error('Error generating questions:', error);
      
      // Remove any processing messages
      setMessages(prev => prev.filter(msg => !msg.isProcessing));
      
      setMessages(prev => [
        ...prev, 
        { 
          id: Date.now(), 
          role: 'assistant', 
          content: "I encountered an error while generating questions. Please try again or try with a different category."
        }
      ]);
      
      toast({
        title: "Error",
        description: "Failed to generate questions. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCategorySelect = (selectedCategory) => {
    setCategory(selectedCategory);
    
    // Add category selection message
    setMessages(prev => [
      ...prev,
      {
        id: Date.now(),
        role: 'user',
        content: `Selected category: ${selectedCategory}`
      },
      {
        id: Date.now() + 1,
        role: 'assistant',
        content: `You've selected **${selectedCategory}**. Use the slider below to set the number of questions, then click send or press Enter to generate.`
      }
    ]);
  };

  const downloadJson = () => {
    if (!jsonData) return;
    
    const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medical_questions_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Success",
      description: "JSON file downloaded successfully",
    });
  };

  const copyToClipboard = () => {
    if (!jsonData) return;
    
    navigator.clipboard.writeText(JSON.stringify(jsonData, null, 2))
      .then(() => {
        setCopied(true);
        toast({
          title: "Copied",
          description: "JSON copied to clipboard",
        });
      })
      .catch(() => {
        toast({
          title: "Error",
          description: "Failed to copy to clipboard",
          variant: "destructive"
        });
      });
  };

  // Handle speech recognition
  const toggleSpeechRecognition = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      toast({
        title: "Not Supported",
        description: "Speech recognition is not supported in your browser",
        variant: "destructive"
      });
      return;
    }

    recognitionRef.current = new window.webkitSpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = 'en-US';
    
    recognitionRef.current.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
    };
    
    recognitionRef.current.onerror = () => {
      setIsListening(false);
      toast({
        title: "Error",
        description: "Failed to recognize speech",
        variant: "destructive"
      });
    };
    
    recognitionRef.current.start();
    setIsListening(true);
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  return (
<div className="fixed bottom-6 right-6 z-50">
  {!isOpen && (
    <Button
      className="rounded-full w-16 h-16 bg-blue-700 hover:bg-blue-800 shadow-lg flex items-center justify-center"
      onClick={() => setIsOpen(true)}
    >
      <MessageSquare size={24} />
    </Button>
  )}

  {isOpen && (
    <Card className="w-[650px] max-w-[calc(100vw-2rem)] h-[650px] max-h-[90vh] shadow-xl flex flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b bg-blue-600 text-white p-4 shrink-0">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-white rounded-full p-1.5">
              <MessageSquare size={20} className="text-blue-600" />
            </div>
            <h2 className="text-lg font-semibold">Medical Question Generator</h2>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(false)}
            className="text-white hover:bg-blue-800"
          >
            <X size={20} />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Tabs for Chat/JSON */}
        <div className="flex justify-between items-center px-4 pt-2 shrink-0 border-b">
          <div className="flex gap-2">
            <Button
              variant={activeTab === "chat" ? "default" : "outline"}
              onClick={() => setActiveTab("chat")}
            >
              Chat
            </Button>
            <Button
              variant={activeTab === "json" ? "default" : "outline"}
              onClick={() => setActiveTab("json")}
              disabled={!jsonData}
            >
              JSON Output
            </Button>
          </div>
          {jsonData && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={copyToClipboard}>
                {copied ? (
                  <CheckCircle size={16} className="mr-1 text-green-600" />
                ) : (
                  <Copy size={16} className="mr-1" />
                )}
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={downloadJson}>
                <Download size={16} className="mr-1" />
                Download
              </Button>
            </div>
          )}
        </div>

        {/* Chat Tab */}
        {activeTab === "chat" && (
          <div className="flex-1 flex flex-col h-full">
            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-lg p-3 ${
                        message.role === "user"
                          ? "bg-blue-100 text-blue-900"
                          : "bg-gray-100 text-gray-900"
                      }`}
                    >
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code({ node, inline, className, children, ...props }) {
                            const match = /language-(\w+)/.exec(className || "");
                            return !inline && match ? (
                              <SyntaxHighlighter
                                style={tomorrow}
                                language={match[1]}
                                PreTag="div"
                                {...props}
                              >
                                {String(children).replace(/\n$/, "")}
                              </SyntaxHighlighter>
                            ) : (
                              <code className={className} {...props}>
                                {children}
                              </code>
                            );
                          },
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                      {message.hasJson && (
                        <div className="mt-2 flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={downloadJson}
                          >
                            <Download size={16} className="mr-1" />
                            Download JSON
                          </Button>
                        </div>
                      )}
                      {message.isProcessing && (
                        <div className="mt-2 flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-700 mr-2"></div>
                          <span className="text-sm text-blue-700">
                            Processing...
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Categories */}
            <div className="px-4 py-2 border-t border-gray-200 shrink-0">
              <p className="text-xs text-gray-500 mb-2">
                Select a medical category:
              </p>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {medicalCategories.map((cat) => (
                  <Badge
                    key={cat}
                    variant="outline"
                    className="cursor-pointer hover:bg-blue-50 whitespace-nowrap"
                    onClick={() => handleCategorySelect(cat)}
                  >
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Question count slider */}
            {category && (
              <div className="px-4 py-2 border-t border-gray-200 shrink-0">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-xs text-gray-500">Number of questions:</p>
                  <Badge variant="secondary">{questionCount}</Badge>
                </div>
                <Slider
                  value={[questionCount]}
                  min={1}
                  max={50}
                  step={1}
                  onValueChange={(value) => setQuestionCount(value[0])}
                />
              </div>
            )}

            {/* Input */}
            <div className="border-t p-2 flex gap-2 shrink-0">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  category
                    ? `Generate ${questionCount} ${category} questions...`
                    : "Type a command (e.g., Generate 25 Cardiology questions)..."
                }
                className="flex-1"
                disabled={isLoading}
              />
              <Button
                variant={isListening ? "destructive" : "outline"}
                size="icon"
                onClick={toggleSpeechRecognition}
                disabled={isLoading}
              >
                <Mic size={18} />
              </Button>
              <Button
                onClick={handleSendMessage}
                disabled={isLoading || (!input.trim() && !category)}
              >
                <Send size={18} />
              </Button>
            </div>
          </div>
        )}

        {/* JSON Tab */}
        {activeTab === "json" && (
          <div className="flex-1 flex flex-col h-full">
            <div className="flex-1 p-4 overflow-auto">
              {jsonData && (
                <div className="bg-gray-900 rounded-lg p-4 h-full overflow-auto">
                  <SyntaxHighlighter
                    language="json"
                    style={tomorrow}
                    className="h-full"
                  >
                    {JSON.stringify(jsonData, null, 2)}
                  </SyntaxHighlighter>
                </div>
              )}
            </div>
            <div className="border-t p-2 flex justify-between shrink-0">
              <div className="text-sm text-gray-500">
                {jsonData &&
                  Array.isArray(jsonData) &&
                  `${jsonData.length} questions generated`}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={copyToClipboard}>
                  {copied ? (
                    <CheckCircle size={16} className="mr-1 text-green-600" />
                  ) : (
                    <Copy size={16} className="mr-1" />
                  )}
                  Copy JSON
                </Button>
                <Button size="sm" onClick={downloadJson}>
                  <Download size={16} className="mr-1" />
                  Download
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  )}
</div>
  );
};

export default MedicalQuestionGenerator;
