import React, { useState, useEffect, useMemo, useCallback } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { 
  Loader2, 
  Plus, 
  Trash2, 
  Play, 
  ChevronDown, 
  ChevronRight,
  Calendar,
  Search,
  Filter,
  X,
  Grid,
  List,
  SortAsc,
  SortDesc,
  Video,
  Clock,
  School,
  BookOpen,
  Users,
  Layers,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import Vimeo from '@u-wave/react-vimeo';
import classroomService from '@/lib/classroomService';
import { cn } from '@/lib/utils';
import ScheduleClassDialog from './ScheduleClass';

const EnhancedVideoSelector = ({ 
  open, 
  onOpenChange, 
  onVideoSelect,
  selectedVideoId,
  vimeoVideos,
  onLoadMore,
  hasMore,
  isLoadingMore,
  classroomId,
  onSubmit,
}) => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter and sort videos
  const processedVideos = useMemo(() => {
    let filtered = vimeoVideos;

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(video => 
        video.title?.toLowerCase().includes(search) ||
        video.description?.toLowerCase().includes(search) ||
        video.videoId?.toLowerCase().includes(search)
      );
    }

    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdTime) - new Date(a.createdTime);
        case 'oldest':
          return new Date(a.createdTime) - new Date(b.createdTime);
        case 'title':
          return (a.title || '').localeCompare(b.title || '');
        case 'duration':
          return (b.duration || 0) - (a.duration || 0);
        default:
          return 0;
      }
    });

    return filtered;
  }, [vimeoVideos, searchTerm, sortBy]);

  const formatDuration = (seconds) => {
    if (!seconds) return 'Unknown';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleVideoClick = (video) => {
    setSelectedVideo(video);
  };

  const handleSubmit = async () => {
    if (!selectedVideo) return;
    setIsSubmitting(true);
    try {
      await onSubmit(classroomId, {
        videoId: selectedVideo.videoId,
        title: selectedVideo.title,
      });
      onOpenChange(false);
      toast({
        title: 'Success',
        description: 'Video added to classroom!',
      });
    } catch (error) {
      console.error('Failed to add video:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to add video',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleScroll = useCallback((e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    if (scrollHeight - scrollTop <= clientHeight * 1.5 && hasMore && !isLoadingMore) {
      onLoadMore();
    }
  }, [hasMore, isLoadingMore, onLoadMore]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Video className="h-5 w-5" />
            Select Video
          </DialogTitle>
          <DialogDescription>
            Choose from {vimeoVideos.length} available videos
          </DialogDescription>
        </DialogHeader>

        <div className="flex-shrink-0 space-y-4 py-4 border-b">
          <div className="flex gap-4 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search videos by title, description, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
              {searchTerm && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-2 h-6 w-6 p-0"
                  onClick={() => setSearchTerm('')}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className={cn(showFilters && "bg-primary-50 border-primary-200")}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>

          {showFilters && (
            <div className="flex gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Label className="text-sm font-medium">Sort by:</Label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">
                      <div className="flex items-center gap-2">
                        <SortDesc className="h-4 w-4" />
                        Newest First
                      </div>
                    </SelectItem>
                    <SelectItem value="oldest">
                      <div className="flex items-center gap-2">
                        <SortAsc className="h-4 w-4" />
                        Oldest First
                      </div>
                    </SelectItem>
                    <SelectItem value="title">
                      <div className="flex items-center gap-2">
                        <SortAsc className="h-4 w-4" />
                        Title A-Z
                      </div>
                    </SelectItem>
                    <SelectItem value="duration">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Duration
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Label className="text-sm font-medium">View:</Label>
                <div className="flex border rounded-md">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="rounded-r-none"
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className="rounded-l-none"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>
              {processedVideos.length} video{processedVideos.length !== 1 ? 's' : ''} found
              {searchTerm && ` for "${searchTerm}"`}
            </span>
            {selectedVideo && (
              <Badge variant="secondary" className="bg-primary-100 text-primary-800">
                Selected: {selectedVideo.title}
              </Badge>
            )}
          </div>
        </div>

        <div 
          className="flex-1 overflow-y-auto"
          onScroll={handleScroll}
        >
          {processedVideos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <Video className="h-12 w-12 mb-4 opacity-50" />
              <p className="text-lg font-medium">No videos found</p>
              <p className="text-sm">Try adjusting your search terms</p>
            </div>
          ) : (
            <div className={cn(
              "p-4",
              viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" 
                : "space-y-2"
            )}>
              {processedVideos.map((video) => (
                <div
                  key={video.videoId}
                  className={cn(
                    "border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md",
                    selectedVideo?.videoId === video.videoId 
                      ? "border-primary-500 bg-primary-50 shadow-md" 
                      : "border-gray-200 hover:border-gray-300",
                    viewMode === 'list' && "flex items-center gap-4"
                  )}
                  onClick={() => handleVideoClick(video)}
                >
                  {viewMode === 'grid' ? (
                    <div className="space-y-3">
                      <div className="aspect-video rounded-md overflow-hidden">
                        <img
                          src={video.thumbnail}
                          alt={video.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/640x360?text=No+Thumbnail';
                          }}
                        />
                      </div>
                      <div>
                        <h3 className="font-medium text-sm leading-tight line-clamp-2">
                          {video.title}
                        </h3>
                        <div className="flex flex-col gap-1 mt-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Duration: {formatDuration(video.duration)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Created: {formatDate(video.createdTime)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Modified: {formatDate(video.modifiedTime)}
                          </span>
                        </div>
                        <div className="mt-2">
                          <Badge variant="outline" className="text-xs">
                            ID: {video.videoId}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-24 h-16 rounded overflow-hidden flex-shrink-0">
                        <img
                          src={video.thumbnail}
                          alt={video.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/24x16?text=No+Thumbnail';
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-sm truncate">
                          {video.title}
                        </h3>
                        <div className="flex flex-col gap-1 mt-1 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDuration(video.duration)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Created: {formatDate(video.createdTime)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Modified: {formatDate(video.modifiedTime)}
                          </span>
                          <Badge variant="outline" className="text-xs mt-1">
                            ID: {video.videoId}
                          </Badge>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {isLoadingMore && (
            <div className="flex justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}

          {hasMore && !isLoadingMore && processedVideos.length > 0 && (
            <div className="flex justify-center py-4">
              <Button variant="outline" onClick={onLoadMore}>
                Load More Videos
              </Button>
            </div>
          )}
        </div>

        <DialogFooter className="flex-shrink-0">
          <Button 
            variant="outline" 
            onClick={() => {
              onOpenChange(false);
              setSelectedVideo(null);
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!selectedVideo || isSubmitting}
            className="bg-primary hover:bg-secondary"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Adding...
              </>
            ) : (
              'Add Video'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
const Classrooms = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [classrooms, setClassrooms] = useState([]);
  const [groupedClassrooms, setGroupedClassrooms] = useState({});
  const [departments, setDepartments] = useState([]);
  const [batches, setBatches] = useState([]);
  const [vimeoVideos, setVimeoVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isAddVideoDialogOpen, setIsAddVideoDialogOpen] = useState(false);
  const [isPlayVideoDialogOpen, setIsPlayVideoDialogOpen] = useState(false);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [selectedClassroomId, setSelectedClassroomId] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [videoToSchedule, setVideoToSchedule] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    departmentId: '',
    batchId: '',
  });
  const [videoPage, setVideoPage] = useState(1);
  const [hasMoreVideos, setHasMoreVideos] = useState(true);
  const [isLoadingMoreVideos, setIsLoadingMoreVideos] = useState(false);
  
  // New state for filters and search
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('all');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [viewMode, setViewMode] = useState('cards'); // 'cards', 'list', or 'table'
  const [activeTab, setActiveTab] = useState('all');

  // Fetch departments, batches, and classrooms
  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      try {
        const [deptResponse, batchResponse] = await Promise.all([
          classroomService.getDepartments(),
          classroomService.getBatches(),
        ]);
        setDepartments(deptResponse);
        setBatches(batchResponse);
        const classroomPromises = batchResponse.map((batch) =>
          classroomService.getClassroomsByBatch(batch._id)
        );
        const classroomResponses = await Promise.all(classroomPromises);
        const allClassrooms = classroomResponses.flatMap((res) => res);
        setClassrooms(allClassrooms);
        groupClassrooms(allClassrooms);
      } catch (error) {
        console.error('Failed to fetch initial data:', error);
        toast({
          title: 'Error',
          description: error.response?.data?.message || 'Failed to load data',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    if (user?.role === 'admin') {
      fetchInitialData();
    }
  }, [user, toast]);

  // Fetch Vimeo videos with pagination
  useEffect(() => {
    const fetchVimeoVideos = async () => {
      try {
        setIsLoadingMoreVideos(true);
        const response = await classroomService.getVimeoVideos(videoPage, 50);
        if (videoPage === 1) {
          setVimeoVideos(response.videos || response);
        } else {
          setVimeoVideos((prev) => [...prev, ...(response.videos || response)]);
        }
        setHasMoreVideos(response.pagination?.hasMore || response.length === 50);
      } catch (error) {
        console.error('Failed to fetch Vimeo videos:', error);
        toast({
          title: 'Error',
          description: error.response?.data?.message || 'Failed to load Vimeo videos',
          variant: 'destructive',
        });
      } finally {
        setIsLoadingMoreVideos(false);
      }
    };

    if (user?.role === 'admin') {
      fetchVimeoVideos();
    }
  }, [user, videoPage, toast]);

  // Group classrooms by batch and department
  const groupClassrooms = (classroomList) => {
    const grouped = {};
    classroomList.forEach(classroom => {
      const batchId = classroom.batch?._id || 'unknown';
      const batchName = classroom.batch?.year || 'Unknown Batch';
      const deptId = classroom.department?._id || 'unknown';
      const deptName = classroom.department?.name || 'Unknown Department';
      
      if (!grouped[batchId]) {
        grouped[batchId] = {
          id: batchId,
          name: batchName,
          departments: {}
        };
      }
      
      if (!grouped[batchId].departments[deptId]) {
        grouped[batchId].departments[deptId] = {
          id: deptId,
          name: deptName,
          classrooms: []
        };
      }
      
      grouped[batchId].departments[deptId].classrooms.push(classroom);
    });
    
    setGroupedClassrooms(grouped);
  };

  // Filter classrooms based on search term, batch, and department
  const filteredClassrooms = useMemo(() => {
    let filtered = [...classrooms];
    
    // Filter by search term
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(classroom => 
        classroom.name.toLowerCase().includes(search) ||
        classroom.department?.name.toLowerCase().includes(search) ||
        classroom.batch?.year.toString().includes(search) ||
        classroom.videos.some(video => video.title.toLowerCase().includes(search))
      );
    }
    
    // Filter by batch
    if (selectedBatch !== 'all') {
      filtered = filtered.filter(classroom => classroom.batch?._id === selectedBatch);
    }
    
    // Filter by department
    if (selectedDepartment !== 'all') {
      filtered = filtered.filter(classroom => classroom.department?._id === selectedDepartment);
    }
    
    return filtered;
  }, [classrooms, searchTerm, selectedBatch, selectedDepartment]);

  // Group filtered classrooms
  const filteredGroupedClassrooms = useMemo(() => {
    const grouped = {};
    
    filteredClassrooms.forEach(classroom => {
      const batchId = classroom.batch?._id || 'unknown';
      const batchName = classroom.batch?.year || 'Unknown Batch';
      const deptId = classroom.department?._id || 'unknown';
      const deptName = classroom.department?.name || 'Unknown Department';
      
      if (!grouped[batchId]) {
        grouped[batchId] = {
          id: batchId,
          name: batchName,
          departments: {}
        };
      }
      
      if (!grouped[batchId].departments[deptId]) {
        grouped[batchId].departments[deptId] = {
          id: deptId,
          name: deptName,
          classrooms: []
        };
      }
      
      grouped[batchId].departments[deptId].classrooms.push(classroom);
    });
    
    return grouped;
  }, [filteredClassrooms]);

  // Get stats for dashboard
  const stats = useMemo(() => {
    return {
      totalClassrooms: classrooms.length,
      totalBatches: Object.keys(groupedClassrooms).length,
      totalDepartments: departments.length,
      totalVideos: classrooms.reduce((sum, classroom) => sum + classroom.videos.length, 0)
    };
  }, [classrooms, groupedClassrooms, departments]);

  // Handle create classroom
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await classroomService.createClassroom(formData);
      const updatedClassrooms = [...classrooms, response];
      setClassrooms(updatedClassrooms);
      groupClassrooms(updatedClassrooms);
      setIsCreateDialogOpen(false);
      setFormData({ name: '', departmentId: '', batchId: '' });
      toast({
        title: 'Success',
        description: 'Classroom created successfully!',
      });
    } catch (error) {
      console.error('Failed to create classroom:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to create classroom',
        variant: 'destructive',
      });
    }
  };

  // Handle add video submission
  const handleAddVideoSubmit = async (classroomId, videoData) => {
    const response = await classroomService.addVideoToClassroom(classroomId, {
      videoId: videoData.videoId,
      title: videoData.title,
    });
    const updatedClassrooms = classrooms.map(cls => 
      cls._id === classroomId ? response : cls
    );
    setClassrooms(updatedClassrooms);
    groupClassrooms(updatedClassrooms);
    return response;
  };

  // Handle remove video
  const handleRemoveVideo = async (classroomId, videoId) => {
    try {
      const response = await classroomService.removeVideoFromClassroom(classroomId, videoId);
      const updatedClassrooms = classrooms.map(cls => 
        cls._id === classroomId ? response : cls
      );
      setClassrooms(updatedClassrooms);
      groupClassrooms(updatedClassrooms);
      toast({
        title: 'Success',
        description: 'Video removed from classroom!',
      });
    } catch (error) {
      console.error('Failed to remove video:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to remove video',
        variant: 'destructive',
      });
    }
  };

  // Handle video play
  const handlePlayVideo = (video) => {
    setSelectedVideo(video);
    setIsPlayVideoDialogOpen(true);
    setVideoLoading(true);
    setVideoError(false);
  };

  // Handle video load and error
  const handleVideoLoad = () => {
    setVideoLoading(false);
  };

  const handleVideoError = () => {
    setVideoLoading(false);
    setVideoError(true);
    toast({
      title: 'Error',
      description: `Failed to load video: ${selectedVideo?.videoId}`,
      variant: 'destructive',
    });
  };

  // Load more videos
  const handleLoadMoreVideos = useCallback(() => {
    if (!isLoadingMoreVideos && hasMoreVideos) {
      setVideoPage((prev) => prev + 1);
    }
  }, [isLoadingMoreVideos, hasMoreVideos]);

  // Toggle section expansion
  const toggleSection = (batchId, deptId) => {
    const key = `${batchId}-${deptId}`;
    setExpandedSections(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Handle schedule video
  const handleScheduleVideo = (video, classroomId) => {
    setVideoToSchedule(video);
    setSelectedClassroomId(classroomId);
    setIsScheduleDialogOpen(true);
  };

  // Reset filters
  const resetFilters = () => {
    setSearchTerm('');
    setSelectedBatch('all');
    setSelectedDepartment('all');
  };

  // Render classroom cards
  const renderClassroomCard = (classroom) => (
    <Card key={classroom._id} className="h-full transition-all hover:shadow-md">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl">{classroom.name}</CardTitle>
            <CardDescription className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                {classroom.department?.name}
              </Badge>
              <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                {classroom.batch?.year}
              </Badge>
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="border-primary-600 text-primary-600 hover:bg-primary-50"
            onClick={() => {
              setSelectedClassroomId(classroom._id);
              setIsAddVideoDialogOpen(true);
            }}
            disabled={vimeoVideos.length === 0}
          >
            <Plus className="h-4 w-4 mr-1" />
            Add Video
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-sm text-gray-500 mb-2">
          {classroom.videos.length} video{classroom.videos.length !== 1 ? 's' : ''}
        </div>
        {classroom.videos.length === 0 ? (
          <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-md">
            No videos
            </div>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {classroom.videos.map(video => (
              <div key={video._id} className="flex justify-between items-center p-2 bg-gray-50 rounded-md hover:bg-gray-100">
                <div className="truncate flex-1">{video.title}</div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-primary-600"
                    onClick={() => handlePlayVideo(video)}
                  >
                    <Play className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-blue-600"
                    onClick={() => handleScheduleVideo(video, classroom._id)}
                  >
                    <Calendar className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-red-600"
                    onClick={() => handleRemoveVideo(classroom._id, video.videoId)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  // Render classroom list item
  const renderClassroomListItem = (classroom) => (
    <div key={classroom._id} className="border rounded-md p-4 hover:shadow-sm transition-all">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-medium text-lg">{classroom.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              {classroom.department?.name}
            </Badge>
            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
              {classroom.batch?.year}
            </Badge>
            <span className="text-sm text-gray-500">
              {classroom.videos.length} video{classroom.videos.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="border-primary-600 text-primary-600 hover:bg-primary-50"
          onClick={() => {
            setSelectedClassroomId(classroom._id);
            setIsAddVideoDialogOpen(true);
          }}
          disabled={vimeoVideos.length === 0}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Video
        </Button>
      </div>
      
      {classroom.videos.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium mb-2">Videos</h4>
          <div className="space-y-2">
            {classroom.videos.map(video => (
              <div key={video._id} className="flex justify-between items-center p-2 bg-gray-50 rounded-md hover:bg-gray-100">
                <div className="truncate flex-1">{video.title}</div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-primary-600"
                    onClick={() => handlePlayVideo(video)}
                  >
                    <Play className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-blue-600"
                    onClick={() => handleScheduleVideo(video, classroom._id)}
                  >
                    <Calendar className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-red-600"
                    onClick={() => handleRemoveVideo(classroom._id, video.videoId)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <MainLayout requiredRole="admin">
      <div className="mb-6">
        <h1 className="text-3xl font-heading font-bold">Classroom Management</h1>
        <p className="text-gray-500 mt-1">Manage your classrooms, videos, and schedules</p>
      </div>

      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-sm font-medium">Total Classrooms</p>
                <h3 className="text-3xl font-bold mt-1">{stats.totalClassrooms}</h3>
              </div>
              <div className="h-12 w-12 bg-blue-500 rounded-full flex items-center justify-center text-white">
                <School className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-600 text-sm font-medium">Total Batches</p>
                <h3 className="text-3xl font-bold mt-1">{stats.totalBatches}</h3>
              </div>
              <div className="h-12 w-12 bg-purple-500 rounded-full flex items-center justify-center text-white">
                <Users className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-600 text-sm font-medium">Total Departments</p>
                <h3 className="text-3xl font-bold mt-1">{stats.totalDepartments}</h3>
              </div>
              <div className="h-12 w-12 bg-green-500 rounded-full flex items-center justify-center text-white">
                <BookOpen className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-amber-600 text-sm font-medium">Total Videos</p>
                <h3 className="text-3xl font-bold mt-1">{stats.totalVideos}</h3>
              </div>
              <div className="h-12 w-12 bg-amber-500 rounded-full flex items-center justify-center text-white">
                <Video className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <div className="bg-white rounded-lg border shadow-sm p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-4">
          <div className="flex-1 w-full md:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search classrooms, departments, or videos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full"
              />
              {searchTerm && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-2 h-6 w-6 p-0"
                  onClick={() => setSearchTerm('')}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <Select value={selectedBatch} onValueChange={setSelectedBatch}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="All Batches" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Batches</SelectItem>
                {batches.map(batch => (
                  <SelectItem key={batch._id} value={batch._id}>
                    {batch.year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map(dept => (
                  <SelectItem key={dept._id} value={dept._id}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <div className="flex border rounded-md">
              <Button
                variant={viewMode === 'cards' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('cards')}
                className="rounded-r-none"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="rounded-l-none rounded-r-none"
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'table' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('table')}
                className="rounded-l-none"
              >
                <Layers className="h-4 w-4" />
              </Button>
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={resetFilters}
              disabled={!searchTerm && selectedBatch === 'all' && selectedDepartment === 'all'}
            >
              <X className="h-4 w-4 mr-1" />
              Reset
            </Button>
            
            <Button
              className="bg-primary hover:bg-primary-700 text-white ml-auto"
              onClick={() => setIsCreateDialogOpen(true)}
              disabled={departments.length === 0 || batches.length === 0}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Classroom
            </Button>
          </div>
        </div>
        
        {(searchTerm || selectedBatch !== 'all' || selectedDepartment !== 'all') && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Filter className="h-4 w-4" />
            <span>
              Showing {filteredClassrooms.length} of {classrooms.length} classrooms
              {searchTerm && <span className="ml-1">matching "{searchTerm}"</span>}
              {selectedBatch !== 'all' && (
                <span className="ml-1">in batch {batches.find(b => b._id === selectedBatch)?.year}</span>
              )}
              {selectedDepartment !== 'all' && (
                <span className="ml-1">in {departments.find(d => d._id === selectedDepartment)?.name} department</span>
              )}
            </span>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-12 w-12 animate-spin text-primary-600" />
        </div>
      ) : filteredClassrooms.length === 0 ? (
        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-lg text-gray-500 mb-4">No classrooms found</p>
            <Button
              onClick={() => setIsCreateDialogOpen(true)}
              disabled={departments.length === 0 || batches.length === 0}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Classroom
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="all">All Classrooms</TabsTrigger>
              <TabsTrigger value="byBatch">By Batch</TabsTrigger>
              <TabsTrigger value="byDepartment">By Department</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all">
              {viewMode === 'cards' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredClassrooms.map(classroom => renderClassroomCard(classroom))}
                </div>
              ) : viewMode === 'list' ? (
                <div className="space-y-4">
                  {filteredClassrooms.map(classroom => renderClassroomListItem(classroom))}
                </div>
              ) : (
                <Card>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Batch</TableHead>
                        <TableHead>Videos</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredClassrooms.map(classroom => (
                        <TableRow key={classroom._id}>
                          <TableCell className="font-medium">{classroom.name}</TableCell>
                          <TableCell>{classroom.department?.name}</TableCell>
                          <TableCell>{classroom.batch?.year}</TableCell>
                          <TableCell>{classroom.videos.length}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="border-primary-600 text-primary-600 hover:bg-primary-50"
                                onClick={() => {
                                  setSelectedClassroomId(classroom._id);
                                  setIsAddVideoDialogOpen(true);
                                }}
                                disabled={vimeoVideos.length === 0}
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                Add Video
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => {
                                  // Handle delete classroom (not implemented in original code)
                                  toast({
                                    title: "Not implemented",
                                    description: "Delete classroom functionality not implemented",
                                  });
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              )}
            </TabsContent>
            
            <TabsContent value="byBatch">
              <Accordion type="multiple" defaultValue={Object.keys(filteredGroupedClassrooms)}>
                {Object.values(filteredGroupedClassrooms).map(batch => (
                  <AccordionItem key={batch.id} value={batch.id}>
                    <AccordionTrigger className="hover:bg-gray-50 px-4 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-purple-600" />
                        <span>Batch: {batch.name}</span>
                        <Badge className="ml-2 bg-purple-100 text-purple-800 hover:bg-purple-200">
                          {Object.values(batch.departments).reduce(
                            (sum, dept) => sum + dept.classrooms.length, 0
                          )} classrooms
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4">
                      <div className="pl-6 border-l-2 border-gray-200 space-y-6 mt-2">
                        {Object.values(batch.departments).map(dept => (
                          <div key={dept.id} className="pt-2">
                            <div className="flex items-center gap-2 mb-3">
                              <BookOpen className="h-5 w-5 text-blue-600" />
                              <h3 className="text-lg font-medium">{dept.name}</h3>
                              <Badge className="ml-1 bg-blue-100 text-blue-800 hover:bg-blue-200">
                                {dept.classrooms.length} classroom{dept.classrooms.length !== 1 ? 's' : ''}
                              </Badge>
                            </div>
                            
                            {viewMode === 'cards' ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pl-7">
                                {dept.classrooms.map(classroom => renderClassroomCard(classroom))}
                              </div>
                            ) : (
                              <div className="space-y-4 pl-7">
                                {dept.classrooms.map(classroom => renderClassroomListItem(classroom))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </TabsContent>
            
            <TabsContent value="byDepartment">
              <div className="space-y-6">
                {departments.map(department => {
                  const deptClassrooms = filteredClassrooms.filter(
                    classroom => classroom.department?._id === department._id
                  );
                  
                  if (deptClassrooms.length === 0) return null;
                  
                  return (
                    <Card key={department._id} className="border border-gray-200 shadow-sm">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xl flex items-center">
                          <BookOpen className="h-5 w-5 text-blue-600 mr-2" />
                          <span>{department.name}</span>
                          <Badge className="ml-3 bg-blue-100 text-blue-800 hover:bg-blue-200">
                            {deptClassrooms.length} classroom{deptClassrooms.length !== 1 ? 's' : ''}
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {viewMode === 'cards' ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {deptClassrooms.map(classroom => renderClassroomCard(classroom))}
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {deptClassrooms.map(classroom => renderClassroomListItem(classroom))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Create Classroom Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Classroom</DialogTitle>
            <DialogDescription>
              Enter details to create a new classroom.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="e.g., AYUR 40TH BATCH"
                  className="border-gray-300 focus:border-primary-600 focus:ring-primary-600"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="departmentId">Department</Label>
                <Select
                  value={formData.departmentId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, departmentId: value })
                  }
                  required
                >
                  <SelectTrigger className="border-gray-300 focus:border-primary-600 focus:ring-primary-600">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept._id} value={dept._id}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="batchId">Batch</Label>
                <Select
                  value={formData.batchId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, batchId: value })
                  }
                  required
                >
                  <SelectTrigger className="border-gray-300 focus:border-primary-600 focus:ring-primary-600">
                    <SelectValue placeholder="Select batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch._id} value={batch._id}>
                        {batch.year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={() => setIsCreateDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-primary-600 hover:bg-primary-700 text-white"
              >
                Create
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Enhanced Add Video Dialog */}
      <EnhancedVideoSelector
        open={isAddVideoDialogOpen}
        onOpenChange={setIsAddVideoDialogOpen}
        vimeoVideos={vimeoVideos}
        onLoadMore={handleLoadMoreVideos}
        hasMore={hasMoreVideos}
        isLoadingMore={isLoadingMoreVideos}
        classroomId={selectedClassroomId}
        onSubmit={handleAddVideoSubmit}
      />

      {/* Play Video Dialog */}
      <Dialog open={isPlayVideoDialogOpen} onOpenChange={setIsPlayVideoDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedVideo?.title}</DialogTitle>
            <DialogDescription>Watch the video below.</DialogDescription>
          </DialogHeader>
          <div
            className={cn(
              'relative w-full aspect-video rounded-lg overflow-hidden bg-gray-50',
              'border border-gray-200 shadow-sm transition-shadow hover:shadow-md'
            )}
          >
            {videoLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100/80">
                <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
              </div>
            )}
            {videoError ? (
              <div className="absolute inset-0 flex items-center justify-center bg-red-50 text-red-600 text-sm">
                Failed to load video
              </div>
            ) : (
              selectedVideo && (
                <Vimeo
                  video={selectedVideo.videoId}
                  className="w-full h-full"
                  autoplay={true}
                  controls
                  color="6b21a8"
                  title={false}
                  byline={false}
                  portrait={false}
                  onReady={handleVideoLoad}
                  onError={handleVideoError}
                />
              )
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
              onClick={() => setIsPlayVideoDialogOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Schedule Class Dialog */}
      <ScheduleClassDialog
        open={isScheduleDialogOpen}
        onOpenChange={setIsScheduleDialogOpen}
        classroomId={selectedClassroomId}
        video={videoToSchedule}
        onScheduled={(updatedClassroom) => {
          const updatedClassrooms = classrooms.map(cls => 
            cls._id === selectedClassroomId ? updatedClassroom : cls
          );
          setClassrooms(updatedClassrooms);
          groupClassrooms(updatedClassrooms);
        }}
      />
    </MainLayout>
  );
};

export default Classrooms;