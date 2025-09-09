import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Maximize2, 
  Minimize2, 
  Search, 
  Filter,
  CheckSquare,
  Square,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  Grid,
  Info,
  FileText,
  Tag,
  Plus,
  BookOpen,
  CheckCircle,
  XCircle,
  HelpCircle,
  Sparkles,
  BarChart3,
  CheckCircle2,
  Loader2,
  X,
  ArrowUpDown,
  SlidersHorizontal,
  Bookmark,
  BookmarkCheck,
  Eye,
  EyeOff,
  Trash2,
  Copy,
  Lightbulb,
  Layers,
  Zap,
  AlertCircle,
  Clipboard,
  ClipboardCheck,
  Palette
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

// Resolve image URL (handles relative paths coming from backend)
const API_BASE = import.meta.env.VITE_API_URL;
const getImageSrc = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return API_BASE ? `${API_BASE}${url}` : url;
};

const ITEMS_PER_PAGE = 25;

const EnhancedQuestionDialog = ({
  isOpen,
  onClose,
  onAddQuestions,
  questions = [],
  topics = [],
  selectedQuestions,
  setSelectedQuestions
}) => {
  const [questionSearch, setQuestionSearch] = useState('');
  const [questionTopicFilter, setQuestionTopicFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [viewMode, setViewMode] = useState('detailed'); // 'detailed', 'compact', 'grid'
  const [showCorrectAnswers, setShowCorrectAnswers] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [previewQuestion, setPreviewQuestion] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionMode, setSelectionMode] = useState('add'); // 'add' or 'remove'
  const searchInputRef = useRef(null);

  // Filter questions based on search, topic, and difficulty
  useEffect(() => {
    let filtered = questions;

    // Filter by search text
    if (questionSearch.trim()) {
      const searchTerms = questionSearch.toLowerCase().split(' ').filter(term => term.length > 0);
      filtered = filtered.filter((q) => {
        const text = q.text?.toLowerCase() || '';
        const topic = q.topic?.toLowerCase() || '';
        const explanation = q.explanation?.toLowerCase() || '';
        
        return searchTerms.every(term => 
          text.includes(term) || 
          topic.includes(term) || 
          explanation.includes(term) ||
          q.options?.some(option => option.toLowerCase().includes(term))
        );
      });
    }

    // Filter by topic
    if (questionTopicFilter !== 'all') {
      filtered = filtered.filter((q) => q.topic === questionTopicFilter);
    }
    
    // Filter by selected topics (in Topics tab)
    if (activeTab === 'topics' && selectedTopics.length > 0) {
      filtered = filtered.filter((q) => selectedTopics.includes(q.topic));
    }
    
    // Filter by difficulty
    if (difficultyFilter !== 'all') {
      filtered = filtered.filter((q) => q.difficulty === difficultyFilter);
    }

    // Apply sorting
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];
        
        // Handle special cases
        if (sortConfig.key === 'options.length') {
          aValue = a.options?.length || 0;
          bValue = b.options?.length || 0;
        }
        
        // Handle string comparison
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          const result = aValue.localeCompare(bValue);
          return sortConfig.direction === 'asc' ? result : -result;
        }
        
        // Handle numeric comparison
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    setFilteredQuestions(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  }, [questions, questionSearch, questionTopicFilter, difficultyFilter, sortConfig, activeTab, selectedTopics]);

  // Focus search input when dialog opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current.focus();
      }, 100);
    }
  }, [isOpen]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredQuestions.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedQuestions = filteredQuestions.slice(startIndex, endIndex);

  // Selection handlers
  const handleSelectAll = () => {
    const allQuestionIds = filteredQuestions.map(q => q._id);
    setSelectedQuestions([...new Set([...selectedQuestions, ...allQuestionIds])]);
  };

  const handleDeselectAll = () => {
    const filteredIds = new Set(filteredQuestions.map(q => q._id));
    setSelectedQuestions(selectedQuestions.filter(id => !filteredIds.has(id)));
  };

  const handleSelectAllOnPage = () => {
    const pageQuestionIds = paginatedQuestions.map(q => q._id);
    setSelectedQuestions([...new Set([...selectedQuestions, ...pageQuestionIds])]);
  };

  const handleDeselectAllOnPage = () => {
    const pageIds = new Set(paginatedQuestions.map(q => q._id));
    setSelectedQuestions(selectedQuestions.filter(id => !pageIds.has(id)));
  };

  const handleTopicSelectAll = (topic) => {
    const topicQuestions = questions.filter(q => q.topic === topic);
    const topicIds = topicQuestions.map(q => q._id);
    setSelectedQuestions([...new Set([...selectedQuestions, ...topicIds])]);
  };

  const handleQuestionToggle = (questionId) => {
    setSelectedQuestions(
      selectedQuestions.includes(questionId)
        ? selectedQuestions.filter(id => id !== questionId)
        : [...selectedQuestions, questionId]
    );
  };

  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleTopicToggle = (topic) => {
    setSelectedTopics(prev => 
      prev.includes(topic)
        ? prev.filter(t => t !== topic)
        : [...prev, topic]
    );
  };

  const handlePreviewQuestion = (question) => {
    setPreviewQuestion(question);
    setIsPreviewOpen(true);
  };

  const handleClearFilters = () => {
    setQuestionSearch('');
    setQuestionTopicFilter('all');
    setDifficultyFilter('all');
    setSortConfig({ key: null, direction: 'asc' });
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  // Statistics
  const totalSelected = selectedQuestions.length;
  const selectedOnCurrentPage = paginatedQuestions.filter(q => selectedQuestions.includes(q._id)).length;
  const selectedInFiltered = filteredQuestions.filter(q => selectedQuestions.includes(q._id)).length;

  // Get unique topics from all questions
  const allTopics = [...new Set(questions.map(q => q.topic).filter(Boolean))];
  
  // Get unique topics from current filtered questions
  const availableTopics = [...new Set(filteredQuestions.map(q => q.topic).filter(Boolean))];
  
  // Get topic statistics
  const topicStats = allTopics.map(topic => {
    const topicQuestions = questions.filter(q => q.topic === topic);
    const selectedCount = topicQuestions.filter(q => selectedQuestions.includes(q._id)).length;
    return {
      topic,
      total: topicQuestions.length,
      selected: selectedCount,
      percentage: topicQuestions.length > 0 ? Math.round((selectedCount / topicQuestions.length) * 100) : 0
    };
  }).sort((a, b) => b.total - a.total);

  // Get difficulty statistics
  const difficultyStats = {
    easy: questions.filter(q => q.difficulty === 'easy').length,
    medium: questions.filter(q => q.difficulty === 'medium').length,
    hard: questions.filter(q => q.difficulty === 'hard').length,
    unknown: questions.filter(q => !q.difficulty || !['easy', 'medium', 'hard'].includes(q.difficulty)).length
  };

  const dialogClasses = isFullScreen 
    ? "max-w-[95vw] w-[95vw] h-[95vh] max-h-[95vh]" 
    : "max-w-5xl w-full h-[85vh] max-h-[85vh]";

  // Get difficulty badge color
  const getDifficultyColor = (difficulty) => {
    switch(difficulty) {
      case 'easy': return "bg-green-100 text-green-800 border-green-200";
      case 'medium': return "bg-amber-100 text-amber-800 border-amber-200";
      case 'hard': return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  // Get difficulty icon
  const getDifficultyIcon = (difficulty) => {
    switch(difficulty) {
      case 'easy': return <CheckCircle2 className="h-3 w-3 mr-1" />;
      case 'medium': return <BarChart3 className="h-3 w-3 mr-1" />;
      case 'hard': return <Sparkles className="h-3 w-3 mr-1" />;
      default: return <HelpCircle className="h-3 w-3 mr-1" />;
    }
  };

  return (
    <>
      <Dialog className="w-full" open={isOpen} onOpenChange={onClose}>
        <DialogContent className={dialogClasses}>
          <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center gap-2">
              <DialogTitle className="text-xl flex items-center gap-2">
                <CheckSquare className="h-5 w-5 text-primary" />
                Add Questions to Question Paper
              </DialogTitle>
              <Badge variant="secondary" className="ml-1">
                {totalSelected} selected
              </Badge>
            </div>
            
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowFilters(!showFilters)}
                      className={cn(showFilters && "bg-muted")}
                    >
                      <SlidersHorizontal className="h-4 w-4 mr-1" />
                      Filters
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {showFilters ? 'Hide advanced filters' : 'Show advanced filters'}
                  </TooltipContent>
                </Tooltip>
                
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setIsFullScreen(!isFullScreen)}
                    >
                      {isFullScreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {isFullScreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
            <div className="space-y-4 border-b pb-4">
              {/* Search and Filter Row */}
              <div className="flex flex-wrap gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search questions by text, topic, or content..."
                    value={questionSearch}
                    onChange={(e) => setQuestionSearch(e.target.value)}
                    className="pl-10"
                    ref={searchInputRef}
                  />
                  {questionSearch && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
                      onClick={() => setQuestionSearch('')}
                    >
                                            <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Select value={questionTopicFilter} onValueChange={setQuestionTopicFilter}>
                    <SelectTrigger className="w-[200px] pl-10">
                      <SelectValue placeholder="Filter by topic" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Topics ({questions.length})</SelectItem>
                      {allTopics.map((topic) => {
                        const count = questions.filter(q => q.topic === topic).length;
                        return (
                          <SelectItem key={topic} value={topic}>
                            {topic} ({count})
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-1">
                      <Palette className="h-4 w-4" />
                      View
                      <ChevronDown className="h-4 w-4 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Display Options</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => setViewMode('detailed')} className={cn(viewMode === 'detailed' && "bg-muted")}>
                      <Layers className="h-4 w-4 mr-2" />
                      Detailed View
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setViewMode('compact')} className={cn(viewMode === 'compact' && "bg-muted")}>
                      <FileText className="h-4 w-4 mr-2" />
                      Compact View
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setViewMode('grid')} className={cn(viewMode === 'grid' && "bg-muted")}>
                      <Grid className="h-4 w-4 mr-2" />
                      Grid View
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <div className="px-2 py-1.5 text-sm">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="show-answers" className="cursor-pointer">Show Correct Answers</Label>
                        <Switch
                          id="show-answers"
                          checked={showCorrectAnswers}
                          onCheckedChange={setShowCorrectAnswers}
                        />
                      </div>
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
                
                {(questionSearch || questionTopicFilter !== 'all' || difficultyFilter !== 'all') && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleClearFilters}
                    className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <X className="h-4 w-4" />
                    Clear Filters
                  </Button>
                )}
              </div>
              
              {showFilters && (
                <div className="p-4 bg-muted/30 rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium flex items-center gap-1">
                      <SlidersHorizontal className="h-4 w-4" />
                      Advanced Filters
                    </h3>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setShowFilters(false)}
                      className="h-7 w-7 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs">Difficulty</Label>
                      <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
                        <SelectTrigger>
                          <SelectValue placeholder="Filter by difficulty" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Difficulties</SelectItem>
                          <SelectItem value="easy">
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 rounded-full bg-green-500"></div>
                              Easy ({difficultyStats.easy})
                            </div>
                          </SelectItem>
                          <SelectItem value="medium">
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                              Medium ({difficultyStats.medium})
                            </div>
                          </SelectItem>
                          <SelectItem value="hard">
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 rounded-full bg-red-500"></div>
                              Hard ({difficultyStats.hard})
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="text-xs">Sort By</Label>
                      <Select 
                        value={sortConfig.key || 'default'} 
                        onValueChange={(value) => value !== 'default' && handleSort(value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sort questions" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="default">Default Order</SelectItem>
                          <SelectItem value="text">Question Text</SelectItem>
                          <SelectItem value="topic">Topic</SelectItem>
                          <SelectItem value="difficulty">Difficulty</SelectItem>
                          <SelectItem value="options.length">Number of Options</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="text-xs">Selection Mode</Label>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="selection-mode"
                          checked={isSelecting}
                          onCheckedChange={setIsSelecting}
                        />
                        <Label htmlFor="selection-mode" className="cursor-pointer">
                          {isSelecting ? 'Quick Selection Mode' : 'Normal Selection Mode'}
                        </Label>
                      </div>
                      {isSelecting && (
                        <div className="flex mt-2">
                          <Button
                            variant={selectionMode === 'add' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectionMode('add')}
                            className="rounded-r-none flex-1"
                          >
                            <Plus className="h-3.5 w-3.5 mr-1" />
                            Add Mode
                          </Button>
                          <Button
                            variant={selectionMode === 'remove' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectionMode('remove')}
                            className="rounded-l-none flex-1"
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                            Remove Mode
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Enhanced Action Buttons Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="sm" onClick={handleSelectAll}>
                          <CheckSquare className="h-4 w-4 mr-1" />
                          Select All ({filteredQuestions.length})
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Select all questions matching current filters</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="sm" onClick={handleDeselectAll}>
                          <Square className="h-4 w-4 mr-1" />
                          Deselect All
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Deselect all questions matching current filters</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="sm" onClick={handleSelectAllOnPage}>
                          Select Page ({paginatedQuestions.length})
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Select all questions on current page</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setSelectedQuestions([])}
                          disabled={selectedQuestions.length === 0}
                        >
                          Clear Selection ({totalSelected})
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Clear all selected questions</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>

                {/* Topic-wise selection */}
                {questionTopicFilter !== 'all' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTopicSelectAll(questionTopicFilter)}
                    className="gap-1"
                  >
                    <BookmarkCheck className="h-4 w-4" />
                    Select All in "{questionTopicFilter}"
                  </Button>
                )}
              </div>

              {/* Statistics Row */}
              <div className="flex items-center justify-between text-sm text-muted-foreground bg-muted/30 p-2 rounded">
                <div className="flex items-center gap-4">
                  <span>Total: {questions.length}</span>
                  <span>Filtered: {filteredQuestions.length}</span>
                  <span>Selected: {totalSelected}</span>
                  <span>On Page: {selectedOnCurrentPage}/{paginatedQuestions.length}</span>
                </div>
                {availableTopics.length > 0 && (
                  <div className="flex items-center gap-1">
                    <Info className="h-3 w-3" />
                    <span>Topics: {availableTopics.length}</span>
                  </div>
                )}
              </div>
              
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="all" className="flex items-center gap-1">
                  <FileText className="h-4 w-4" />
                  <span>All Questions</span>
                </TabsTrigger>
                <TabsTrigger value="topics" className="flex items-center gap-1">
                  <Tag className="h-4 w-4" />
                  <span>By Topic</span>
                </TabsTrigger>
                <TabsTrigger value="selected" className="flex items-center gap-1">
                  <CheckSquare className="h-4 w-4" />
                  <span>Selected ({totalSelected})</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="all" className=" overflow-hidden flex flex-col">
              <div className="flex-1 overflow-hidden flex flex-col">
                <div className="flex-1 overflow-y-auto border rounded-md">
                  {paginatedQuestions.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <div className="text-lg font-medium mb-2">No questions found</div>
                      <div className="text-sm">
                        {questionSearch || questionTopicFilter !== 'all' || difficultyFilter !== 'all'
                          ? 'Try adjusting your search or filter criteria' 
                          : 'No questions available'}
                      </div>
                    </div>
                  ) : viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 p-3">
                      {paginatedQuestions.map((question, index) => {
                        const isSelected = selectedQuestions.includes(question._id);
                        const questionNumber = startIndex + index + 1;
                        
                        return (
                          <div
                            key={question._id}
                            className={cn(
                              "p-3 rounded-lg border transition-all duration-200 h-full flex flex-col",
                              isSelected
                                ? 'bg-primary/5 border-primary/30 shadow-sm'
                                : 'hover:bg-muted/30 border-border hover:border-muted-foreground/30',
                              isSelecting && "cursor-pointer"
                            )}
                            onClick={() => isSelecting && (
                              selectionMode === 'add' 
                                ? !isSelected && handleQuestionToggle(question._id)
                                : isSelected && handleQuestionToggle(question._id)
                            )}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-medium">
                                  {questionNumber}
                                </div>
                                <Checkbox
                                  id={`grid-question-${question._id}`}
                                  checked={isSelected}
                                  onCheckedChange={() => handleQuestionToggle(question._id)}
                                  className="data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                                />
                              </div>
                              
                              <div className="flex items-center gap-1">
                                {question.difficulty && (
                                  <Badge variant="outline" className={cn("text-xs", getDifficultyColor(question.difficulty))}>
                                    {getDifficultyIcon(question.difficulty)}
                                    {question.difficulty}
                                  </Badge>
                                )}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handlePreviewQuestion(question);
                                  }}
                                  className="h-7 w-7 p-0"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </div>
                            
                            <div className="flex-1">
                              <label
                                  htmlFor={`grid-question-${question._id}`}
                                  className="block text-sm cursor-pointer mb-2 line-clamp-3"
                                >
                                  {question.text}
                                </label>
                                {question.questionType === 'simple' && question.imageUrl && (
                                  <div className="mb-2">
                                    <img
                                      src={getImageSrc(question.imageUrl)}
                                      alt="Question"
                                      className="max-h-32 rounded border"
                                      loading="lazy"
                                    />
                                  </div>
                                )}
                              
                              {question.topic && (
                                <Badge variant="outline" className="text-xs mb-2">
                                  <BookOpen className="h-3 w-3 mr-1" />
                                  {question.topic}
                                </Badge>
                              )}
                            </div>
                            
                            {question.options && question.options.length > 0 && (
                              <div className="mt-auto">
                                <div className="text-xs text-muted-foreground mb-1">
                                  {question.options.length} options
                                </div>
                                {showCorrectAnswers && (
                                  <div className="text-xs text-green-600 font-medium flex items-center">
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                    {question.correctAnswer || 'Unknown answer'}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : viewMode === 'compact' ? (
                    <div className="space-y-1 p-2">
                      {paginatedQuestions.map((question, index) => {
                        const isSelected = selectedQuestions.includes(question._id);
                        const questionNumber = startIndex + index + 1;
                        
                        return (
                          <div
                            key={question._id}
                            className={cn(
                              "p-3 rounded-lg border transition-all duration-200 flex items-center gap-3",
                              isSelected
                                ? 'bg-primary/5 border-primary/30 shadow-sm'
                                : 'hover:bg-muted/30 border-border hover:border-muted-foreground/30',
                              isSelecting && "cursor-pointer"
                            )}
                            onClick={() => isSelecting && (
                              selectionMode === 'add' 
                                ? !isSelected && handleQuestionToggle(question._id)
                                : isSelected && handleQuestionToggle(question._id)
                            )}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground min-w-[2ch]">
                                {questionNumber}.
                              </span>
                              <Checkbox
                                id={`compact-question-${question._id}`}
                                checked={isSelected}
                                onCheckedChange={() => handleQuestionToggle(question._id)}
                              />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <label
                                htmlFor={`compact-question-${question._id}`}
                                className="block text-sm font-medium cursor-pointer truncate"
                              >
                                {question.text}
                              </label>
                              {question.questionType === 'simple' && question.imageUrl && (
                                <div className="mt-1">
                                  <img
                                    src={getImageSrc(question.imageUrl)}
                                    alt="Question"
                                    className="h-12 w-auto rounded border"
                                    loading="lazy"
                                  />
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-2 flex-shrink-0">
                              {question.topic && (
                                <Badge variant="outline" className="text-xs">
                                  {question.topic}
                                </Badge>
                              )}
                              
                              {question.difficulty && (
                                <Badge variant="outline" className={cn("text-xs", getDifficultyColor(question.difficulty))}>
                                  {getDifficultyIcon(question.difficulty)}
                                  {question.difficulty}
                                </Badge>
                              )}
                              
                              {showCorrectAnswers && question.correctAnswer && (
                                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  {question.correctAnswer}
                                </Badge>
                              )}
                              
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePreviewQuestion(question);
                                }}
                                className="h-7 w-7 p-0"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-1 p-2">
                      {paginatedQuestions.map((question, index) => {
                        const isSelected = selectedQuestions.includes(question._id);
                        const questionNumber = startIndex + index + 1;
                        
                        return (
                          <div
                            key={question._id}
                            className={cn(
                              "p-3 rounded-lg border transition-all duration-200",
                              isSelected
                                ? 'bg-primary/5 border-primary/30 shadow-sm'
                                : 'hover:bg-muted/30 border-border hover:border-muted-foreground/30',
                              isSelecting && "cursor-pointer"
                            )}
                            onClick={() => isSelecting && (
                              selectionMode === 'add' 
                                ? !isSelected && handleQuestionToggle(question._id)
                                : isSelected && handleQuestionToggle(question._id)
                            )}
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs text-muted-foreground min-w-[3ch]">
                                  {questionNumber}.
                                </span>
                                <Checkbox
                                  id={`question-${question._id}`}
                                  checked={isSelected}
                                  onCheckedChange={() => handleQuestionToggle(question._id)}
                                />
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between mb-2">
                                  <label
                                    htmlFor={`question-${question._id}`}
                                    className="block text-sm font-medium cursor-pointer leading-relaxed"
                                  >
                                    {question.text}
                                  </label>
                                  
                                  <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handlePreviewQuestion(question);
                                      }}
                                      className="h-7 w-7 p-0"
                                    >
                                      <Eye className="h-3.5 w-3.5" />
                                    </Button>
                                  </div>
                                </div>

                                {question.questionType === 'simple' && question.imageUrl && (
                                  <div className="mb-2">
                                    <img
                                      src={getImageSrc(question.imageUrl)}
                                      alt="Question"
                                      className="max-h-40 rounded border"
                                      loading="lazy"
                                    />
                                  </div>
                                )}
                                
                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                  {question.topic && (
                                    <Badge variant="outline" className="text-xs">
                                      <BookOpen className="h-3 w-3 mr-1" />
                                      {question.topic}
                                    </Badge>
                                  )}
                                  
                                  {question.difficulty && (
                                    <Badge variant="outline" className={cn("text-xs", getDifficultyColor(question.difficulty))}>
                                      {getDifficultyIcon(question.difficulty)}
                                      {question.difficulty}
                                    </Badge>
                                  )}
                                  
                                  {question.department?.name && (
                                    <Badge variant="secondary" className="text-xs">
                                      {question.department.name}
                                    </Badge>
                                  )}
                                </div>

                                {question.options && question.options.length > 0 && (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-xs">
                                    {question.options.map((option, optionIndex) => {
                                      const isCorrect = showCorrectAnswers && (
                                        option === question.correctAnswer || 
                                        String.fromCharCode(97 + optionIndex) === question.correctOptionId
                                      );
                                      
                                      return (
                                        <div
                                          key={optionIndex}
                                          className={cn(
                                            "p-2 rounded text-xs border",
                                            isCorrect
                                              ? 'bg-green-50 text-green-800 border-green-200'
                                              : 'bg-muted/50 border-muted'
                                          )}
                                        >
                                          <span className="font-medium">
                                            {String.fromCharCode(65 + optionIndex)}.
                                          </span>{' '}
                                          {option}
                                          {isCorrect && (
                                            <span className="ml-1 text-xs font-medium">✓</span>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                                
                                {showCorrectAnswers && question.explanation && (
                                  <div className="mt-2 text-xs bg-blue-50 border border-blue-200 rounded p-2 text-blue-800">
                                    <div className="font-medium mb-1 flex items-center">
                                      <Lightbulb className="h-3 w-3 mr-1" />
                                      Explanation:
                                    </div>
                                    <p>{question.explanation}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Enhanced Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between p-4 border-t bg-muted/20">
                    <div className="flex items-center gap-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              disabled={currentPage === 1}
                              onClick={() => setCurrentPage(1)}
                            >
                              <ChevronsLeft className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>First page</TooltipContent>
                        </Tooltip>

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              disabled={currentPage === 1}
                              onClick={() => setCurrentPage(currentPage - 1)}
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Previous page</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <span>Page</span>
                      <Select
                        value={currentPage.toString()}
                        onValueChange={(value) => setCurrentPage(parseInt(value))}
                      >
                        <SelectTrigger className="w-20 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <SelectItem key={page} value={page.toString()}>
                              {page}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <span>of {totalPages}</span>
                      <span className="text-muted-foreground">
                        ({startIndex + 1}-{Math.min(endIndex, filteredQuestions.length)} of {filteredQuestions.length})
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              disabled={currentPage === totalPages}
                              onClick={() => setCurrentPage(currentPage + 1)}
                            >
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Next page</TooltipContent>
                        </Tooltip>

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              disabled={currentPage === totalPages}
                              onClick={() => setCurrentPage(totalPages)}
                            >
                              <ChevronsRight className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Last page</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="topics" className=" overflow-hidden flex flex-col">
              <div className="flex-1 overflow-hidden flex flex-col">
                <div className="flex-1 overflow-y-auto border rounded-md p-4">
                  {allTopics.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      <Tag className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <div className="text-lg font-medium mb-2">No topics found</div>
                      <div className="text-sm">
                        None of the questions have topics assigned
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium">Topics ({allTopics.length})</h3>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedTopics(allTopics)}
                            disabled={selectedTopics.length === allTopics.length}
                            className="text-xs h-7"
                          >
                            Select All Topics
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedTopics([])}
                            disabled={selectedTopics.length === 0}
                            className="text-xs h-7"
                          >
                            Clear Selection
                          </Button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {topicStats.map((topic) => {
                          const isSelected = selectedTopics.includes(topic.topic);
                          return (
                            <div
                              key={topic.topic}
                              className={cn(
                                "border rounded-lg p-3 transition-all cursor-pointer",
                                isSelected 
                                  ? "bg-primary/5 border-primary/30 shadow-sm" 
                                  : "hover:bg-muted/30 hover:border-muted-foreground/30"
                                )}
                                onClick={() => handleTopicToggle(topic.topic)}
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    <Checkbox
                                      checked={isSelected}
                                      onCheckedChange={() => handleTopicToggle(topic.topic)}
                                      id={`topic-${topic.topic}`}
                                    />
                                    <label 
                                      htmlFor={`topic-${topic.topic}`}
                                      className="font-medium cursor-pointer"
                                    >
                                      {topic.topic}
                                    </label>
                                  </div>
                                  <Badge variant="outline" className="text-xs">
                                    {topic.total} questions
                                  </Badge>
                                </div>
                                
                                <div className="space-y-1">
                                  <div className="flex justify-between text-xs">
                                    <span className="text-muted-foreground">Selected:</span>
                                    <span className="font-medium">{topic.selected} of {topic.total}</span>
                                  </div>
                                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-primary rounded-full"
                                      style={{ width: `${topic.percentage}%` }}
                                    ></div>
                                  </div>
                                </div>
                                
                                <div className="flex justify-end mt-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 text-xs"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleTopicSelectAll(topic.topic);
                                    }}
                                  >
                                    <CheckSquare className="h-3 w-3 mr-1" />
                                    Select All
                                  </Button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        
                        {selectedTopics.length > 0 && (
                          <div className="mt-6 border-t pt-4">
                            <h3 className="text-sm font-medium mb-3">Questions in Selected Topics</h3>
                            <div className="space-y-2">
                              {filteredQuestions.length === 0 ? (
                                <div className="text-center p-4 text-muted-foreground">
                                  No questions found in the selected topics
                                </div>
                              ) : (
                                filteredQuestions.slice(0, 5).map((question, index) => {
                                  const isSelected = selectedQuestions.includes(question._id);
                                  return (
                                    <div
                                      key={question._id}
                                      className={cn(
                                        "p-3 rounded-lg border transition-all flex items-center gap-3",
                                        isSelected
                                          ? 'bg-primary/5 border-primary/30'
                                          : 'hover:bg-muted/30 border-border'
                                      )}
                                    >
                                      <Checkbox
                                        checked={isSelected}
                                        onCheckedChange={() => handleQuestionToggle(question._id)}
                                        id={`topic-question-${question._id}`}
                                      />
                                      <label 
                                        htmlFor={`topic-question-${question._id}`}
                                        className="text-sm cursor-pointer flex-1 truncate"
                                      >
                                        {question.text}
                                      </label>
                                      <Badge variant="outline" className="text-xs flex-shrink-0">
                                        {question.topic}
                                      </Badge>
                                    </div>
                                  );
                                })
                              )}
                              
                              {filteredQuestions.length > 5 && (
                                <div className="text-center p-2">
                                  <Button 
                                    variant="link" 
                                    onClick={() => setActiveTab('all')}
                                    className="text-xs"
                                  >
                                    View all {filteredQuestions.length} questions
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="selected" className="flex-1 overflow-hidden flex flex-col">
                <div className="flex-1 overflow-hidden flex flex-col">
                  <div className="flex-1 overflow-y-auto border rounded-md">
                    {selectedQuestions.length === 0 ? (
                      <div className="p-8 text-center text-muted-foreground">
                        <CheckSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <div className="text-lg font-medium mb-2">No questions selected</div>
                        <div className="text-sm">
                          Select questions from the "All Questions" or "By Topic" tabs
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-medium">Selected Questions ({selectedQuestions.length})</h3>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedQuestions([])}
                            className="text-xs h-7"
                          >
                            <X className="h-3 w-3 mr-1" />
                            Clear All
                          </Button>
                        </div>
                        
                        <div className="space-y-2">
                          {questions
                            .filter(q => selectedQuestions.includes(q._id))
                            .map((question, index) => (
                              <div
                                key={question._id}
                                className="p-3 rounded-lg border bg-primary/5 border-primary/30 shadow-sm"
                              >
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex items-start gap-2">
                                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-medium mt-0.5">
                                      {index + 1}
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium">{question.text}</p>
                                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                                        {question.topic && (
                                          <Badge variant="outline" className="text-xs">
                                            <BookOpen className="h-3 w-3 mr-1" />
                                            {question.topic}
                                          </Badge>
                                        )}
                                        
                                        {question.difficulty && (
                                          <Badge variant="outline" className={cn("text-xs", getDifficultyColor(question.difficulty))}>
                                            {getDifficultyIcon(question.difficulty)}
                                            {question.difficulty}
                                          </Badge>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-center gap-1">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => handlePreviewQuestion(question)}
                                      className="h-7 w-7 p-0"
                                    >
                                      <Eye className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => handleQuestionToggle(question._id)}
                                      className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </Button>
                                  </div>
                                </div>
                                
                                {showCorrectAnswers && question.correctAnswer && (
                                  <div className="text-xs text-green-600 font-medium flex items-center mt-1">
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                    Correct: {question.correctAnswer}
                                  </div>
                                )}
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
  
            {/* Enhanced Footer */}
            <DialogFooter className="flex items-center justify-between border-t pt-4">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckSquare className="h-4 w-4" />
                  <span className="font-medium">{totalSelected} questions selected</span>
                </div>
                {totalSelected > 0 && (
                  <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Ready to add
                  </Badge>
                )}
              </div>
              
              <div className="flex gap-2">
                <Button variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button
                  onClick={onAddQuestions}
                  disabled={totalSelected === 0}
                  className="min-w-[120px] gap-1"
                >
                  {totalSelected === 0 ? (
                    <>
                      <AlertCircle className="h-4 w-4 mr-1" />
                      Select Questions
                    </>
                  ) : (
                    <>
                      <ClipboardCheck className="h-4 w-4 mr-1" />
                      Add {totalSelected} Question{totalSelected !== 1 ? 's' : ''}
                    </>
                  )}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        
        {/* Question Preview Dialog */}
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Question Preview
              </DialogTitle>
              <DialogDescription>
                Detailed view of the selected question
              </DialogDescription>
            </DialogHeader>
            
            {previewQuestion && (
              <ScrollArea className="max-h-[60vh]">
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={selectedQuestions.includes(previewQuestion._id)}
                          onCheckedChange={() => handleQuestionToggle(previewQuestion._id)}
                          id="preview-question-checkbox"
                        />
                        <label 
                          htmlFor="preview-question-checkbox"
                          className="font-medium cursor-pointer"
                        >
                          Include in selection
                        </label>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {previewQuestion.topic && (
                          <Badge variant="outline" className="text-xs">
                            <BookOpen className="h-3 w-3 mr-1" />
                            {previewQuestion.topic}
                          </Badge>
                        )}
                        
                        {previewQuestion.difficulty && (
                          <Badge variant="outline" className={cn("text-xs", getDifficultyColor(previewQuestion.difficulty))}>
                            {getDifficultyIcon(previewQuestion.difficulty)}
                            {previewQuestion.difficulty}
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="p-4 bg-muted/30 rounded-lg">
                      <h3 className="font-medium mb-2">Question Text:</h3>
                      <p>{previewQuestion.text}</p>
                    </div>
                  </div>
                  
                  {previewQuestion.options && previewQuestion.options.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="font-medium">Options:</h3>
                      <div className="grid grid-cols-1 gap-2">
                        {previewQuestion.options.map((option, optionIndex) => {
                          const isCorrect = option === previewQuestion.correctAnswer || 
                                          String.fromCharCode(97 + optionIndex) === previewQuestion.correctOptionId;
                          return (
                            <div
                              key={optionIndex}
                              className={cn(
                                "p-3 rounded border",
                                isCorrect
                                  ? 'bg-green-50 text-green-800 border-green-200'
                                  : 'bg-muted/50 border-muted'
                              )}
                            >
                              <div className="flex items-center">
                                <span className="font-medium mr-2">
                                  {String.fromCharCode(65 + optionIndex)}.
                                </span>
                                <span>{option}</span>
                                {isCorrect && (
                                  <CheckCircle className="h-4 w-4 ml-auto text-green-600" />
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  
                  {previewQuestion.explanation && (
                    <div className="space-y-2">
                      <h3 className="font-medium">Explanation:</h3>
                      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">
                        <div className="flex items-center gap-2 mb-2">
                          <Lightbulb className="h-4 w-4 text-blue-600" />
                          <span className="font-medium">Explanation</span>
                        </div>
                        <p>{previewQuestion.explanation}</p>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex justify-between pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const currentIndex = questions.findIndex(q => q._id === previewQuestion._id);
                        if (currentIndex > 0) {
                          setPreviewQuestion(questions[currentIndex - 1]);
                        }
                      }}
                      disabled={questions.findIndex(q => q._id === previewQuestion._id) === 0}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const currentIndex = questions.findIndex(q => q._id === previewQuestion._id);
                        if (currentIndex < questions.length - 1) {
                          setPreviewQuestion(questions[currentIndex + 1]);
                        }
                      }}
                      disabled={questions.findIndex(q => q._id === previewQuestion._id) === questions.length - 1}
                      >
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </ScrollArea>
              )}
              
              <DialogFooter>
                <div className="flex justify-between w-full">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      if (!selectedQuestions.includes(previewQuestion._id)) {
                        handleQuestionToggle(previewQuestion._id);
                      }
                      setIsPreviewOpen(false);
                    }}
                    className="gap-1"
                  >
                    <CheckSquare className="h-4 w-4" />
                    Select & Close
                  </Button>
                  
                  <Button onClick={() => setIsPreviewOpen(false)}>
                    Close
                  </Button>
                </div>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      );
    };
    
    export default EnhancedQuestionDialog;