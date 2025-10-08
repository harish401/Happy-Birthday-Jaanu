// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import MainLayout from '@/components/layout/MainLayout';
// import { Loader2, Play, Clock, Users, BookOpen, Calendar, Eye, Filter, ChevronRight, Video, Lock, AlertCircle, CheckCircle } from 'lucide-react';
// import { useAuth } from '@/contexts/AuthContext';
// import { useToast } from '@/components/ui/use-toast';
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from '@/components/ui/card';
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from '@/components/ui/dialog';
// import {
//   Alert,
//   AlertDescription,
//   AlertTitle,
// } from '@/components/ui/alert';
// import {
//   Collapsible,
//   CollapsibleContent,
//   CollapsibleTrigger,
// } from '@/components/ui/collapsible';
// import { Button } from '@/components/ui/button';
// import { Badge } from '@/components/ui/badge';
// import { Progress } from '@/components/ui/progress';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
// import { Input } from '@/components/ui/input';
// import { Separator } from '@/components/ui/separator';
// import Vimeo from '@u-wave/react-vimeo';
// import classroomService from '@/lib/classroomService';
// import studentService from '@/lib/studentService';
// import { cn } from '@/lib/utils';
// import { format, parseISO } from 'date-fns';
// import { useNavigate } from 'react-router-dom';


// let utcToZonedTime;
// try {
//   utcToZonedTime = require('date-fns-tz').utcToZonedTime;
// } catch (e) {
//   console.warn('utcToZonedTime not available, using manual IST conversion');
//   utcToZonedTime = (date, _timezone) => new Date(date.getTime() + (5.5 * 60 * 60 * 1000));
// }

// const StudentClassrooms = () => {
//   const { user } = useAuth();
//   const { toast } = useToast();
//   const [classroomVideos, setClassroomVideos] = useState([]);
//   const [otherVideos, setOtherVideos] = useState([]);
//   const [student, setStudent] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isPlayVideoDialogOpen, setIsPlayVideoDialogOpen] = useState(false);
//   const [selectedVideo, setSelectedVideo] = useState(null);
//   const [videoLoading, setVideoLoading] = useState(false);
//   const [videoError, setVideoError] = useState(false);
//   const [selectedBatch, setSelectedBatch] = useState('all');
//   const [availableBatches, setAvailableBatches] = useState([]);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [statusFilter, setStatusFilter] = useState('all');
//   const [viewMode, setViewMode] = useState('grid');
//   const [openClassrooms, setOpenClassrooms] = useState(new Set());
  
//   // New state for access control
//   const [videoAccessStatus, setVideoAccessStatus] = useState({});
//   const [videoProgress, setVideoProgress] = useState(0);
//   const [isAccessModalOpen, setIsAccessModalOpen] = useState(false);
//   const [accessError, setAccessError] = useState('');
//   const [progressThreshold, setProgressThreshold] = useState(80);
//   const [showProgressWarning, setShowProgressWarning] = useState(false);
//   const [watchStartTime, setWatchStartTime] = useState(null);
//   const [currentVideoTime, setCurrentVideoTime] = useState(0);
// const [videoDuration, setVideoDuration] = useState(0);
// const [hasReachedThreshold, setHasReachedThreshold] = useState(false);
//   const progressIntervalRef = useRef(null);
//   const vimeoPlayerRef = useRef(null);
//   const getVideoAccessStatus = (video) => {
//     const key = `${video.classroomId}-${video.videoId}`;
//     const status = videoAccessStatus[key] || {
//       accessCount: 0,
//       viewCount: 0,
//       lastWatchedPercentage: 0,
//       canAccess: true
//     };
    
//     // If video has been completed (100%), restrict further access
//     if (status.lastWatchedPercentage >= 100 && status.viewCount > 0) {
//       return {
//         ...status,
//         canAccess: false
//       };
//     }
    
//     return status;
//   };
//   useEffect(() => {
//     const fetchVideosAndBatches = async () => {
//       setIsLoading(true);
//       try {
//         if (!user?._id) {
//           throw new Error('User information missing');
//         }

//         const studentData = await studentService.getStudentByUserId(user._id);
//         if (!studentData?._id) {
//           throw new Error('Student profile not found');
//         }
//         setStudent(studentData);

//         // Fetch classroom-specific videos
//         const classrooms = await classroomService.getClassroomsByBatch(studentData.batch._id);
//         const classroomVideos = classrooms.flatMap(classroom =>
//           classroom.videos.map(video => ({
//             ...video,
//             classroomId: classroom._id,
//             classroomName: classroom.name,
//             department: classroom.department,
//             batch: classroom.batch,
//           })),
//         );
        
//         setClassroomVideos(classroomVideos);

//         // Fetch access status for all videos
//         await fetchVideoAccessStatuses(studentData._id, classroomVideos);

//         // Fetch non-classroom videos
//         const videos = await classroomService.getVideosForStudent(studentData._id, {
//           excludeClassroomVideos: true,
//         });
//         setOtherVideos(videos);

//         // Extract unique batches
//         const batches = [
//           { _id: 'all', year: 'All Batches' },
//           ...new Map(
//             videos
//               .filter((video) => video.batch)
//               .map((video) => [video.batch._id, video.batch]),
//           ).values(),
//         ];
//         setAvailableBatches(batches);

