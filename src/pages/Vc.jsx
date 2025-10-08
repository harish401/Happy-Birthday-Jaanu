
// import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { ArrowLeft, Clock, Eye, CheckCircle, AlertCircle } from 'lucide-react';
// import { useAuth } from '@/contexts/AuthContext';
// import { useToast } from '@/components/ui/use-toast';
// import { Button } from '@/components/ui/button';
// import { Progress } from '@/components/ui/progress';
// import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
// import Vimeo from '@u-wave/react-vimeo';
// import classroomService from '@/lib/classroomService';
// import studentService from '@/lib/studentService';

// const VideoPlayerPage = () => {
//   const { classroomId, videoId } = useParams();
//   const navigate = useNavigate();
//   const { user } = useAuth();
//   const { toast } = useToast();
  
//   const [video, setVideo] = useState(null);
//   const [student, setStudent] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [videoError, setVideoError] = useState(false);
//   const [accessStatus, setAccessStatus] = useState(null);
//   const [videoProgress, setVideoProgress] = useState(0);
//   const [currentTime, setCurrentTime] = useState(0);
//   const [duration, setDuration] = useState(0);
//   const [showProgressWarning, setShowProgressWarning] = useState(false);
//   const [watchStartTime, setWatchStartTime] = useState(null);
  
//   const vimeoPlayerRef = useRef(null);
//   const maxProgressRef = useRef(0);

//   useEffect(() => {
//     const initializeVideo = async () => {
//       setIsLoading(true);
//       try {
//         if (!user?._id) throw new Error('User not found');
//         console.log('Received params:', { classroomId, videoId });

//         const studentData = await studentService.getStudentByUserId(user._id);
//         if (!studentData?._id) throw new Error('Student profile not found');
//         setStudent(studentData);

//         const accessCheck = await classroomService.checkVideoAccess(
//           studentData._id,
//           classroomId,
//           videoId
//         );

//         if (!accessCheck.canAccess) {
//           toast({
//             title: 'Access Denied',
//             description: accessCheck.reason,
//             variant: 'destructive',
//           });
//           navigate('/student/classrooms');
//           return;
//         }

//         // Fetch video from classrooms
//         const classrooms = await classroomService.getClassroomsByBatch(studentData.batch._id);
//         console.log('Classrooms fetched:', classrooms);

//         let foundVideo = classrooms
//           .flatMap(classroom => classroom.videos.map(v => ({
//             ...v,
//             classroomId: classroom._id,
//             classroomName: classroom.name,
//           })))
//           .find(v => v.classroomId === classroomId && v.videoId.toString() === videoId.toString());

//         // Fallback: check non-classroom videos
//         if (!foundVideo) {
//           console.log('Video not found in classrooms, checking other videos');
//           const otherVideos = await classroomService.getVideosForStudent(studentData._id, {
//             excludeClassroomVideos: true,
//           });
//           foundVideo = otherVideos.find(v => v.classroomId === classroomId && v.videoId.toString() === videoId.toString());
//         }

//         if (!foundVideo) {
//           throw new Error('Video not found');
//         }

//         console.log('Found video:', foundVideo);
//         setVideo(foundVideo);

//         const stats = await classroomService.getVideoAccessStats(
//           studentData._id,
//           classroomId,
//           videoId
//         );
//         setAccessStatus(stats);
//         setVideoProgress(stats.lastWatchedPercentage || 0);
//         maxProgressRef.current = stats.lastWatchedPercentage || 0;

//         setWatchStartTime(Date.now());
//       } catch (error) {
//         console.error('Failed to initialize video:', error);
//         toast({
//           title: 'Error',
//           description: error.message || 'Failed to load video',
//           variant: 'destructive',
//         });
//         setVideoError(true);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     if (classroomId && videoId && user) {
//       initializeVideo();
//     }
//   }, [classroomId, videoId, user, navigate, toast]);

//   const handleVideoProgress = useCallback(async (state) => {
//     if (!video || !student) return;

//     const watchedPercentage = Math.round(state.percent * 100);
//     const watchedDuration = Math.floor(state.seconds);

