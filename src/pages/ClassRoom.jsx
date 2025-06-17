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
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
import Vimeo from '@u-wave/react-vimeo';
import classroomService from '@/lib/classroomService';
import { cn } from '@/lib/utils';
import ScheduleClassDialog from './ScheduleClass';

// Enhanced Video Selector Component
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
            className="bg-primary-600 hover:bg-primary-700"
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

  return (
    <MainLayout requiredRole="admin">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-heading font-bold">Classrooms</h1>
        <Button
          className="bg-primary hover:bg-primary-700 text-white"
          onClick={() => setIsCreateDialogOpen(true)}
          disabled={departments.length === 0 || batches.length === 0}
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Classroom
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-12 w-12 animate-spin text-primary-600" />
        </div>
      ) : Object.keys(groupedClassrooms).length === 0 ? (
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
          {Object.values(groupedClassrooms).map(batch => (
            <Card key={batch.id} className="border border-gray-200 shadow-sm">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center">
                  <span className="mr-2">Batch: {batch.name}</span>
                  <Badge variant="outline" className="text-sm font-normal ml-2">
                    {Object.keys(batch.departments).length} departments
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {Object.values(batch.departments).map(dept => {
                  const sectionKey = `${batch.id}-${dept.id}`;
                  const isExpanded = expandedSections[sectionKey] !== false;
                  
                  return (
                    <div key={dept.id} className="border rounded-lg">
                      <div
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-t-lg cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => toggleSection(batch.id, dept.id)}
                      >
                        <div className="flex items-center">
                          {isExpanded ? (
                            <ChevronDown className="h-5 w-5 text-gray-500 mr-2" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-gray-500 mr-2" />
                          )}
                          <h3 className="text-lg font-medium">{dept.name}</h3>
                          <Badge className="ml-3 bg-primary-100 text-primary-800 hover:bg-primary-200">
                            {dept.classrooms.length} classroom{dept.classrooms.length !== 1 ? 's' : ''}
                          </Badge>
                        </div>
                      </div>
                      
                      {isExpanded && (
                        <div className="p-4">
                          {dept.classrooms.map(classroom => (
                            <Card key={classroom._id} className="mb-4 border-gray-200">
                              <CardHeader className="pb-2">
                                <div className="flex justify-between items-center">
                                  <CardTitle className="text-xl">{classroom.name}</CardTitle>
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
                                {classroom.videos.length === 0 ? (
                                  <div className="text-center py-6 text-gray-500">
                                    No videos added yet
                                  </div>
                                ) : (
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Title</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {classroom.videos.map(video => (
                                        <TableRow key={video._id}>
                                          <TableCell>{video.title}</TableCell>
                                          <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                              <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-primary-600 hover:text-primary-700"
                                                onClick={() => handlePlayVideo(video)}
                                              >
                                                <Play className="h-4 w-4 mr-1" />
                                                Play
                                              </Button>
                                              <Button
                                                variant="outline"
                                                size="sm"
                                                className="text-blue-600 hover:text-blue-700"
                                                onClick={() => handleScheduleVideo(video, classroom._id)}
                                              >
                                                <Calendar className="h-4 w-4 mr-1" />
                                                Schedule
                                              </Button>
                                              <Button
                                                variant="destructive"
                                                size="sm"
                                                className="bg-red-600 hover:bg-red-700 text-white"
                                                onClick={() => handleRemoveVideo(classroom._id, video.videoId)}
                                              >
                                                <Trash2 className="h-4 w-4 mr-1" />
                                                Remove
                                              </Button>
                                            </div>
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                )}
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          ))}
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
        onVideoSelect={() => {}} // Not used since we handle submission directly
        selectedVideoId={null} // Not needed since we track selection internally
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