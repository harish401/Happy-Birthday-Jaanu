import React, { useState, useEffect, useRef, useCallback } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Loader2, Play, Clock, Users, BookOpen, Calendar, Eye, Filter, ChevronRight, Video, Lock, AlertCircle, CheckCircle } from 'lucide-react';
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
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import Vimeo from '@u-wave/react-vimeo';
import classroomService from '@/lib/classroomService';
import studentService from '@/lib/studentService';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { useNavigate } from 'react-router-dom';


let utcToZonedTime;
try {
  utcToZonedTime = require('date-fns-tz').utcToZonedTime;
} catch (e) {
  console.warn('utcToZonedTime not available, using manual IST conversion');
  utcToZonedTime = (date, _timezone) => new Date(date.getTime() + (5.5 * 60 * 60 * 1000));
}

const StudentClassrooms = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [classroomVideos, setClassroomVideos] = useState([]);
  const [otherVideos, setOtherVideos] = useState([]);
  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlayVideoDialogOpen, setIsPlayVideoDialogOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState('all');
  const [availableBatches, setAvailableBatches] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [openClassrooms, setOpenClassrooms] = useState(new Set());
  
  // New state for access control
  const [videoAccessStatus, setVideoAccessStatus] = useState({});
  const [videoProgress, setVideoProgress] = useState(0);
  const [isAccessModalOpen, setIsAccessModalOpen] = useState(false);
  const [accessError, setAccessError] = useState('');
  const [progressThreshold, setProgressThreshold] = useState(80);
  const [showProgressWarning, setShowProgressWarning] = useState(false);
  const [watchStartTime, setWatchStartTime] = useState(null);
  const [currentVideoTime, setCurrentVideoTime] = useState(0);