//     setCurrentTime(watchedDuration);
//     setDuration(Math.floor(state.duration || 0));
//     setVideoProgress(watchedPercentage);

//     if (watchedPercentage > maxProgressRef.current) {
//       maxProgressRef.current = watchedPercentage;
//     }

//     if (watchedPercentage >= 90 && watchedPercentage < 100 && !showProgressWarning) {
//       setShowProgressWarning(true);
//       toast({
//         title: 'Almost Done!',
//         description: `Watch ${100 - watchedPercentage}% more to complete this access`,
//         duration: 3000,
//       });
//     } else if (watchedPercentage === 100 && showProgressWarning) {
//       setShowProgressWarning(false);
//     }

//     if (watchedPercentage % 10 === 0 || watchedPercentage === 100) {
//       try {
//         await classroomService.updateVideoProgress(
//           student._id,
//           classroomId,
//           videoId,
//           watchedPercentage,
//           watchedDuration,
//           watchedPercentage === 100
//         );
//       } catch (error) {
//         console.error('Failed to update progress:', error);
//         toast({
//           title: 'Progress Update Failed',
//           description: 'Unable to save progress. Please try again.',
//           variant: 'destructive',
//         });
//       }
//     }
//   }, [video, student, showProgressWarning, toast, classroomId, videoId]);

//   const handleVideoEnd = async () => {
//     if (!video || !student || videoProgress < 100) return;

//     try {
//       await classroomService.updateVideoProgress(
//         student._id,
//         classroomId,
//         videoId,
//         100,
//         duration,
//         true
//       );

//       await classroomService.recordVideoAccess(
//         student._id,
//         classroomId,
//         videoId
//       );

//       setAccessStatus(prev => ({
//         ...prev,
//         accessCount: (prev?.accessCount || 0) + 1,
//         viewCount: (prev?.viewCount || 0) + 1,
//         lastWatchedPercentage: 100
//       }));

//       toast({
//         title: 'Video Completed!',
//         description: 'Access completed. You can watch again if accesses remain.',
//         duration: 5000,
//       });

//       setTimeout(() => {
//         navigate('/student/classrooms');
//       }, 3000);
//     } catch (error) {
//       console.error('Failed to record completion:', error);
//       toast({
//         title: 'Error',
//         description: 'Failed to record completion. Please try again.',
//         variant: 'destructive',
//       });
//     }
//   };

//   const VimeoPlayer = useMemo(() => {
//     const handleReady = (player) => {
//       vimeoPlayerRef.current = player;
      
//       player.on('timeupdate', (data) => {
//         player.getDuration().then((duration) => {
//           const percent = data.seconds / duration;
//           handleVideoProgress({
//             percent,
//             seconds: data.seconds,
//             duration
//           });
//         });
//       });

//       player.on('seeked', (data) => {
//         const currentProgress = maxProgressRef.current / 100;
//         if (data.percent > currentProgress + 0.05) {
//           player.setCurrentTime(currentProgress * data.duration).catch((error) => {
//             console.error('Seek restriction error:', error);
//             toast({
//               title: 'Seeking Restricted',
//               description: 'You can only seek to previously watched portions.',
//               variant: 'destructive',
//               duration: 3000,
//             });
//           });
//         } else {
//           player.getDuration().then((duration) => {
//             const percent = data.seconds / duration;
//             handleVideoProgress({
//               percent,
//               seconds: data.seconds,
//               duration
//             });
//           });
//         }
//       });

//       player.on('ended', handleVideoEnd);
//     };

//     const handleError = () => {
//       setVideoError(true);
//       toast({
//         title: 'Video Error',
//         description: 'Failed to load video. Please try again.',
//         variant: 'destructive',
//       });
//     };

//     return (
//       <Vimeo
//         video={video?.videoId}
//         className="w-full h-full"
//         autoplay={true}
//         controls
//         color="6b21a8"
//         title={false}
//         byline={true}
//         portrait={false}
//         onReady={handleReady}
//         onError={handleError}
//         responsive={true}
//         muted={false}
//         onProgress={handleVideoProgress}
//       />
//     );
//   }, [video?.videoId, handleVideoProgress, handleVideoEnd, toast]);

