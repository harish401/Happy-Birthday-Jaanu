// components/StudentClassrooms.jsx
import React, { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Loader2, Play } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import Vimeo from '@u-wave/react-vimeo';
import classroomService from '@/lib/classroomService';
import studentService from '@/lib/studentService';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';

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
  const [classrooms, setClassrooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlayVideoDialogOpen, setIsPlayVideoDialogOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState('all');
  const [availableBatches, setAvailableBatches] = useState([]);

  useEffect(() => {
    const fetchVideosAndBatches = async () => {
      setIsLoading(true);
      try {
        if (!user?._id) {
          throw new Error('User information missing');
        }

        // Fetch student data
        const studentData = await studentService.getStudentByUserId(user._id);
        if (!studentData?._id) {
          throw new Error('Student profile not found');
        }

        // Fetch videos for the student
        const videos = await classroomService.getVideosForStudent(studentData._id);

        // Extract unique batches from videos
        const batches = [
          { _id: 'all', year: 'All Batches' },
          ...new Map(
            videos
              .filter((video) => video.batch)
              .map((video) => [video.batch._id, video.batch])
          ).values(),
        ];
        setAvailableBatches(batches);

        // Group videos by classroom
        const groupedVideos = {};
        videos.forEach((video) => {
          if (selectedBatch !== 'all' && video.batch?._id !== selectedBatch) {
            return; // Filter by selected batch
          }
          if (!groupedVideos[video.classroomId]) {
            groupedVideos[video.classroomId] = {
              _id: video.classroomId,
              name: video.classroomName,
              department: video.department,
              batch: video.batch,
              videos: [],
            };
          }
          groupedVideos[video.classroomId].videos.push(video);
        });

        setClassrooms(Object.values(groupedVideos));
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
  }, [user, toast, selectedBatch]);

  const handlePlayVideo = (video) => {
    setSelectedVideo(video);
    setIsPlayVideoDialogOpen(true);
    setVideoLoading(true);
    setVideoError(false);
  };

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

  const formatDateInIST = (dateString) => {
    if (!dateString) return 'N/A';
    const date = parseISO(dateString);
    const istDate = utcToZonedTime(date, 'Asia/Kolkata');
    return format(istDate, 'dd MMM yyyy, h:mm a');
  };

  const formatSchedule = (startDate, endDate) => {
    if (!startDate || !endDate) return 'Not scheduled';
    const start = formatDateInIST(startDate);
    const end = formatDateInIST(endDate);
    return `${start} - ${end.split(', ')[1]}`;
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'scheduled':
        return 'default';
      case 'expired':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getAssignmentType = (video, studentId) => {
    if (video.schedulingType === 'specific' && video.specificStudents?.includes(studentId)) {
      return 'Personal';
    } else if (video.schedulingType === 'batch' && video.batches?.includes(video.batch?._id)) {
      return 'Batch';
    } else if (video.schedulingType === 'department') {
      return 'Department';
    } else if (video.schedulingType === 'all') {
      return 'All Students';
    }
    return 'Unknown';
  };

  return (
    <MainLayout requiredRole="student">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-heading font-bold">My Classrooms</h1>
        {availableBatches.length > 1 && (
          <Select value={selectedBatch} onValueChange={setSelectedBatch}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select Batch" />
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
      </div>

      <div className="space-y-6">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
          </div>
        ) : classrooms.length === 0 ? (
          <Card className="border border-gray-200 shadow-sm">
            <CardContent className="text-center py-8 text-gray-500">
              No classrooms found for your {selectedBatch === 'all' ? 'batch' : 'selected batch'}.
            </CardContent>
          </Card>
        ) : (
          classrooms.map((classroom) => (
            <Card key={classroom._id} className="border border-gray-200 shadow-sm">
              <CardHeader>
                <CardTitle>{classroom.name}</CardTitle>
                <CardDescription>
                  Department: {classroom.department?.name || 'N/A'} | Batch:{' '}
                  {classroom.batch?.year || 'N/A'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {classroom.videos.length === 0 ? (
                  <div className="text-gray-500">No videos available.</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Schedule (IST)</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Assigned To</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {classroom.videos.map((video) => (
                        <TableRow key={video._id}>
                          <TableCell>{video.title}</TableCell>
                          <TableCell>{formatSchedule(video.startDate, video.endDate)}</TableCell>
                          <TableCell>
                            <Badge variant={getStatusVariant(video.status)} className="capitalize">
                              {video.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{getAssignmentType(video, user?._id)}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {video.status === 'expired' ? (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="text-gray-400 cursor-not-allowed"
                                      disabled
                                    >
                                      <Play className="h-4 w-4 mr-1" />
                                      Play
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    Your video is expired. Contact admin.
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-primary-600 hover:text-primary-700"
                                onClick={() => handlePlayVideo(video)}
                              >
                                <Play className="h-4 w-4 mr-1" />
                                Play
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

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
    </MainLayout>
  );
};

export default StudentClassrooms;