const [videoDuration, setVideoDuration] = useState(0);
const [hasReachedThreshold, setHasReachedThreshold] = useState(false);
  const progressIntervalRef = useRef(null);
  const vimeoPlayerRef = useRef(null);
  const getVideoAccessStatus = (video) => {
    const key = `${video.classroomId}-${video.videoId}`;
    const status = videoAccessStatus[key] || {
      accessCount: 0,
      viewCount: 0,
      lastWatchedPercentage: 0,
      canAccess: true
    };
    
    // If video has been completed (100%), restrict further access
    if (status.lastWatchedPercentage >= 100 && status.viewCount > 0) {
      return {
        ...status,
        canAccess: false
      };
    }
    
    return status;
  };
  useEffect(() => {
    const fetchVideosAndBatches = async () => {
      setIsLoading(true);
      try {
        if (!user?._id) {
          throw new Error('User information missing');
        }

        const studentData = await studentService.getStudentByUserId(user._id);
        if (!studentData?._id) {
          throw new Error('Student profile not found');
        }
        setStudent(studentData);

        // Fetch classroom-specific videos
        const classrooms = await classroomService.getClassroomsByBatch(studentData.batch._id);
        const classroomVideos = classrooms.flatMap(classroom =>
          classroom.videos.map(video => ({
            ...video,
            classroomId: classroom._id,
            classroomName: classroom.name,
            department: classroom.department,
            batch: classroom.batch,
          })),
        );
        
        setClassroomVideos(classroomVideos);

        // Fetch access status for all videos
        await fetchVideoAccessStatuses(studentData._id, classroomVideos);

        // Fetch non-classroom videos
        const videos = await classroomService.getVideosForStudent(studentData._id, {
          excludeClassroomVideos: true,
        });
        setOtherVideos(videos);

        // Extract unique batches
        const batches = [
          { _id: 'all', year: 'All Batches' },
          ...new Map(
            videos
              .filter((video) => video.batch)
              .map((video) => [video.batch._id, video.batch]),
          ).values(),
        ];
        setAvailableBatches(batches);

      } catch (error) {
        console.error('Failed to fetch videos:', error);
        const message = error.response?.data?.message || error.message || 'Failed to load videos';
        toast({ title: 'Error', description: message, variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    };

    if (user?.role === 'student') {
      fetchVideosAndBatches();
    }
  }, [user, toast]);

  // Fetch access statuses for all videos
  const fetchVideoAccessStatuses = async (studentId, videos) => {
    const statusPromises = videos.map(async (video) => {
      try {
        const stats = await classroomService.getVideoAccessStats(
          studentId,
          video.classroomId,
          video.videoId
        );
        return {
          key: `${video.classroomId}-${video.videoId}`,
          status: stats
        };
      } catch (error) {
        console.error(`Failed to fetch access status for video ${video.videoId}:`, error);
        return {
          key: `${video.classroomId}-${video.videoId}`,
          status: {
            accessCount: 0,
            viewCount: 0,
            lastWatchedPercentage: 0,
            canAccess: true
          }
        };
      }
    });

    const statuses = await Promise.all(statusPromises);
    const statusMap = {};
    statuses.forEach(({ key, status }) => {
      statusMap[key] = status;
    });
    setVideoAccessStatus(statusMap);
  };

  // Get access status for a video


  // Group classroom videos by classroom
  const groupedClassroomVideos = classroomVideos.reduce((acc, video) => {
    if (!acc[video.classroomId]) {
      acc[video.classroomId] = {
        _id: video.classroomId,
        name: video.classroomName,
        department: video.department,
        batch: video.batch,
        videos: [],
      };
    }
    acc[video.classroomId].videos.push(video);
    return acc;
  }, {});

  // Filter functions remain the same
  const filteredClassroomVideos = Object.values(groupedClassroomVideos)
    .map(classroom => ({
      ...classroom,
      videos: classroom.videos.filter(video => {
        const matchesSearch =
          video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          video.classroomName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || video.status === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    }))
    .filter(classroom => classroom.videos.length > 0);

  const filteredOtherVideos = otherVideos.filter((video) => {
    const matchesSearch =
      video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      video.classroomName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBatch = selectedBatch === 'all' || video.batch?._id === selectedBatch;
    const matchesStatus = statusFilter === 'all' || video.status === statusFilter;
    return matchesSearch && matchesBatch && matchesStatus;
  });
const navigate = useNavigate();
  // Enhanced video play handler with access control
  const handlePlayVideo = async (video) => {
    try {
      // Check access first
      const accessStatus = getVideoAccessStatus(video);
      
      if (accessStatus.lastWatchedPercentage >= 100 && accessStatus.viewCount > 0) {
        setAccessError('You have already completed this video. Access is now restricted.');
        setIsAccessModalOpen(true);
        return;
      }
  
      const accessCheck = await classroomService.checkVideoAccess(
        student._id,
        video.classroomId,
        video.videoId
      );
  
      if (!accessCheck.canAccess) {
        setAccessError(accessCheck.reason);
        setIsAccessModalOpen(true);
        return;
      }
  
      // Navigate to video player page instead of opening dialog
      navigate(`/student/video/${video.classroomId}/${video.videoId}`);
  
    } catch (error) {
      console.error('Failed to access video:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to access video',
        variant: 'destructive',
      });
    }
  };  

  // Enhanced video progress handler
  const handleVideoProgress = useCallback(async (state) => {
    if (!selectedVideo || !student) return;
  
    const watchedPercentage = Math.round(state.percent * 100);
    const watchedDuration = Math.floor(state.seconds);
    
    // Update current time and duration
    setCurrentVideoTime(watchedDuration);
    setVideoDuration(Math.floor(state.duration || 0));
    setVideoProgress(watchedPercentage);
  
    // Track if threshold is reached
    if (watchedPercentage >= progressThreshold && !hasReachedThreshold) {
      setHasReachedThreshold(true);
      toast({
        title: 'Great job!',
        description: 'You\'ve reached the minimum watch requirement!',
        duration: 3000,
      });
    }
  
    // Show progress warnings
    if (watchedPercentage >= progressThreshold - 10 && watchedPercentage < progressThreshold) {
      if (!showProgressWarning) {
        setShowProgressWarning(true);
        toast({
          title: 'Almost there!',
          description: `Watch ${progressThreshold - watchedPercentage}% more to complete`,
          duration: 3000,
        });
      }
    }
  
    // Update progress on server every 10% or when threshold is reached
    if (watchedPercentage % 10 === 0 || watchedPercentage >= progressThreshold) {
      try {
        await classroomService.updateVideoProgress(
          student._id,
          selectedVideo.classroomId,
          selectedVideo.videoId,
          watchedPercentage,
          watchedDuration,
          watchedPercentage >= progressThreshold
        );
      } catch (error) {
        console.error('Failed to update video progress:', error);
      }
    }
  }, [selectedVideo, student, progressThreshold, hasReachedThreshold, showProgressWarning, toast]);
  

  // Video event handlers
  const handleVideoLoad = () => {
    setVideoLoading(false);
    setVideoError(false);
  };

  const handleVideoError = () => {
    setVideoLoading(false);
    setVideoError(true);
    toast({
      title: 'Video Error',
      description: 'Failed to load video. Please try again.',
      variant: 'destructive',
    });
  };

  const handleVideoEnd = async () => {
    if (!selectedVideo || !student) return;
  
    try {
      // Mark video as 100% complete
      await classroomService.updateVideoProgress(
        student._id,
        selectedVideo.classroomId,
        selectedVideo.videoId,
        100,
        videoDuration,
        true
      );
  
      // Update local access status - mark as completed and restrict
      const key = `${selectedVideo.classroomId}-${selectedVideo.videoId}`;
      setVideoAccessStatus(prev => ({
        ...prev,
        [key]: {
          ...prev[key],
          viewCount: (prev[key]?.viewCount || 0) + 1,
          lastWatchedPercentage: 100,
          canAccess: false // Restrict access after completion
        }
      }));
  
      toast({
        title: 'Video Completed!',
        description: 'You have successfully completed this video. Access is now restricted.',
        duration: 5000,
      });
  
      // Auto-close dialog after completion
      setTimeout(() => {
        setIsPlayVideoDialogOpen(false);
      }, 2000);
  
    } catch (error) {
      console.error('Failed to record video completion:', error);
    }
  };

  // Enhanced access badge component
  const getAccessBadge = (video) => {
    const accessStatus = getVideoAccessStatus(video);
    const maxAccess = video.maxAccessCount || 2;
    const remaining = maxAccess - accessStatus.accessCount;
  
    if (video.status === 'scheduled') {
      return (
        <Badge className="bg-blue-100 text-blue-800 flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Scheduled
        </Badge>
      );
    }
  
    if (video.status === 'expired') {
      return (
        <Badge className="bg-red-100 text-red-800 flex items-center gap-1">
          <Lock className="h-3 w-3" />
          Expired
        </Badge>
      );
    }
  
    // Check if completed (100%)
    if (accessStatus.lastWatchedPercentage >= 100) {
      return (
        <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
          <CheckCircle className="h-3 w-3" />
          Completed
        </Badge>
      );
    }
  
    if (!accessStatus.canAccess) {
      return (
        <Badge className="bg-red-100 text-red-800 flex items-center gap-1">
          <Lock className="h-3 w-3" />
          Restricted
        </Badge>
      );
    }
  
    if (remaining <= 0) {
      return (
        <Badge className="bg-gray-100 text-gray-800 flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          No access left
        </Badge>
      );
    }
  
    if (remaining === 1) {
      return (
        <Badge className="bg-yellow-100 text-yellow-800 flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          Last access
        </Badge>
      );
    }
  
    return (
      <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
        <CheckCircle className="h-3 w-3" />
        {remaining} left
      </Badge>
    );
  };
  

  // Enhanced ClassroomVideoItem component
  const ClassroomVideoItem = ({ video, onPlay }) => {
    const assignment = getAssignmentType(video);
    const accessStatus = getVideoAccessStatus(video);
    const isLocked = !accessStatus.canAccess || video.status === 'expired';

    return (
      <div className={cn(
        "flex items-center space-x-4 p-3 rounded-lg border transition-all",
        isLocked 
          ? "border-red-100 bg-red-50/30" 
          : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
      )}>
        <div className="flex-shrink-0 w-16 h-12 bg-gray-100 rounded-md overflow-hidden relative">
          {video.thumbnail ? (
            <img
              src={video.thumbnail}
              alt={video.title}
              className={cn("w-full h-full object-cover", isLocked && "opacity-50")}
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center absolute inset-0"
               style={{ display: video.thumbnail ? 'none' : 'flex' }}>
            <Video className={cn("h-4 w-4 text-gray-400", isLocked && "opacity-50")} />
          </div>
          {video.duration && (
            <div className="absolute bottom-0 right-0 bg-black/70 text-white px-1 py-0.5 text-xs rounded-tl">
              {formatDuration(video.duration)}
            </div>
          )}
          {isLocked && (
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
              <Lock className="h-4 w-4 text-white" />
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <h4 className={cn("font-medium text-sm line-clamp-1 mb-1", isLocked && "text-gray-500")}>
            {video.title}
          </h4>
          <div className="flex items-center space-x-4 text-xs text-gray-500">
            <div className="flex items-center space-x-1">
              <Calendar className="h-3 w-3" />
              <span>{formatDateInIST(video.uploadedAt)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="h-3 w-3" />
              <span>{video.duration ? formatDuration(video.duration) : 'N/A'}</span>
            </div>
          </div>
          
          {/* Progress indicator */}
          {accessStatus.lastWatchedPercentage > 0 && (
            <div className="mt-2">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>Progress:</span>
                <div className="flex-1 max-w-32">
                  <Progress 
                    value={accessStatus.lastWatchedPercentage} 
                    className="h-1"
                  />
                </div>
                <span>{accessStatus.lastWatchedPercentage}%</span>
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          {getAccessBadge(video)}
          {!isLocked && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={() => onPlay(video)}
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    <Play className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Play Video</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      </div>
    );
  };
  const handleCloseDialog = () => {
    setIsPlayVideoDialogOpen(false);
    setVideoProgress(0);
    setCurrentVideoTime(0);
    setVideoDuration(0);
    setShowProgressWarning(false);
    setHasReachedThreshold(false);
    
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }
    
    // Clean up player reference
    if (vimeoPlayerRef.current) {
      vimeoPlayerRef.current = null;
    }
  };
  // Enhanced VideoCard component
  const VideoCard = ({ video }) => {
    const assignment = getAssignmentType(video);
    const AssignmentIcon = assignment.icon;
    const accessStatus = getVideoAccessStatus(video);
    const isLocked = !accessStatus.canAccess || video.status === 'expired';

    return (
      <Card className={cn(
        "group transition-all duration-300 border-gray-200 overflow-hidden",
        isLocked 
          ? "opacity-75 border-red-200" 
          : "hover:shadow-lg"
      )}>
        <div className="aspect-video relative overflow-hidden bg-gray-100">
          {video.thumbnail ? (
            <img
              src={video.thumbnail}
              alt={video.title}
              className={cn(
                "w-full h-full object-cover transition-transform duration-300",
                isLocked ? "opacity-50" : "group-hover:scale-105"
              )}
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-500"
               style={{ display: video.thumbnail ? 'none' : 'flex' }}>
            <div className="text-center">
              <Play className={cn("h-8 w-8 mx-auto mb-2 opacity-50", isLocked && "opacity-25")} />
              <span className="text-sm">No Preview</span>
            </div>
          </div>
          
          <div className="absolute top-2 left-2">
            {getAccessBadge(video)}
          </div>
          
          {video.duration && (
            <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
              {formatDuration(video.duration)}
            </div>
          )}
          
          {isLocked && (
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
              <Lock className="h-8 w-8 text-white" />
            </div>
          )}
          
          {!isLocked && (
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
              <Button
                onClick={() => handlePlayVideo(video)}
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/90 hover:bg-white text-gray-900 shadow-lg"
                size="sm"
              >
                <Play className="h-4 w-4 mr-1" />
                Play
              </Button>
            </div>
          )}
        </div>
        
        <CardContent className="p-4">
          <div className="space-y-3">
            <div>
              <h3 className={cn("font-semibold text-lg line-clamp-2 mb-1", isLocked && "text-gray-500")}>
                {video.title}
              </h3>
              <p className="text-sm text-gray-600">{video.classroomName}</p>
            </div>
            
            {/* Progress bar */}
            {accessStatus.lastWatchedPercentage > 0 && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Progress</span>
                  <span>{accessStatus.lastWatchedPercentage}%</span>
                </div>
                <Progress value={accessStatus.lastWatchedPercentage} className="h-2" />
              </div>
            )}
            
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDateInIST(video.uploadedAt)}
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {video.duration ? formatDuration(video.duration) : 'N/A'}
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className={cn("flex items-center gap-1 px-2 py-1 rounded-full text-xs", assignment.color)}>
                <AssignmentIcon className="h-3 w-3" />
                {assignment.label}
              </div>
              {!isLocked && (
                <Button
                  onClick={() => handlePlayVideo(video)}
                  variant="ghost"
                  size="sm"
                  className="text-primary-600 hover:text-primary-700 p-2"
                >
                  <Play className="h-4 w-4" />
                </Button>
              )}
            </div>
            
            {(video.startDate || video.endDate) && (
              <div className="text-xs text-gray-500 border-t pt-2">
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {video.startDate && formatDateInIST(video.startDate)}
                  {video.startDate && video.endDate && ' - '}
                  {video.endDate && formatDateInIST(video.endDate)}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  // Helper functions (unchanged)
  const formatDateInIST = (dateString) => {
    if (!dateString) return 'N/A';
    const date = parseISO(dateString);
    const istDate = utcToZonedTime(date, 'Asia/Kolkata');
    return format(istDate, 'dd MMM yyyy, h:mm a');
  };

  const formatDuration = (seconds) => {
    if (!seconds) return 'N/A';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m ${remainingSeconds}s`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'scheduled':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'expired':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getAssignmentType = (video) => {
    switch (video.schedulingType) {
      case 'specific':
        return { label: 'Personal', icon: Users, color: 'text-purple-600 bg-purple-50' };
      case 'batch':
        return { label: 'Batch', icon: Users, color: 'text-blue-600 bg-blue-50' };
      case 'department':
        return { label: 'Department', icon: BookOpen, color: 'text-green-600 bg-green-50' };
      case 'all':
        return { label: 'All Students', icon: Users, color: 'text-orange-600 bg-orange-50' };
      default:
        return { label: 'Unknown', icon: Users, color: 'text-gray-600 bg-gray-50' };
    }
  };

  const toggleClassroom = (classroomId) => {
    setOpenClassrooms(prev => {
      const newSet = new Set(prev);
      if (newSet.has(classroomId)) {
        newSet.delete(classroomId);
      } else {
        newSet.add(classroomId);
      }
      return newSet;
    });
  };

  const ClassroomCard = ({ classroom }) => {
    const isOpen = openClassrooms.has(classroom._id);
    const activeVideos = classroom.videos.filter(v => v.status === 'active').length;
    const totalVideos = classroom.videos.length;

    return (
      <Card className="border-gray-200 overflow-hidden">
        <Collapsible open={isOpen} onOpenChange={() => toggleClassroom(classroom._id)}>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-semibold">{classroom.name}</CardTitle>
                    <CardDescription className="text-sm text-gray-600">
                      {classroom.batch?.year} • {activeVideos} of {totalVideos} videos active
                    </CardDescription>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary" className="text-xs">
                    {totalVideos} videos
                  </Badge>
                  <ChevronRight className={cn(
                    "h-4 w-4 transition-transform text-gray-400",
                    isOpen && "rotate-90"
                  )} />
                </div>
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="p-0">
              <Separator />
              <div className="p-4 space-y-3">
                {classroom.videos.map((video) => (
                  <ClassroomVideoItem key={video._id} video={video} onPlay={handlePlayVideo} />
                ))}
              </div>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>
    );
  };
  useEffect(() => {
    if (isPlayVideoDialogOpen && selectedVideo) {
      // Start progress tracking interval
      progressIntervalRef.current = setInterval(() => {
        if (vimeoPlayerRef.current) {
          // Get current time from Vimeo player if available
          // This is handled by the onProgress callback
        }
      }, 5000); // Update every 5 seconds
  
      return () => {
        if (progressIntervalRef.current) {
          clearInterval(progressIntervalRef.current);
        }
      };
    }
  }, [isPlayVideoDialogOpen, selectedVideo]);
  
  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, []);
  
  // Enhanced Vimeo player with progress tracking
  const VimeoPlayerWithProgress = ({ video }) => {
    const [player, setPlayer] = useState(null);
    const [isPlayerReady, setIsPlayerReady] = useState(false);
  
    const handleProgress = useCallback((data) => {
      handleVideoProgress(data);
    }, [handleVideoProgress]);
  
    const handleReady = useCallback((player) => {
      setPlayer(player);
      vimeoPlayerRef.current = player;
      setIsPlayerReady(true);
      handleVideoLoad();
      
      // Set up comprehensive event tracking
      player.on('timeupdate', (data) => {
        player.getDuration().then((duration) => {
          const percent = data.seconds / duration;
          handleProgress({
            percent,
            seconds: data.seconds,
            duration
          });
        });
      });
  
      // Track when user seeks/forwards
      player.on('seeked', (data) => {
        console.log('Video seeked to:', data.seconds);
        // Don't reset progress when seeking
        player.getDuration().then((duration) => {
          const percent = data.seconds / duration;
          handleProgress({
            percent,
            seconds: data.seconds,
            duration
          });
        });
      });
  
      player.on('ended', handleVideoEnd);
      
      // Prevent right-click and other controls
      player.on('loaded', () => {
        const iframe = document.querySelector('iframe[src*="vimeo"]');
        if (iframe) {
          iframe.style.pointerEvents = 'auto';
        }
      });
  
    }, [handleProgress]);
  
    return (
      <div className="relative w-full h-full">
        <Vimeo
          video={video.videoId}
          className="w-full h-full"
          autoplay={true}
          controls
          color="6b21a8"
          title={false}
          byline={false}
          portrait={false}
          onReady={handleReady}
          onError={handleVideoError}
          responsive={true}
        />
        
        {/* Progress overlay */}
        {isPlayerReady && (
          <div className="absolute top-4 right-4 bg-black/70 text-white px-3 py-1 rounded-lg text-sm">
            {Math.floor(currentVideoTime / 60)}:{(currentVideoTime % 60).toString().padStart(2, '0')} / {Math.floor(videoDuration / 60)}:{(videoDuration % 60).toString().padStart(2, '0')}
          </div>
        )}
      </div>
    );
  };
  
  
  // Access restriction modal
  const AccessRestrictionModal = () => (
    <Dialog open={isAccessModalOpen} onOpenChange={setIsAccessModalOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertCircle className="h-5 w-5" />
            Access Restricted
          </DialogTitle>
          <DialogDescription>
            You cannot access this video at the moment.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertTitle className="text-red-800">Restriction Reason</AlertTitle>
            <AlertDescription className="text-red-700">
              {accessError}
            </AlertDescription>
          </Alert>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setIsAccessModalOpen(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
  
  // Progress warning component
  const ProgressWarning = () => {
    if (!showProgressWarning || !selectedVideo) return null;
  
    return (
      <Alert className="border-yellow-200 bg-yellow-50 mb-4">
        <Clock className="h-4 w-4 text-yellow-600" />
        <AlertTitle className="text-yellow-800">Progress Tracking</AlertTitle>
        <AlertDescription className="text-yellow-700">
          Watch at least {progressThreshold}% of this video to unlock your next access.
          Current progress: {videoProgress}%
        </AlertDescription>
      </Alert>
    );
  };
  
  // Update the video player dialog content
  const EnhancedVideoPlayerDialog = () => (
    <Dialog open={isPlayVideoDialogOpen} onOpenChange={setIsPlayVideoDialogOpen}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-xl">{selectedVideo?.title}</DialogTitle>
          <DialogDescription className="text-base">
            {selectedVideo?.classroomName} • {selectedVideo?.duration ? formatDuration(selectedVideo.duration) : 'N/A'}
          </DialogDescription>
        </DialogHeader>
        
        <ProgressWarning />
        
        <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-gray-100 shadow-inner">
          {videoLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Loading video...</p>
              </div>
            </div>
          )}
          {videoError ? (
            <div className="absolute inset-0 flex items-center justify-center bg-red-50 text-red-600">
              <div className="text-center">
                <div className="text-4xl mb-2">⚠️</div>
                <p className="font-medium">Failed to load video</p>
                <p className="text-sm opacity-75">Please try again later</p>
              </div>
            </div>
          ) : (
            selectedVideo && (
              <div className="w-full h-full">
                <VimeoPlayerWithProgress video={selectedVideo} />
              </div>
            )
          )}
        </div>
        
        {selectedVideo && (
          <div className="flex items-center justify-between text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                <span>Access: {getVideoAccessStatus(selectedVideo).accessCount || 0}</span>
              </div>
              <div className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4" />
                <span>Views: {getVideoAccessStatus(selectedVideo).viewCount || 0}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span>Progress:</span>
              <div className="w-24">
                <Progress value={videoProgress} className="h-2" />
              </div>
              <span className="min-w-[3rem] text-right">{videoProgress}%</span>
            </div>
          </div>
        )}
        
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              setIsPlayVideoDialogOpen(false);
              setVideoProgress(0);
              setShowProgressWarning(false);
              if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
              }
            }}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
  const totalVideos =
    filteredClassroomVideos.reduce((acc, classroom) => acc + classroom.videos.length, 0) +
    filteredOtherVideos.length;
    return (
      <MainLayout requiredRole="student">
        <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold">My Learning Videos</h1>
            <p className="text-gray-600 mt-1">
              {totalVideos} video{totalVideos !== 1 ? 's' : ''} available
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              Grid
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              List
            </Button>
          </div>
        </div>
        {/* Filters */}
        <Card className="border-gray-200">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search videos or classrooms..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="flex gap-2">
                {availableBatches.length > 1 && (
                  <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Batch" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableBatches.map((batch) => (
                        <SelectItem key={batch._id} value={batch._id}>
                          {batch.year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
        {/* Content */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Classroom Batch Videos */}
            {filteredClassroomVideos.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5 text-blue-600" />
                  <h2 className="text-xl font-semibold">My Classrooms</h2>
                  <Badge variant="secondary" className="text-xs">
                    {filteredClassroomVideos.length} classroom{filteredClassroomVideos.length !== 1 ? 's' : ''}
                  </Badge>
                </div>
                <div className="grid gap-4">
                  {filteredClassroomVideos.map((classroom) => (
                    <ClassroomCard key={classroom._id} classroom={classroom} />
                  ))}
                </div>
              </div>
            )}
            {/* Other Videos */}
            {filteredOtherVideos.length > 0 && (
              <div className="space-y-4">
                {filteredClassroomVideos.length > 0 && <Separator />}
                <div className="flex items-center space-x-2">
                  <Video className="h-5 w-5 text-green-600" />
                  <h2 className="text-xl font-semibold">Other Videos</h2>
                  <Badge variant="secondary" className="text-xs">
                    {filteredOtherVideos.length} video{filteredOtherVideos.length !== 1 ? 's' : ''}
                  </Badge>
                </div>
                <div className={cn(
                  viewMode === 'grid'
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    : "space-y-4"
                )}>
                  {filteredOtherVideos.map((video) => (
                    <VideoCard key={video._id} video={video} />
                  ))}
                </div>
              </div>
            )}
            {/* No Content State */}
            {filteredClassroomVideos.length === 0 && filteredOtherVideos.length === 0 && (
              <Card className="border-gray-200">
                <CardContent className="text-center py-12">
                  <div className="text-gray-500 space-y-2">
                    <Eye className="h-12 w-12 mx-auto opacity-50" />
                    <h3 className="font-medium">No videos found</h3>
                    <p className="text-sm">
                      {searchTerm || selectedBatch !== 'all' || statusFilter !== 'all'
                        ? 'Try adjusting your filters'
                        : 'No videos are available for your batch yet'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
          <EnhancedVideoPlayerDialog />
          <AccessRestrictionModal />
        </div>
      </MainLayout>
    );
  };
  export default StudentClassrooms;  