//   const formatTime = (seconds) => {
//     const mins = Math.floor(seconds / 60);
//     const secs = seconds % 60;
//     return `${mins}:${secs.toString().padStart(2, '0')}`;
//   };

//   if (isLoading) {
//     return (
//       <div className="min-h-screen bg-black flex items-center justify-center">
//         <div className="text-white text-center">
//           <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white mx-auto mb-4"></div>
//           <p>Loading video...</p>
//         </div>
//       </div>
//     );
//   }

//   if (videoError || !video) {
//     return (
//       <div className="min-h-screen bg-black flex items-center justify-center">
//         <div className="max-w-7xl mx-auto p-4 text-white">
//           <Alert className="border-red-500 bg-red-500/10">
//             <AlertCircle className="h-4 w-4 text-red-500" />
//             <AlertTitle className="text-red-500">Error</AlertTitle>
//             <AlertDescription className="text-red-400">
//               Failed to load video. Please try again or return to videos.
//             </AlertDescription>
//           </Alert>
//           <Button
//             variant="ghost"
//             className="mt-4 text-white hover:bg-gray-800"
//             onClick={() => navigate('/student/classrooms')}
//           >
//             <ArrowLeft className="h-4 w-4 mr-2" />
//             Back to Videos
//           </Button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-black text-white">
//       <div className="bg-black/80 backdrop-blur-sm border-b border-gray-800 p-4">
//         <div className="max-w-7xl mx-auto flex items-center justify-between">
//           <div className="flex items-center space-x-4">
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={() => navigate('/student/classrooms')}
//               className="text-white hover:bg-gray-800"
//             >
//               <ArrowLeft className="h-4 w-4 mr-2" />
//               Back to Videos
//             </Button>
//             <div>
//               <h1 className="text-lg font-semibold">{video.title}</h1>
//               <p className="text-sm text-gray-400">{video.classroomName}</p>
//             </div>
//           </div>
//           <div className="flex items-center space-x-4 text-sm">
//             <div className="flex items-center gap-2">
//               <Eye className="h-4 w-4" />
//               <span>Access: {accessStatus?.accessCount || 0}</span>
//             </div>
//             <div className="flex items-center gap-2">
//               <CheckCircle className="h-4 w-4" />
//               <span>Views: {accessStatus?.viewCount || 0}</span>
//             </div>
//           </div>
//         </div>
//       </div>

//       {showProgressWarning && (
//         <div className="max-w-7xl mx-auto p-4">
//           <Alert className="border-yellow-500 bg-yellow-500/10">
//             <Clock className="h-4 w-4 text-yellow-500" />
//             <AlertTitle className="text-yellow-500">Progress Tracking</AlertTitle>
//             <AlertDescription className="text-yellow-400">
//               Watch 100% to complete this access. Current: {videoProgress}%
//             </AlertDescription>
//           </Alert>
//         </div>
//       )}

//       <div className="max-w-7xl mx-auto p-4">
//         <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden">
//           {videoError ? (
//             <div className="absolute inset-0 flex items-center justify-center">
//               <div className="text-center">
//                 <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
//                 <p className="text-xl font-semibold mb-2">Video Error</p>
//                 <p className="text-gray-400">Failed to load video. Please try again.</p>
//               </div>
//             </div>
//           ) : (
//             <div className="w-full h-full">
//               {VimeoPlayer}
//             </div>
//           )}
//           {duration > 0 && (
//             <div className="absolute top-4 right-4 bg-black/70 px-3 py-1 rounded-lg text-sm">
//               {formatTime(currentTime)} / {formatTime(duration)}
//             </div>
//           )}
//         </div>

//         <div className="mt-6 bg-gray-800 p-4 rounded-lg">
//           <div className="flex items-center justify-between mb-2">
//             <span className="text-sm font-medium">Video Progress</span>
//             <span className="text-sm text-gray-400">{videoProgress}%</span>
//           </div>
//           <Progress value={videoProgress} className="h-2" />
//           <div className="flex justify-between text-xs text-gray-500 mt-1">
//             <span>Required: 100%</span>
//             <span className={videoProgress >= 100 ? "text-green-400" : ""}>
//               {videoProgress >= 100 ? "✓ Completed" : "In Progress"}
//             </span>
//           </div>
//         </div>