//       } catch (error) {
//         console.error('Failed to fetch videos:', error);
//         const message = error.response?.data?.message || error.message || 'Failed to load videos';
//         toast({ title: 'Error', description: message, variant: 'destructive' });
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     if (user?.role === 'student') {
//       fetchVideosAndBatches();
//     }
//   }, [user, toast]);

//   // Fetch access statuses for all videos
//   const fetchVideoAccessStatuses = async (studentId, videos) => {
//     const statusPromises = videos.map(async (video) => {
//       try {
//         const stats = await classroomService.getVideoAccessStats(
//           studentId,
//           video.classroomId,
//           video.videoId
//         );
//         return {
//           key: `${video.classroomId}-${video.videoId}`,
//           status: stats
//         };
//       } catch (error) {
//         console.error(`Failed to fetch access status for video ${video.videoId}:`, error);
//         return {
//           key: `${video.classroomId}-${video.videoId}`,
//           status: {
//             accessCount: 0,
//             viewCount: 0,
//             lastWatchedPercentage: 0,
//             canAccess: true
//           }
//         };
//       }
//     });

//     const statuses = await Promise.all(statusPromises);
//     const statusMap = {};
//     statuses.forEach(({ key, status }) => {
//       statusMap[key] = status;
//     });
//     setVideoAccessStatus(statusMap);
//   };

//   // Get access status for a video


//   // Group classroom videos by classroom
//   const groupedClassroomVideos = classroomVideos.reduce((acc, video) => {
//     if (!acc[video.classroomId]) {
//       acc[video.classroomId] = {
//         _id: video.classroomId,
//         name: video.classroomName,
//         department: video.department,
//         batch: video.batch,
//         videos: [],
//       };
//     }
//     acc[video.classroomId].videos.push(video);
//     return acc;
//   }, {});

//   // Filter functions remain the same
//   const filteredClassroomVideos = Object.values(groupedClassroomVideos)
//     .map(classroom => ({
//       ...classroom,
//       videos: classroom.videos.filter(video => {
//         const matchesSearch =
//           video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//           video.classroomName.toLowerCase().includes(searchTerm.toLowerCase());
//         const matchesStatus = statusFilter === 'all' || video.status === statusFilter;
//         return matchesSearch && matchesStatus;
//       }),
//     }))
//     .filter(classroom => classroom.videos.length > 0);

//   const filteredOtherVideos = otherVideos.filter((video) => {
//     const matchesSearch =
//       video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       video.classroomName?.toLowerCase().includes(searchTerm.toLowerCase());
//     const matchesBatch = selectedBatch === 'all' || video.batch?._id === selectedBatch;
//     const matchesStatus = statusFilter === 'all' || video.status === statusFilter;
//     return matchesSearch && matchesBatch && matchesStatus;
//   });
// const navigate = useNavigate();
//   // Enhanced video play handler with access control
//   const handlePlayVideo = async (video) => {
//     try {
//       // Check access first
//       const accessStatus = getVideoAccessStatus(video);
      
//       if (accessStatus.lastWatchedPercentage >= 100 && accessStatus.viewCount > 0) {
//         setAccessError('You have already completed this video. Access is now restricted.');
//         setIsAccessModalOpen(true);
//         return;
//       }
  
//       const accessCheck = await classroomService.checkVideoAccess(
//         student._id,
//         video.classroomId,
//         video.videoId
//       );
  
//       if (!accessCheck.canAccess) {
//         setAccessError(accessCheck.reason);
//         setIsAccessModalOpen(true);
//         return;
//       }
  
//       // Navigate to video player page instead of opening dialog
//       navigate(`/student/video/${video.classroomId}/${video.videoId}`);
  
//     } catch (error) {
//       console.error('Failed to access video:', error);
//       toast({
//         title: 'Error',
//         description: error.response?.data?.message || 'Failed to access video',
//         variant: 'destructive',
//       });
//     }
//   };  

//   // Enhanced video progress handler
//   const handleVideoProgress = useCallback(async (state) => {
//     if (!selectedVideo || !student) return;
  
//     const watchedPercentage = Math.round(state.percent * 100);
//     const watchedDuration = Math.floor(state.seconds);
    
//     // Update current time and duration
//     setCurrentVideoTime(watchedDuration);
//     setVideoDuration(Math.floor(state.duration || 0));
//     setVideoProgress(watchedPercentage);
  
//     // Track if threshold is reached
//     if (watchedPercentage >= progressThreshold && !hasReachedThreshold) {
//       setHasReachedThreshold(true);
//       toast({
//         title: 'Great job!',
//         description: 'You\'ve reached the minimum watch requirement!',
//         duration: 3000,
//       });
//     }
  
//     // Show progress warnings
//     if (watchedPercentage >= progressThreshold - 10 && watchedPercentage < progressThreshold) {
//       if (!showProgressWarning) {
//         setShowProgressWarning(true);
//         toast({
//           title: 'Almost there!',
//           description: `Watch ${progressThreshold - watchedPercentage}% more to complete`,
//           duration: 3000,
//         });
//       }
//     }
  
//     // Update progress on server every 10% or when threshold is reached
//     if (watchedPercentage % 10 === 0 || watchedPercentage >= progressThreshold) {
//       try {
//         await classroomService.updateVideoProgress(
//           student._id,
//           selectedVideo.classroomId,
//           selectedVideo.videoId,
//           watchedPercentage,
//           watchedDuration,
//           watchedPercentage >= progressThreshold
//         );
//       } catch (error) {
//         console.error('Failed to update video progress:', error);
//       }
//     }
//   }, [selectedVideo, student, progressThreshold, hasReachedThreshold, showProgressWarning, toast]);
  

//   // Video event handlers
//   const handleVideoLoad = () => {
//     setVideoLoading(false);
//     setVideoError(false);
//   };

//   const handleVideoError = () => {
//     setVideoLoading(false);
//     setVideoError(true);
//     toast({
//       title: 'Video Error',
//       description: 'Failed to load video. Please try again.',
//       variant: 'destructive',
//     });
//   };

//   const handleVideoEnd = async () => {
//     if (!selectedVideo || !student) return;
  
//     try {
//       // Mark video as 100% complete
//       await classroomService.updateVideoProgress(
//         student._id,
//         selectedVideo.classroomId,
//         selectedVideo.videoId,
//         100,
//         videoDuration,
//         true
//       );
  
//       // Update local access status - mark as completed and restrict
//       const key = `${selectedVideo.classroomId}-${selectedVideo.videoId}`;
//       setVideoAccessStatus(prev => ({
//         ...prev,
//         [key]: {
//           ...prev[key],
//           viewCount: (prev[key]?.viewCount || 0) + 1,
//           lastWatchedPercentage: 100,
//           canAccess: false // Restrict access after completion
//         }
//       }));
  
//       toast({
//         title: 'Video Completed!',
//         description: 'You have successfully completed this video. Access is now restricted.',
//         duration: 5000,
//       });
  
//       // Auto-close dialog after completion
//       setTimeout(() => {
//         setIsPlayVideoDialogOpen(false);
//       }, 2000);
  
//     } catch (error) {
//       console.error('Failed to record video completion:', error);
//     }
//   };

//   // Enhanced access badge component
//   const getAccessBadge = (video) => {
//     const accessStatus = getVideoAccessStatus(video);
//     const maxAccess = video.maxAccessCount || 2;
//     const remaining = maxAccess - accessStatus.accessCount;
  
//     if (video.status === 'scheduled') {
//       return (
//         <Badge className="bg-blue-100 text-blue-800 flex items-center gap-1">
//           <Clock className="h-3 w-3" />
//           Scheduled
//         </Badge>
//       );
//     }
  
//     if (video.status === 'expired') {
//       return (
//         <Badge className="bg-red-100 text-red-800 flex items-center gap-1">
//           <Lock className="h-3 w-3" />
//           Expired
//         </Badge>
//       );
//     }
  
//     // Check if completed (100%)
//     if (accessStatus.lastWatchedPercentage >= 100) {
//       return (
//         <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
//           <CheckCircle className="h-3 w-3" />
//           Completed
//         </Badge>
//       );
//     }
  
//     if (!accessStatus.canAccess) {
//       return (
//         <Badge className="bg-red-100 text-red-800 flex items-center gap-1">
//           <Lock className="h-3 w-3" />
//           Restricted
//         </Badge>
//       );
//     }
  
//     if (remaining <= 0) {
//       return (
//         <Badge className="bg-gray-100 text-gray-800 flex items-center gap-1">
//           <AlertCircle className="h-3 w-3" />
//           No access left
//         </Badge>
//       );
//     }
  
//     if (remaining === 1) {
//       return (
//         <Badge className="bg-yellow-100 text-yellow-800 flex items-center gap-1">
//           <AlertCircle className="h-3 w-3" />
//           Last access
//         </Badge>
//       );
//     }
  
//     return (
//       <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
//         <CheckCircle className="h-3 w-3" />
//         {remaining} left
//       </Badge>
//     );
//   };
  

//   // Enhanced ClassroomVideoItem component
//   const ClassroomVideoItem = ({ video, onPlay }) => {
//     const assignment = getAssignmentType(video);
//     const accessStatus = getVideoAccessStatus(video);
//     const isLocked = !accessStatus.canAccess || video.status === 'expired';

//     return (
//       <div className={cn(
//         "flex items-center space-x-4 p-3 rounded-lg border transition-all",
//         isLocked 
//           ? "border-red-100 bg-red-50/30" 
//           : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
//       )}>
//         <div className="flex-shrink-0 w-16 h-12 bg-gray-100 rounded-md overflow-hidden relative">
//           {video.thumbnail ? (
//             <img
//               src={video.thumbnail}
//               alt={video.title}
//               className={cn("w-full h-full object-cover", isLocked && "opacity-50")}
//               onError={(e) => {
//                 e.target.style.display = 'none';
//                 e.target.nextSibling.style.display = 'flex';
//               }}
//             />
//           ) : null}
//           <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center absolute inset-0"
//                style={{ display: video.thumbnail ? 'none' : 'flex' }}>
//             <Video className={cn("h-4 w-4 text-gray-400", isLocked && "opacity-50")} />
//           </div>
//           {video.duration && (
//             <div className="absolute bottom-0 right-0 bg-black/70 text-white px-1 py-0.5 text-xs rounded-tl">
//               {formatDuration(video.duration)}
//             </div>
//           )}
//           {isLocked && (
//             <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
//               <Lock className="h-4 w-4 text-white" />
//             </div>
//           )}
//         </div>
        
//         <div className="flex-1 min-w-0">
//           <h4 className={cn("font-medium text-sm line-clamp-1 mb-1", isLocked && "text-gray-500")}>
//             {video.title}
//           </h4>
//           <div className="flex items-center space-x-4 text-xs text-gray-500">
//             <div className="flex items-center space-x-1">
//               <Calendar className="h-3 w-3" />
//               <span>{formatDateInIST(video.uploadedAt)}</span>
//             </div>
//             <div className="flex items-center space-x-1">
//               <Clock className="h-3 w-3" />
//               <span>{video.duration ? formatDuration(video.duration) : 'N/A'}</span>
//             </div>
//           </div>
          
//           {/* Progress indicator */}
//           {accessStatus.lastWatchedPercentage > 0 && (
//             <div className="mt-2">
//               <div className="flex items-center gap-2 text-xs text-gray-500">
//                 <span>Progress:</span>
//                 <div className="flex-1 max-w-32">
//                   <Progress 
//                     value={accessStatus.lastWatchedPercentage} 
//                     className="h-1"
//                   />
//                 </div>
//                 <span>{accessStatus.lastWatchedPercentage}%</span>
//               </div>
//             </div>
//           )}
//         </div>
        
//         <div className="flex items-center space-x-2">
//           {getAccessBadge(video)}
//           {!isLocked && (
//             <TooltipProvider>
//               <Tooltip>
//                 <TooltipTrigger asChild>
//                   <Button
//                     onClick={() => onPlay(video)}
//                     size="sm"
//                     className="h-8 w-8 p-0"
//                   >
//                     <Play className="h-4 w-4" />
//                   </Button>
//                 </TooltipTrigger>
//                 <TooltipContent>
//                   <p>Play Video</p>
//                 </TooltipContent>
//               </Tooltip>
//             </TooltipProvider>
//           )}
//         </div>
//       </div>
//     );
//   };
//   const handleCloseDialog = () => {
//     setIsPlayVideoDialogOpen(false);
//     setVideoProgress(0);
//     setCurrentVideoTime(0);
//     setVideoDuration(0);
//     setShowProgressWarning(false);
//     setHasReachedThreshold(false);
    
//     if (progressIntervalRef.current) {
//       clearInterval(progressIntervalRef.current);
//     }
    
//     // Clean up player reference
//     if (vimeoPlayerRef.current) {
//       vimeoPlayerRef.current = null;
//     }
//   };
//   // Enhanced VideoCard component
//   const VideoCard = ({ video }) => {
//     const assignment = getAssignmentType(video);
//     const AssignmentIcon = assignment.icon;
//     const accessStatus = getVideoAccessStatus(video);
//     const isLocked = !accessStatus.canAccess || video.status === 'expired';

//     return (
//       <Card className={cn(
//         "group transition-all duration-300 border-gray-200 overflow-hidden",
//         isLocked 
//           ? "opacity-75 border-red-200" 
//           : "hover:shadow-lg"
//       )}>
//         <div className="aspect-video relative overflow-hidden bg-gray-100">
//           {video.thumbnail ? (
//             <img
//               src={video.thumbnail}
//               alt={video.title}
//               className={cn(
//                 "w-full h-full object-cover transition-transform duration-300",
//                 isLocked ? "opacity-50" : "group-hover:scale-105"
//               )}
//               onError={(e) => {
//                 e.target.style.display = 'none';
//                 e.target.nextSibling.style.display = 'flex';
//               }}
//             />
//           ) : null}
//           <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-500"
//                style={{ display: video.thumbnail ? 'none' : 'flex' }}>
//             <div className="text-center">
//               <Play className={cn("h-8 w-8 mx-auto mb-2 opacity-50", isLocked && "opacity-25")} />
//               <span className="text-sm">No Preview</span>
//             </div>
//           </div>
          
//           <div className="absolute top-2 left-2">
//             {getAccessBadge(video)}
//           </div>
          
//           {video.duration && (
//             <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
//               {formatDuration(video.duration)}
//             </div>
//           )}
          
//           {isLocked && (
//             <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
//               <Lock className="h-8 w-8 text-white" />
//             </div>
//           )}
          
//           {!isLocked && (
//             <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
//               <Button
//                 onClick={() => handlePlayVideo(video)}
//                 className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/90 hover:bg-white text-gray-900 shadow-lg"
//                 size="sm"
//               >
//                 <Play className="h-4 w-4 mr-1" />
//                 Play
//               </Button>
//             </div>
//           )}
//         </div>
        
//         <CardContent className="p-4">
//           <div className="space-y-3">
//             <div>
//               <h3 className={cn("font-semibold text-lg line-clamp-2 mb-1", isLocked && "text-gray-500")}>
//                 {video.title}
//               </h3>
//               <p className="text-sm text-gray-600">{video.classroomName}</p>
//             </div>
            
//             {/* Progress bar */}
//             {accessStatus.lastWatchedPercentage > 0 && (
//               <div className="space-y-1">
//                 <div className="flex items-center justify-between text-xs text-gray-500">
//                   <span>Progress</span>
//                   <span>{accessStatus.lastWatchedPercentage}%</span>
//                 </div>
//                 <Progress value={accessStatus.lastWatchedPercentage} className="h-2" />
//               </div>
//             )}
            
//             <div className="flex items-center gap-4 text-xs text-gray-500">
//               <div className="flex items-center gap-1">
//                 <Calendar className="h-3 w-3" />
//                 {formatDateInIST(video.uploadedAt)}
//               </div>
//               <div className="flex items-center gap-1">
//                 <Clock className="h-3 w-3" />
//                 {video.duration ? formatDuration(video.duration) : 'N/A'}
//               </div>
//             </div>
            
//             <div className="flex items-center justify-between">
//               <div className={cn("flex items-center gap-1 px-2 py-1 rounded-full text-xs", assignment.color)}>
//                 <AssignmentIcon className="h-3 w-3" />
//                 {assignment.label}
//               </div>
//               {!isLocked && (
//                 <Button
//                   onClick={() => handlePlayVideo(video)}
//                   variant="ghost"
//                   size="sm"
//                   className="text-primary-600 hover:text-primary-700 p-2"
//                 >
//                   <Play className="h-4 w-4" />
//                 </Button>
//               )}
//             </div>
            
//             {(video.startDate || video.endDate) && (
//               <div className="text-xs text-gray-500 border-t pt-2">
//                 <div className="flex items-center gap-1">
//                   <Clock className="h-3 w-3" />
//                   {video.startDate && formatDateInIST(video.startDate)}
//                   {video.startDate && video.endDate && ' - '}
//                   {video.endDate && formatDateInIST(video.endDate)}
//                 </div>
//               </div>
//             )}
//           </div>
//         </CardContent>
//       </Card>
//     );
//   };

//   // Helper functions (unchanged)
//   const formatDateInIST = (dateString) => {
//     if (!dateString) return 'N/A';
//     const date = parseISO(dateString);
//     const istDate = utcToZonedTime(date, 'Asia/Kolkata');
//     return format(istDate, 'dd MMM yyyy, h:mm a');
//   };

//   const formatDuration = (seconds) => {
//     if (!seconds) return 'N/A';
//     const hours = Math.floor(seconds / 3600);
//     const minutes = Math.floor((seconds % 3600) / 60);
//     const remainingSeconds = seconds % 60;
//     if (hours > 0) {
//       return `${hours}h ${minutes}m`;
//     }
//     return `${minutes}m ${remainingSeconds}s`;
//   };

//   const getStatusColor = (status) => {
//     switch (status) {
//       case 'active':
//         return 'text-green-600 bg-green-50 border-green-200';
//       case 'scheduled':
//         return 'text-blue-600 bg-blue-50 border-blue-200';
//       case 'expired':
//         return 'text-red-600 bg-red-50 border-red-200';
//       default:
//         return 'text-gray-600 bg-gray-50 border-gray-200';
//     }
//   };

//   const getAssignmentType = (video) => {
//     switch (video.schedulingType) {
//       case 'specific':
//         return { label: 'Personal', icon: Users, color: 'text-purple-600 bg-purple-50' };
//       case 'batch':
//         return { label: 'Batch', icon: Users, color: 'text-blue-600 bg-blue-50' };
//       case 'department':
//         return { label: 'Department', icon: BookOpen, color: 'text-green-600 bg-green-50' };
//       case 'all':
//         return { label: 'All Students', icon: Users, color: 'text-orange-600 bg-orange-50' };
//       default:
//         return { label: 'Unknown', icon: Users, color: 'text-gray-600 bg-gray-50' };
//     }
//   };

//   const toggleClassroom = (classroomId) => {
//     setOpenClassrooms(prev => {
//       const newSet = new Set(prev);
//       if (newSet.has(classroomId)) {
//         newSet.delete(classroomId);
//       } else {
//         newSet.add(classroomId);
//       }
//       return newSet;
//     });
//   };

//   const ClassroomCard = ({ classroom }) => {
//     const isOpen = openClassrooms.has(classroom._id);
//     const activeVideos = classroom.videos.filter(v => v.status === 'active').length;
//     const totalVideos = classroom.videos.length;

//     return (
//       <Card className="border-gray-200 overflow-hidden">
//         <Collapsible open={isOpen} onOpenChange={() => toggleClassroom(classroom._id)}>
//           <CollapsibleTrigger asChild>
//             <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors p-4">
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center space-x-3">
//                   <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
//                     <BookOpen className="h-5 w-5 text-blue-600" />
//                   </div>
//                   <div>
//                     <CardTitle className="text-lg font-semibold">{classroom.name}</CardTitle>
//                     <CardDescription className="text-sm text-gray-600">
//                       {classroom.batch?.year} • {activeVideos} of {totalVideos} videos active
//                     </CardDescription>
//                   </div>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                   <Badge variant="secondary" className="text-xs">
//                     {totalVideos} videos
//                   </Badge>
//                   <ChevronRight className={cn(
//                     "h-4 w-4 transition-transform text-gray-400",
//                     isOpen && "rotate-90"
//                   )} />
//                 </div>
//               </div>
//             </CardHeader>
//           </CollapsibleTrigger>
//           <CollapsibleContent>
//             <CardContent className="p-0">
//               <Separator />
//               <div className="p-4 space-y-3">
//                 {classroom.videos.map((video) => (
//                   <ClassroomVideoItem key={video._id} video={video} onPlay={handlePlayVideo} />
//                 ))}
//               </div>
//             </CardContent>
//           </CollapsibleContent>
//         </Collapsible>
//       </Card>
//     );
//   };
//   useEffect(() => {
//     if (isPlayVideoDialogOpen && selectedVideo) {
//       // Start progress tracking interval
//       progressIntervalRef.current = setInterval(() => {
//         if (vimeoPlayerRef.current) {
//           // Get current time from Vimeo player if available
//           // This is handled by the onProgress callback
//         }
//       }, 5000); // Update every 5 seconds
  
//       return () => {
//         if (progressIntervalRef.current) {
//           clearInterval(progressIntervalRef.current);
//         }
//       };
//     }
//   }, [isPlayVideoDialogOpen, selectedVideo]);
  
//   // Clean up on unmount
//   useEffect(() => {
//     return () => {
//       if (progressIntervalRef.current) {
//         clearInterval(progressIntervalRef.current);
//       }
//     };
//   }, []);
  
//   // Enhanced Vimeo player with progress tracking
//   const VimeoPlayerWithProgress = ({ video }) => {
//     const [player, setPlayer] = useState(null);
//     const [isPlayerReady, setIsPlayerReady] = useState(false);
  
//     const handleProgress = useCallback((data) => {
//       handleVideoProgress(data);
//     }, [handleVideoProgress]);
  
//     const handleReady = useCallback((player) => {
//       setPlayer(player);
//       vimeoPlayerRef.current = player;
//       setIsPlayerReady(true);
//       handleVideoLoad();
      
//       // Set up comprehensive event tracking
//       player.on('timeupdate', (data) => {
//         player.getDuration().then((duration) => {
//           const percent = data.seconds / duration;
//           handleProgress({
//             percent,
//             seconds: data.seconds,
//             duration
//           });
//         });
//       });
  
//       // Track when user seeks/forwards
//       player.on('seeked', (data) => {
//         console.log('Video seeked to:', data.seconds);
//         // Don't reset progress when seeking
//         player.getDuration().then((duration) => {
//           const percent = data.seconds / duration;
//           handleProgress({
//             percent,
//             seconds: data.seconds,
//             duration
//           });
//         });
//       });
  
//       player.on('ended', handleVideoEnd);
      
//       // Prevent right-click and other controls
//       player.on('loaded', () => {
//         const iframe = document.querySelector('iframe[src*="vimeo"]');
//         if (iframe) {
//           iframe.style.pointerEvents = 'auto';
//         }
//       });
  
//     }, [handleProgress]);
  
//     return (
//       <div className="relative w-full h-full">
//         <Vimeo
//           video={video.videoId}
//           className="w-full h-full"
//           autoplay={true}
//           controls
//           color="6b21a8"
//           title={false}
//           byline={false}
//           portrait={false}
//           onReady={handleReady}
//           onError={handleVideoError}
//           responsive={true}
//         />
        
//         {/* Progress overlay */}
//         {isPlayerReady && (
//           <div className="absolute top-4 right-4 bg-black/70 text-white px-3 py-1 rounded-lg text-sm">
//             {Math.floor(currentVideoTime / 60)}:{(currentVideoTime % 60).toString().padStart(2, '0')} / {Math.floor(videoDuration / 60)}:{(videoDuration % 60).toString().padStart(2, '0')}
//           </div>
//         )}
//       </div>
//     );
//   };
  
  
//   // Access restriction modal
//   const AccessRestrictionModal = () => (
//     <Dialog open={isAccessModalOpen} onOpenChange={setIsAccessModalOpen}>
//       <DialogContent className="sm:max-w-md">
//         <DialogHeader>
//           <DialogTitle className="flex items-center gap-2 text-red-600">
//             <AlertCircle className="h-5 w-5" />
//             Access Restricted
//           </DialogTitle>
//           <DialogDescription>
//             You cannot access this video at the moment.
//           </DialogDescription>
//         </DialogHeader>
//         <div className="py-4">
//           <Alert className="border-red-200 bg-red-50">
//             <AlertCircle className="h-4 w-4 text-red-600" />
//             <AlertTitle className="text-red-800">Restriction Reason</AlertTitle>
//             <AlertDescription className="text-red-700">
//               {accessError}
//             </AlertDescription>
//           </Alert>
//         </div>
//         <DialogFooter>
//           <Button
//             variant="outline"
//             onClick={() => setIsAccessModalOpen(false)}
//           >
//             Close
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
  
//   // Progress warning component
//   const ProgressWarning = () => {
//     if (!showProgressWarning || !selectedVideo) return null;
  
//     return (
//       <Alert className="border-yellow-200 bg-yellow-50 mb-4">
//         <Clock className="h-4 w-4 text-yellow-600" />
//         <AlertTitle className="text-yellow-800">Progress Tracking</AlertTitle>
//         <AlertDescription className="text-yellow-700">
//           Watch at least {progressThreshold}% of this video to unlock your next access.
//           Current progress: {videoProgress}%
//         </AlertDescription>
//       </Alert>
//     );
//   };
  
//   // Update the video player dialog content
//   const EnhancedVideoPlayerDialog = () => (
//     <Dialog open={isPlayVideoDialogOpen} onOpenChange={setIsPlayVideoDialogOpen}>
//       <DialogContent className="sm:max-w-4xl">
//         <DialogHeader>
//           <DialogTitle className="text-xl">{selectedVideo?.title}</DialogTitle>
//           <DialogDescription className="text-base">
//             {selectedVideo?.classroomName} • {selectedVideo?.duration ? formatDuration(selectedVideo.duration) : 'N/A'}
//           </DialogDescription>
//         </DialogHeader>
        
//         <ProgressWarning />
        
//         <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-gray-100 shadow-inner">
//           {videoLoading && (
//             <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
//               <div className="text-center">
//                 <Loader2 className="h-8 w-8 animate-spin text-primary-600 mx-auto mb-2" />
//                 <p className="text-sm text-gray-600">Loading video...</p>
//               </div>
//             </div>
//           )}
//           {videoError ? (
//             <div className="absolute inset-0 flex items-center justify-center bg-red-50 text-red-600">
//               <div className="text-center">
//                 <div className="text-4xl mb-2">⚠️</div>
//                 <p className="font-medium">Failed to load video</p>
//                 <p className="text-sm opacity-75">Please try again later</p>
//               </div>
//             </div>
//           ) : (
//             selectedVideo && (
//               <div className="w-full h-full">
//                 <VimeoPlayerWithProgress video={selectedVideo} />
//               </div>
//             )
//           )}
//         </div>
        
//         {selectedVideo && (
//           <div className="flex items-center justify-between text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
//             <div className="flex items-center gap-4">
//               <div className="flex items-center gap-1">
//                 <Eye className="h-4 w-4" />
//                 <span>Access: {getVideoAccessStatus(selectedVideo).accessCount || 0}</span>
//               </div>
//               <div className="flex items-center gap-1">
//                 <CheckCircle className="h-4 w-4" />
//                 <span>Views: {getVideoAccessStatus(selectedVideo).viewCount || 0}</span>
//               </div>
//             </div>
//             <div className="flex items-center gap-2">
//               <span>Progress:</span>
//               <div className="w-24">
//                 <Progress value={videoProgress} className="h-2" />
//               </div>
//               <span className="min-w-[3rem] text-right">{videoProgress}%</span>
//             </div>
//           </div>
//         )}
        
//         <DialogFooter>
//           <Button
//             variant="outline"
//             onClick={() => {
//               setIsPlayVideoDialogOpen(false);
//               setVideoProgress(0);
//               setShowProgressWarning(false);
//               if (progressIntervalRef.current) {
//                 clearInterval(progressIntervalRef.current);
//               }
//             }}
//           >
//             Close
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
//   const totalVideos =
//     filteredClassroomVideos.reduce((acc, classroom) => acc + classroom.videos.length, 0) +
//     filteredOtherVideos.length;
//     return (
//       <MainLayout requiredRole="student">
//         <div className="space-y-6">
//         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//           <div>
//             <h1 className="text-3xl font-heading font-bold">My Learning Videos</h1>
//             <p className="text-gray-600 mt-1">
//               {totalVideos} video{totalVideos !== 1 ? 's' : ''} available
//             </p>
//           </div>
//           <div className="flex items-center gap-2">
//             <Button
//               variant={viewMode === 'grid' ? 'default' : 'outline'}
//               size="sm"
//               onClick={() => setViewMode('grid')}
//             >
//               Grid
//             </Button>
//             <Button
//               variant={viewMode === 'list' ? 'default' : 'outline'}
//               size="sm"
//               onClick={() => setViewMode('list')}
//             >
//               List
//             </Button>
//           </div>
//         </div>
//         {/* Filters */}
//         <Card className="border-gray-200">
//           <CardContent className="p-4">
//             <div className="flex flex-col sm:flex-row gap-4">
//               <div className="flex-1">
//                 <Input
//                   placeholder="Search videos or classrooms..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   className="w-full"
//                 />
//               </div>
//               <div className="flex gap-2">
//                 {availableBatches.length > 1 && (
//                   <Select value={selectedBatch} onValueChange={setSelectedBatch}>
//                     <SelectTrigger className="w-[140px]">
//                       <SelectValue placeholder="Batch" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       {availableBatches.map((batch) => (
//                         <SelectItem key={batch._id} value={batch._id}>
//                           {batch.year}
//                         </SelectItem>
//                       ))}
//                     </SelectContent>
//                   </Select>
//                 )}
//                 <Select value={statusFilter} onValueChange={setStatusFilter}>
//                   <SelectTrigger className="w-[120px]">
//                     <SelectValue placeholder="Status" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="all">All Status</SelectItem>
//                     <SelectItem value="active">Active</SelectItem>
//                     <SelectItem value="scheduled">Scheduled</SelectItem>
//                     <SelectItem value="expired">Expired</SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>
//             </div>
//           </CardContent>
//         </Card>
//         {/* Content */}
//         {isLoading ? (
//           <div className="flex justify-center py-12">
//             <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
//           </div>
//         ) : (
//           <div className="space-y-8">
//             {/* Classroom Batch Videos */}
//             {filteredClassroomVideos.length > 0 && (
//               <div className="space-y-4">
//                 <div className="flex items-center space-x-2">
//                   <BookOpen className="h-5 w-5 text-blue-600" />
//                   <h2 className="text-xl font-semibold">My Classrooms</h2>
//                   <Badge variant="secondary" className="text-xs">
//                     {filteredClassroomVideos.length} classroom{filteredClassroomVideos.length !== 1 ? 's' : ''}
//                   </Badge>
//                 </div>
//                 <div className="grid gap-4">
//                   {filteredClassroomVideos.map((classroom) => (
//                     <ClassroomCard key={classroom._id} classroom={classroom} />
//                   ))}
//                 </div>
//               </div>
//             )}
//             {/* Other Videos */}
//             {filteredOtherVideos.length > 0 && (
//               <div className="space-y-4">
//                 {filteredClassroomVideos.length > 0 && <Separator />}
//                 <div className="flex items-center space-x-2">
//                   <Video className="h-5 w-5 text-green-600" />
//                   <h2 className="text-xl font-semibold">Other Videos</h2>
//                   <Badge variant="secondary" className="text-xs">
//                     {filteredOtherVideos.length} video{filteredOtherVideos.length !== 1 ? 's' : ''}
//                   </Badge>
//                 </div>
//                 <div className={cn(
//                   viewMode === 'grid'
//                     ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
//                     : "space-y-4"
//                 )}>
//                   {filteredOtherVideos.map((video) => (
//                     <VideoCard key={video._id} video={video} />
//                   ))}
//                 </div>
//               </div>
//             )}
//             {/* No Content State */}
//             {filteredClassroomVideos.length === 0 && filteredOtherVideos.length === 0 && (
//               <Card className="border-gray-200">
//                 <CardContent className="text-center py-12">
//                   <div className="text-gray-500 space-y-2">
//                     <Eye className="h-12 w-12 mx-auto opacity-50" />
//                     <h3 className="font-medium">No videos found</h3>
//                     <p className="text-sm">
//                       {searchTerm || selectedBatch !== 'all' || statusFilter !== 'all'
//                         ? 'Try adjusting your filters'
//                         : 'No videos are available for your batch yet'}
//                     </p>
//                   </div>
//                 </CardContent>
//               </Card>
//             )}
//           </div>
//         )}
//           <EnhancedVideoPlayerDialog />
//           <AccessRestrictionModal />
//         </div>
//       </MainLayout>
//     );
//   };
//   export default StudentClassrooms;  
import React, { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Loader2, Play, Clock, Calendar, Video, BookOpen, ChevronRight, Search } from 'lucide-react';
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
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
  const navigate = useNavigate();
  
  const [classroomVideos, setClassroomVideos] = useState([]);
  const [otherVideos, setOtherVideos] = useState([]);
  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [openClassrooms, setOpenClassrooms] = useState(new Set());

  useEffect(() => {
    const fetchVideos = async () => {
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

        // Fetch classroom videos
        const classrooms = await classroomService.getClassroomsByBatch(studentData.batch._id);
        const classroomVids = classrooms.flatMap(classroom =>
          classroom.videos.map(video => ({
            ...video,
            classroomId: classroom._id,
            classroomName: classroom.name,
            department: classroom.department,
            batch: classroom.batch,
          }))
        );
        setClassroomVideos(classroomVids);

        // Fetch other videos
        const videos = await classroomService.getVideosForStudent(studentData._id, {
          excludeClassroomVideos: true,
        });
        setOtherVideos(videos);

      } catch (error) {
        console.error('Failed to fetch videos:', error);
        toast({ 
          title: 'Error', 
          description: error.message || 'Failed to load videos', 
          variant: 'destructive' 
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (user?.role === 'student') {
      fetchVideos();
    }
  }, [user, toast]);

  // Group videos by classroom
  const groupedClassrooms = classroomVideos.reduce((acc, video) => {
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

  // Filter videos based on search
  const filteredClassrooms = Object.values(groupedClassrooms)
    .map(classroom => ({
      ...classroom,
      videos: classroom.videos.filter(video =>
        video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        classroom.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }))
    .filter(classroom => classroom.videos.length > 0);

  const filteredOtherVideos = otherVideos.filter(video =>
    video.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Navigate to fullscreen player
  const handlePlayVideo = (video) => {
    navigate(`/student/video/${video.classroomId}/${video.videoId}`);
  };

  // Toggle classroom open/closed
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

  // Format helpers
  const formatDateInIST = (dateString) => {
    if (!dateString) return 'N/A';
    const date = parseISO(dateString);
    const istDate = utcToZonedTime(date, 'Asia/Kolkata');
    return format(istDate, 'dd MMM yyyy');
  };

  const formatDuration = (seconds) => {
    if (!seconds) return 'N/A';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes} min`;
  };

  // Video list item component
  const VideoItem = ({ video }) => (
    <div className="flex items-center space-x-4 p-3 rounded-lg border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all">
      <div className="flex-shrink-0 w-20 h-14 bg-gray-100 rounded overflow-hidden relative">
        {video.thumbnail ? (
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div 
          className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center absolute inset-0"
          style={{ display: video.thumbnail ? 'none' : 'flex' }}
        >
          <Video className="h-5 w-5 text-gray-400" />
        </div>
      </div>
      
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-sm line-clamp-1 mb-1">{video.title}</h4>
        <div className="flex items-center space-x-3 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>{formatDateInIST(video.uploadedAt)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{formatDuration(video.duration)}</span>
          </div>
        </div>
      </div>
      
      <Button
        onClick={() => handlePlayVideo(video)}
        size="sm"
        className="h-8 px-3"
      >
        <Play className="h-3 w-3 mr-1" />
        Play
      </Button>
    </div>
  );

  // Classroom card component
  const ClassroomCard = ({ classroom }) => {
    const isOpen = openClassrooms.has(classroom._id);
    const videoCount = classroom.videos.length;

    return (
      <Card className="border-gray-200 overflow-hidden">
        <Collapsible open={isOpen} onOpenChange={() => toggleClassroom(classroom._id)}>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{classroom.name}</CardTitle>
                    <CardDescription className="text-sm">
                      {classroom.batch?.year} • {videoCount} video{videoCount !== 1 ? 's' : ''}
                    </CardDescription>
                  </div>
                </div>
                <ChevronRight className={cn(
                  "h-5 w-5 text-gray-400 transition-transform",
                  isOpen && "rotate-90"
                )} />
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <Separator />
            <CardContent className="p-4 space-y-2">
              {classroom.videos.map((video) => (
                <VideoItem key={video._id} video={video} />
              ))}
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>
    );
  };

  // Other video card component  
  const OtherVideoCard = ({ video }) => (
    <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
      <div className="aspect-video relative overflow-hidden bg-gray-100">
        {video.thumbnail ? (
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div 
          className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center"
          style={{ display: video.thumbnail ? 'none' : 'flex' }}
        >
          <Video className="h-8 w-8 text-gray-400" />
        </div>
        
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
          <Button
            onClick={() => handlePlayVideo(video)}
            className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 hover:bg-white text-gray-900"
            size="sm"
          >
            <Play className="h-4 w-4 mr-1" />
            Play
          </Button>
        </div>
      </div>
      
      <CardContent className="p-4">
        <h3 className="font-semibold line-clamp-2 mb-2">{video.title}</h3>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {formatDateInIST(video.uploadedAt)}
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatDuration(video.duration)}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const totalVideos = filteredClassrooms.reduce((acc, c) => acc + c.videos.length, 0) + filteredOtherVideos.length;

  return (
    <MainLayout requiredRole="student">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">My Videos</h1>
            <p className="text-gray-600 mt-1">
              {totalVideos} video{totalVideos !== 1 ? 's' : ''} available
            </p>
          </div>
          
          <div className="max-w-sm w-full">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search videos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Classroom Videos */}
            {filteredClassrooms.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-600" />
                  <h2 className="text-xl font-semibold">Classrooms</h2>
                  <Badge variant="secondary">{filteredClassrooms.length}</Badge>
                </div>
                <div className="grid gap-4">
                  {filteredClassrooms.map((classroom) => (
                    <ClassroomCard key={classroom._id} classroom={classroom} />
                  ))}
                </div>
              </div>
            )}

            {/* Other Videos */}
            {filteredOtherVideos.length > 0 && (
              <div className="space-y-4">
                {filteredClassrooms.length > 0 && <Separator />}
                <div className="flex items-center gap-2">
                  <Video className="h-5 w-5 text-green-600" />
                  <h2 className="text-xl font-semibold">Other Videos</h2>
                  <Badge variant="secondary">{filteredOtherVideos.length}</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredOtherVideos.map((video) => (
                    <OtherVideoCard key={video._id} video={video} />
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {totalVideos === 0 && (
              <Card>
                <CardContent className="text-center py-12">
                  <Video className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="font-medium text-gray-900">No videos found</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {searchTerm ? 'Try adjusting your search' : 'No videos available yet'}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default StudentClassrooms;
// Proposal: Pre & Post Assessment Test Integration for Finishing School
// Project Title:
// Pre and Post Assessment Test – Finishing School
 
// 1. Objective
// To integrate a Pre & Post Assessment Test module into the existing web application that measures students’ progress across essential soft skills and professional readiness. The module will:
// • Conduct Pre-assessment before training sessions.
// • Conduct Post-assessment after training sessions.
// • Generate comprehensive reports highlighting improvements in student performance at both the individual and batch level.
 
// 2. Key Features
// a) Batch Creation & Management
// • Create batches with a maximum size of 100 students.
// • Unique batch ID and timeline assignment (start & end date).
// b) Assessment Structure
// • Number of Questions: 75 questions.
// • Sections (5 total):
// 1. Confidence Building
// 2. Grooming
// 3. Critical Thinking
// 4. Decision Making
// 5. Financial Literacy
// • Each section contains 15 questions.
// • Assessment format: Multiple Choice Questions (MCQs) with scoring logic predefined.
// c) Pre-Assessment Test
// • Conducted before training sessions.
// • Generates initial baseline report for each student and batch collectively.
// d) Post-Assessment Test
// • Conducted after training sessions.
// • Students must achieve qualification criteria in all 5 sections.
// • Generates improvement report compared with pre-assessment results.
// e) Reporting & Analytics
// • Individual Report: Student-wise performance comparison (Pre vs. Post).
// • Batch Report: Collective progress of the batch (average scores, percentage improvement, section-wise growth).
// • Graphical representation (bar/line/pie charts) for easy visualization.
// • Downloadable in PDF/Excel formats.
 
// 3. Technical Implementation
// • Frontend:
// o User-friendly test interface for students.
// o Dashboard for trainers/admins to monitor batches and reports.
// o Progress visualization charts.
// • Backend:
// o Database schema to store batch details, student data, test results, and reports.
// o Scoring logic engine to calculate section-wise and overall performance.
// o Comparison algorithm for pre vs. post test analysis.
// • Reports Generation:
// o Automated generation of PDF/Excel reports.
// o Admins can export batch-level and student-level reports.
 


// Section A – Decision Making & Critical Thinking (15 Qs)
// 1. You are the leader of a project, and two members are not contributing. What will you do?
// a) Ignore them and finish the work yourself – 1
// b) Confront them angrily in front of others – 1
// c) Speak to them privately, understand their issue, and assign tasks clearly – 4
// d) Complain to faculty immediately – 2
// 2. During an interview, you don’t know the answer to a question. What is the best response?
// a) Stay silent and wait for the next question – 1
// b) Make up an answer confidently – 1
// c) Admit you don’t know, but explain how you would find the solution – 4
// d) Change the subject – 2
// 3. Your laptop crashes before a presentation. What will you do?
// a) Skip and give excuses – 1
// b) Borrow a laptop and quickly recreate key points – 4
// c) Request faculty to postpone – 3
// d) Panic and lose confidence – 1
// 4. You are offered two internships—one pays well but is irrelevant, the other is unpaid but useful. Which do you choose?
// a) Paid one for money – 2
// b) Unpaid but relevant one for growth – 4
// c) Reject both and wait – 1
// d) Ask friends to decide – 1
// 5. In a debate, your opponent presents a strong point. What do you do?
// a) Argue louder – 1
// b) Stay quiet and give up – 1
// c) Accept the point, then respond with logic – 4
// d) Make fun of their idea – 1
// 6. Your friend is nervous before a seminar. What would you do?
// a) Laugh and joke about it – 1
// b) Ignore them – 1
// c) Encourage and share tips – 4
// d) Offer to replace them – 2
// 7. A group member dominates and doesn’t let others speak. Best response?
// a) Stay silent – 1
// b) Complain to teacher – 2
// c) Intervene politely, let others share – 4
// d) Stop contributing – 1
// 8. You are late for an interview due to traffic. What should you do?
// a) Ignore and arrive late silently – 1
// b) Call ahead, inform, and apologize – 4
// c) Make excuses blaming traffic – 3
// d) Cancel the interview – 1
// 9. A team member hasn’t submitted work and deadline is tomorrow. You will:
// a) Leave it incomplete – 1
// b) Finish quietly without telling anyone – 2
// c) Remind them, and if not, finish while informing team/faculty – 4
// d) Shout at them in group chat – 1
// 10. You are asked to work on a task you never tried before. What will you do?
// a) Refuse immediately – 1
// b) Try and learn by doing – 3
// c) Ask for guidance and learn – 4
// d) Copy others blindly – 1
// 11. You forget lines while speaking on stage. What will you do?
// a) Stop and leave – 1
// b) Panic and apologize repeatedly – 1
// c) Pause, breathe, continue naturally – 4
// d) Joke and never continue – 2
// 12. Someone criticizes your idea in a group discussion. What is your reaction?
// a) Argue strongly – 1
// b) Stay silent – 1
// c) Listen calmly, clarify, welcome feedback – 4
// d) Ignore them completely – 2
// 13. In Q&A after your presentation, someone asks a difficult question. You will:
// a) Say “I don’t know” and stop – 1
// b) Get defensive – 1
// c) Acknowledge, share perspective, or promise to find answer – 4
// d) Ignore question – 2
// 14. You are asked about your career goals at a networking event. What’s best?
// a) “I don’t know, let’s see” – 1
// b) Vague answer – 2
// c) Share clear goals and preparation steps – 4
// d) Change topic – 1
// 15. You are given 2 minutes to convince someone to hire you. Focus on:
// a) Family background – 1
// b) Hobbies only – 1
// c) Skills, achievements, value you bring – 4
// d) Random stories – 2
 
// Section B – Confidence, Grooming & Styling (15 Qs)
// 16. For a job interview, the most appropriate outfit is:
// a) Jeans & T-shirt – 1
// b) Formal shirt/trousers or saree/salwar, neat grooming – 4
// c) Bright party wear – 1
// d) Sportswear – 1
// 17. Which factor matters most in making a first impression?
// a) Only looks – 1
// b) Dressing, body language, and confidence together – 4
// c) Just speaking loudly – 1
// d) Carrying gadgets – 1
// 18. You woke up late for an interview. What grooming should you NOT skip?
// a) Neat clothes, combed hair, fresh breath – 4
// b) Strong perfume only – 1
// c) Heavy makeup/accessories – 1
// d) Skip grooming to save time – 1
// 19. You are part of a group photo shoot. Best presentation?
// a) Slouching casually – 1
// b) Upright posture, neat dress, pleasant smile – 4
// c) Funny faces – 1
// d) Looking away – 1
// 20. If your employer checks your social media, which profile picture is best?
// a) Professional-looking photo – 4
// b) Party group photo – 1
// c) Cartoon image – 1
// d) No picture – 1
// 21. For a professional conference, which accessory is most appropriate?
// a) Flashy jewelry – 1
// b) Simple watch/ID badge – 4
// c) Party-style accessories – 1
// d) Loud headphones – 1
// 22. Which is NOT part of good grooming?
// a) Clean, ironed clothes – 1
// b) Combed hair – 1
// c) Dirty shoes, “nobody notices” – 1
// d) Personal hygiene – 4
// 23. For a formal group discussion, which posture is best?
// a) Slouching – 1
// b) Leaning back – 2
// c) Upright, open body language – 4
// d) Fidgeting – 1
// 24. Which accessory should be avoided in an interview?
// a) Simple watch – 1
// b) Small earrings – 2
// c) Heavy perfume & flashy accessories – 4
// d) Neat folder – 1
// 25. In an online interview, best background?
// a) Bed with clothes – 1
// b) Plain wall/organized desk – 4
// c) Party decorations – 1
// d) Movie posters – 1
// 26. Most important grooming before a face-to-face interview?
// a) Only branded clothes – 1
// b) Clean clothes, neat appearance, polished shoes – 4
// c) Heavy makeup – 1
// d) Expensive perfume – 1
// 27. Hosting an event without preparation, what’s best?
// a) Refuse – 1
// b) Accept, engage audience naturally – 4
// c) Read paper mechanically – 2
// d) Speak very little – 1
// 28. Self-introduction in interview (60 sec). Best approach?
// a) Only hobbies – 1
// b) Name, qualification, career goals, skills – 4
// c) Family background in detail – 1
// d) “I don’t like introductions” – 1
// 29. Which shows confidence?
// a) Avoiding eye contact – 1
// b) Clear voice, eye contact, relaxed body language – 4
// c) Speaking too fast – 1
// d) Folding arms tightly – 1
// 30. What does grooming mainly include?
// a) Only fashion sense – 1
// b) Cleanliness, neat dressing, hygiene, appearance – 4
// c) Copying celebrity looks – 1
// d) Expensive brands – 1
 
// Section C – Financial Literacy (15 Qs)
// 31. You get ₹1,000 pocket money. Best practice?
// a) Spend all – 1
// b) Save 20–30%, spend rest wisely – 4
// c) Lend full to a friend – 2
// d) Keep idle – 1
// 32. Budgeting means:
// a) Only tracking spending – 1
// b) Planning income & expenses in advance – 4
// c) Investing in stocks – 2
// d) Saving during emergencies – 3
// 33. Which is a need, not a want?
// a) Shoes for college – 4
// b) Latest branded sneaker – 1
// c) Eating out daily – 1
// d) Gaming gadget – 1
// 34. Safest place to keep savings?
// a) Under mattress – 1
// b) With friend – 1
// c) In bank account – 4
// d) In wallet – 2
// 35. Benefit of saving in bank?
// a) Earn interest – 4
// b) Money doubles yearly – 1
// c) No need to track expenses – 2
// d) Unlimited withdrawals – 1
// 36. Save ₹500 every month for 1 year. Total = ?
// a) ₹500 – 1
// b) ₹5,000 – 1
// c) ₹6,000 – 4
// d) ₹12,000 – 2
// 37. You want a ₹30,000 phone, budget ₹15,000. Best choice?
// a) Buy on loan immediately – 1
// b) Wait, save, or choose affordable option – 4
// c) Borrow from many friends – 1
// d) Use exam fee money – 1
// 38. Riskiest borrowing option for students?
// a) Library book – 1
// b) High-interest loan/credit card debt – 4
// c) Borrow pen – 1
// d) Borrow notes – 1
// 39. Spending more than earning leads to:
// a) Debt-free life – 1
// b) Going into debt – 4
// c) Faster savings – 1
// d) Automatic income increase – 1
// 40. Main advantage of saving early?
// a) More spending now – 1
// b) Money grows over time with interest/returns – 4
// c) No need to study – 1
// d) Avoid money management – 1
// 41. Safest beginner investment?
// a) Daily stock trading without knowledge – 1
// b) Fixed deposit/recurring deposit – 4
// c) Betting on matches – 1
// d) Lottery tickets – 1
// 42. You earn ₹5,000 from part-time job. Best approach?
// a) Spend all – 1
// b) Save some, invest some, spend rest – 4
// c) Keep idle – 2
// d) Give away fully – 1
// 43. Shopping ₹2,000 → spent ₹1,500. What to do with ₹500?
// a) Spend unnecessarily – 1
// b) Save for future – 4
// c) Lend blindly – 1
// d) Throw in drawer – 1
// 44. Scheme doubles money in a month. Best reaction?
// a) Invest quickly – 1
// b) Likely a scam – avoid – 4
// c) Borrow more to invest – 1
// d) Ask friends to invest – 2
// 45. Planning higher studies. First financial step?
// a) Budget tuition, living, exam costs – 4
// b) Spend on luxuries first – 1
// c) Depend only on loans – 2
// d) Avoid saving – parents manage – 1
// Section E – Time Management (6 Questions)
// 46. Assignment, family event, and exam same day. Choice?
// a) Skip assignment (2)
// b) Prioritize exam, plan assignment early (4)
// c) Event first (1)
// d) Stress out (1)
// 47. Planning tasks:
// a) To-do list, prioritize urgent (4)
// b) Do random (2)
// c) Last moment (1)
// d) Ask others (3)
// 48. Procrastination often leads to:
// a) Better performance (1)
// b) Missed deadlines & stress (4)
// c) No effect (2)
// d) More free time (3)
// 49. Time wasters example:
// a) Social media scrolling (4)
// b) Study planning (2)
// c) Exercise (1)
// d) Breaks at intervals (3)
// 50. Best time to study for concentration:
// a) Late night always (2)
// b) Fixed routine, distraction-free (4)
// c) Random whenever (1)
// d) When friends are studying (3)
// 51. You are late for class often. Best solution?
// a) Ignore, continue being late (1)
// b) Sleep early, plan routine (4)
// c) Blame traffic (2)
// d) Rush last moment daily (3)
// 52. When prioritizing tasks, the best method is:
// a) Do easy ones first (2)
// b) Focus urgent & important first (4)
// c) Random order (1)
// d) Copy others’ plan (3)
// 53. If you have 2 hours for study, best strategy?
// a) Continuous with no break (2)
// b) Divide into focused slots with breaks (4)
// c) Study while scrolling phone (1)
// d) Wait until last 10 min (1)
// 54. Effective use of a daily planner means:
// a) Writing but never checking (2)
// b) Listing tasks & reviewing progress (4)
// c) Only for decoration (1)
// d) Filling randomly (3)
// 55. If deadline is in 1 week, best action?
// a) Start today in parts (4)
// b) Delay till last night (1)
// c) Ask friends to do (2)
// d) Ignore until reminder (1)
// 56. Which activity is productive?
// a) Watching reels while studying (1)
// b) Preparing notes (4)
// c) Gossiping (1)
// d) Checking phone every 5 min (2)
// 57. Arriving late daily at class shows:
// a) Poor planning (2)
// b) Laziness (1)
// c) Lack of time mgmt (4)
// d) Busy schedule (3)
// 58. If 3 assignments are due in 2 days, what’s best?
// a) Start most difficult first (4)
// b) Do whichever easy (2)
// c) Panic & delay (1)
// d) Ask friend for help in all (3)
// 59. Good time management requires:
// a) Planning + discipline (4)
// b) Stressing continuously (2)
// c) No planning (1)
// d) Only copying friends’ plan (3)
// 60. Smart study technique is:
// a) Highlight key points (4)
// b) Read all night before exam (2)
// c) Memorize blindly (1)
// d) Ignore revision (1)
 
 
// Section F – Stress Management (6 Questions)
// 61. Exam anxiety coping:
// a) Relaxation techniques (4)
// b) Over-study without sleep (2)
// c) Procrastinate (1)
// d) Compare with peers (2)
// 62. Presentation – forget point. Action?
// a) Pause, recall, reframe (4)
// b) Panic & stop (1)
// c) Apologize & sit down (2)
// d) Make up unrelated points (3)
// 63. Stress sometimes helps (Eustress). Example?
// a) Motivated before interview (4)
// b) Freezing before exam (1)
// c) Overthinking mistakes (2)
// d) Arguing with friends (1)
// 64. Long-term stress can cause:
// a) Better health (1)
// b) Anxiety, poor focus (4)
// c) Laziness (2)
// d) Extra motivation (3)
// 65. Stress-busting activity before exams:
// a) Deep breathing, exercise (4)
// b) Gaming till late night (2)
// c) Social media marathon (1)
// d) Avoid sleep (1)
// 66. Friend stressed before viva. Best help?
// a) Motivate, help revise (4)
// b) Tease them (1)
// c) Ignore them (2)
// d) Tell them to skip viva (1)
// 67. •  Which stress type can be positive?
// a) Eustress (motivating) (4)
// b) Chronic stress (1)
// c) Overthinking (1)
// d) Anxiety disorder (2)
// 68. •  If overwhelmed with tasks, best action?
// a) Break into smaller steps (4)
// b) Leave everything (1)
// c) Cry & complain (2)
// d) Copy from others (3)
// 69. •  Deep breathing helps because:
// a) Distracts temporarily (2)
// b) Reduces anxiety & clears mind (4)
// c) Wastes time (1)
// d) Avoids responsibility (1)
// 70. •  When stressed, which food helps?
// a) Junk food & soda (1)
// b) Balanced meal & water (4)
// c) Skip eating (1)
// d) Only coffee (2)
// 71. •  Listening to music for stress relief is:
// a) Helpful if calming (4)
// b) Party music all night (2)
// c) Only if lyrics match mood (3)
// d) Never helps (1)
// 72. •  Best mindset during stress:
// a) I can’t handle this (1)
// b) Focus on solution, not problem (4)
// c) Blame others (2)
// d) Quit immediately (1)
// 73. •  Daily practice to reduce stress:
// a) Regular exercise & sleep (4)
// b) Endless social media (1)
// c) Gaming marathons (2)
// d) Avoiding people (2)
// 74. •  Stress before exams can be reduced by:
// a) Preparing timetable & sticking (4)
// b) Waiting till last night (1)
// c) Discussing worries all day (2)
// d) Ignoring completely (1)
// 75. •  If your friend panics before results:
// a) Calm them, encourage positive outlook (4)
// b) Tease them (1)
// c) Avoid them (2)
// d) Spread panic too (1)
 

 

 

 

 

// Step 1: Assign Scores
// Each question already has scores assigned for each option. For example, in Section A:
// • Q1:
// o a = 1
// o b = 1
// o c = 4
// o d = 2
// When a student selects an option, note the score corresponding to that choice.
 
// Step 2: Calculate Section Score
// For each section, add the scores of all questions answered by the student.
// Example – Section A (Decision Making & Critical Thinking, 15 Qs):
// If a student selects the following options:
// • Q1 → c (4), Q2 → c (4), Q3 → b (4), … Q15 → c (4)
// Then the total score for Section A = sum of all 15 question scores.
// • Max possible = 15 questions × 4 points = 60 points
 
// Step 3: Calculate Overall Score
// After calculating individual section scores, add them together to get the total assessment score.
// • Section A = 15 Qs → Max 60
// • Section B = 15 Qs → Max 60
// • Section C = 15 Qs → Max 60
// • Section E = 10 Qs (Time Management – 10 Qs?) → Max 40 (if 4 points max per Q)
// • Section F = 15 Qs (Stress Management) → Max 60
// Adjust for the exact number of questions in each section. For your data:
// • Section A: 15 Qs
// • Section B: 15 Qs
// • Section C: 15 Qs
// • Section E (Time Management): 15 Qs? You listed 10 in the text. Max = 4 × 10 = 40
// • Section F (Stress Management): 15 Qs? You listed 15. Max = 60
// Total Max Score = sum of max scores of all sections.
 
// Step 4: Convert to Percentage (Optional)
// If you want a percentage:

 
// Step 5: Categorize / Interpret Scores
// You can create categories like:
// % Score
// Interpretation
// 80–100
// Excellent
// 60–79
// Good
// 40–59
// Average
// <40
// Needs Improvement
 