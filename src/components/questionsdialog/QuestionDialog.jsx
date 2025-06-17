import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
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
  Info
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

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
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [filteredQuestions, setFilteredQuestions] = useState([]);

  // Filter questions based on search and topic
  useEffect(() => {
    let filtered = questions;

    // Filter by search text
    if (questionSearch.trim()) {
      filtered = filtered.filter((q) =>
        q.text?.toLowerCase().includes(questionSearch.toLowerCase()) ||
        q.topic?.toLowerCase().includes(questionSearch.toLowerCase())
      );
    }

    // Filter by topic
    if (questionTopicFilter !== 'all') {
      filtered = filtered.filter((q) => q.topic === questionTopicFilter);
    }

    setFilteredQuestions(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  }, [questions, questionSearch, questionTopicFilter]);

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

  // Statistics
  const totalSelected = selectedQuestions.length;
  const selectedOnCurrentPage = paginatedQuestions.filter(q => selectedQuestions.includes(q._id)).length;
  const selectedInFiltered = filteredQuestions.filter(q => selectedQuestions.includes(q._id)).length;

  // Get unique topics from current filtered questions
  const availableTopics = [...new Set(filteredQuestions.map(q => q.topic).filter(Boolean))];

  const dialogClasses = isFullScreen 
    ? "max-w-[95vw] w-[95vw] h-[95vh] max-h-[95vh]" 
    : "max-w-4xl w-full h-[80vh] max-h-[80vh]";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={dialogClasses}>
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <DialogTitle className="text-xl flex items-center gap-2">
            <CheckSquare className="h-5 w-5" />
            Add Questions to Question Paper
            <Badge variant="secondary" className="ml-2">
              {totalSelected} selected
            </Badge>
          </DialogTitle>
          <TooltipProvider>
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
        </DialogHeader>

        {/* Enhanced Controls Section */}
        <div className="space-y-4 border-b pb-4">
          {/* Search and Filter Row */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search questions by text or topic..."
                value={questionSearch}
                onChange={(e) => setQuestionSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Select value={questionTopicFilter} onValueChange={setQuestionTopicFilter}>
                <SelectTrigger className="w-[200px] pl-10">
                  <SelectValue placeholder="Filter by topic" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Topics ({questions.length})</SelectItem>
                  {topics.filter(topic => topic !== 'all').map((topic) => {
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
          </div>

          {/* Enhanced Action Buttons Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="sm" onClick={handleSelectAll}>
                      <CheckSquare className="h-4 w-4 mr-1" />
                      Select All Filtered ({filteredQuestions.length})
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Select all questions matching current filters</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="sm" onClick={handleDeselectAll}>
                      <Square className="h-4 w-4 mr-1" />
                      Deselect All Filtered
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
                    <Button variant="outline" size="sm" onClick={handleDeselectAllOnPage}>
                      Deselect Page
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Deselect all questions on current page</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setSelectedQuestions([])}
                    >
                      Clear All ({totalSelected})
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
              >
                Select All in "{questionTopicFilter}"
              </Button>
            )}
          </div>

          {/* Statistics Row */}
          <div className="flex items-center justify-between text-sm text-muted-foreground bg-muted/30 p-2 rounded">
            <div className="flex items-center gap-4">
              <span>Total Questions: {questions.length}</span>
              <span>Filtered: {filteredQuestions.length}</span>
              <span>Selected: {totalSelected}</span>
              <span>Selected in Filtered: {selectedInFiltered}</span>
              <span>Selected on Page: {selectedOnCurrentPage}/{paginatedQuestions.length}</span>
            </div>
            {availableTopics.length > 0 && (
              <div className="flex items-center gap-1">
                <Info className="h-3 w-3" />
                <span>Topics: {availableTopics.length}</span>
              </div>
            )}
          </div>
        </div>

        {/* Questions List */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto border rounded-md">
            {paginatedQuestions.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <div className="text-lg font-medium mb-2">No questions found</div>
                <div className="text-sm">
                  {questionSearch || questionTopicFilter !== 'all' 
                    ? 'Try adjusting your search or filter criteria' 
                    : 'No questions available'}
                </div>
              </div>
            ) : (
              <div className="space-y-1 p-2">
                {paginatedQuestions.map((question, index) => {
                  const isSelected = selectedQuestions.includes(question._id);
                  const questionNumber = startIndex + index + 1;
                  
                  return (
                    <div
                      key={question._id}
                      className={`p-3 rounded-lg border transition-all duration-200 ${
                        isSelected
                          ? 'bg-primary/5 border-primary/30 shadow-sm'
                          : 'hover:bg-muted/30 border-border hover:border-muted-foreground/30'
                      }`}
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
                          <label
                            htmlFor={`question-${question._id}`}
                            className="block text-sm font-medium cursor-pointer mb-2 leading-relaxed"
                          >
                            {question.text}
                          </label>
                          
                          <div className="flex items-center gap-2 mb-2">
                            {question.topic && (
                              <Badge variant="outline" className="text-xs">
                                {question.topic}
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
                                const isCorrect = option === question.correctAnswer || 
                                                String.fromCharCode(97 + optionIndex) === question.correctOptionId;
                                return (
                                  <div
                                    key={optionIndex}
                                    className={`p-2 rounded text-xs ${
                                      isCorrect
                                        ? 'bg-green-50 text-green-800 border border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800'
                                        : 'bg-muted/50 border border-muted'
                                    }`}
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

        {/* Enhanced Footer */}
        <DialogFooter className="flex items-center justify-between border-t pt-4">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4" />
              <span className="font-medium">{totalSelected} questions selected</span>
            </div>
            {totalSelected > 0 && (
              <Badge variant="secondary">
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
              className="min-w-[120px]"
            >
              Add {totalSelected} Question{totalSelected !== 1 ? 's' : ''}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EnhancedQuestionDialog;