//         <div className="mt-6 bg-gray-800 p-4 rounded-lg">
//           <h3 className="font-semibold mb-2">Video Information</h3>
//           <div className="grid grid-cols-2 gap-4 text-sm">
//             <div>
//               <span className="text-gray-400">Duration:</span>
//               <span className="ml-2">{formatTime(duration)}</span>
//             </div>
//             <div>
//               <span className="text-gray-400">Classroom:</span>
//               <span className="ml-2">{video.classroomName}</span>
//             </div>
//             <div>
//               <span className="text-gray-400">Required Progress:</span>
//               <span className="ml-2">100%</span>
//             </div>
//             <div>
//               <span className="text-gray-400">Status:</span>
//               <span className={`ml-2 ${videoProgress >= 100 ? 'text-green-400' : 'text-yellow-400'}`}>
//                 {videoProgress >= 100 ? 'Completed' : 'In Progress'}
//               </span>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default VideoPlayerPage;
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import Vimeo from '@u-wave/react-vimeo';
import classroomService from '@/lib/classroomService';
import studentService from '@/lib/studentService';

const VideoPlayerPage = () => {
  const { classroomId, videoId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [video, setVideo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    const fetchVideo = async () => {
      setIsLoading(true);
      try {
        if (!user?._id) throw new Error('User not found');

        const studentData = await studentService.getStudentByUserId(user._id);
        if (!studentData?._id) throw new Error('Student profile not found');

        // Fetch video from classrooms
        const classrooms = await classroomService.getClassroomsByBatch(studentData.batch._id);
        
        let foundVideo = classrooms
          .flatMap(classroom => classroom.videos.map(v => ({
            ...v,
            classroomId: classroom._id,
            classroomName: classroom.name,
          })))
          .find(v => v.classroomId === classroomId && v.videoId.toString() === videoId.toString());

        // Fallback: check non-classroom videos
        if (!foundVideo) {
          const otherVideos = await classroomService.getVideosForStudent(studentData._id, {
            excludeClassroomVideos: true,
          });
          foundVideo = otherVideos.find(v => 
            v.classroomId === classroomId && v.videoId.toString() === videoId.toString()
          );
        }

        if (!foundVideo) {
          throw new Error('Video not found');
        }

        setVideo(foundVideo);
      } catch (error) {
        console.error('Failed to load video:', error);
        toast({
          title: 'Error',
          description: error.message || 'Failed to load video',
          variant: 'destructive',
        });
        setVideoError(true);
      } finally {
        setIsLoading(false);
      }
    };

    if (classroomId && videoId && user) {
      fetchVideo();
    }
  }, [classroomId, videoId, user, toast]);

  const handleVideoError = () => {
    setVideoError(true);
    toast({
      title: 'Video Error',
      description: 'Failed to load video. Please try again.',
      variant: 'destructive',
    });
  };

  const handleGoBack = () => {
    navigate('/student-classroom');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading video...</p>
        </div>
      </div>
    );
  }

  if (videoError || !video) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <p className="text-xl mb-4">Failed to load video</p>
          <Button
            variant="outline"
            onClick={handleGoBack}
            className="text-white border-white hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Videos
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="bg-black/90 backdrop-blur border-b border-gray-800 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleGoBack}
              className="text-white hover:bg-gray-800"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="text-white">
              <h1 className="text-lg font-semibold">{video.title}</h1>
              <p className="text-sm text-gray-400">{video.classroomName}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Video Player */}
      <div className="max-w-7xl mx-auto p-4">
        <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden">
          <Vimeo
            video={video.videoId}
            className="w-full h-full"
            autoplay={true}
            controls
            color="6b21a8"
            title={false}
            byline={false}
            portrait={false}
            onError={handleVideoError}
            responsive={true}
          />
        </div>

        {/* Video Info */}
        <div className="mt-6 bg-gray-900 text-white p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-2">{video.title}</h2>
          <p className="text-gray-400">Classroom: {video.classroomName}</p>
          {video.description && (
            <p className="text-gray-300 mt-4">{video.description}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoPlayerPage;