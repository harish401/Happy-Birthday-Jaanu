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
import Vimeo from '@u-wave/react-vimeo';
import classroomService from '@/lib/classroomService';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import studentService from '@/lib/studentService';

const StudentClassrooms = () => {
  const { user } = useAuth();
  console.log(JSON.stringify(user) + 'userr')
  const { toast } = useToast();
  const [classrooms, setClassrooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlayVideoDialogOpen, setIsPlayVideoDialogOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState(false);

  // Fetch classrooms for student's batch
  // Fetch classrooms for student's batch
// Fetch classrooms for student's batch
useEffect(() => {
    const fetchStudentAndClassrooms = async () => {
      setIsLoading(true);
      try {
        if (!user?._id) {
          toast({
            title: "Error",
            description: "User information missing. Please log in again.",
            variant: "destructive",
          });
          setIsLoading(false);
          return;
        }
  
        const studentData = await studentService.getStudentByUserId(user._id);
  
        if (!studentData?.batch) {
          toast({
            title: "Error",
            description: "Batch information missing. Contact support.",
            variant: "destructive",
          });
          return;
        }
  
        const classrooms = await classroomService.getClassroomsByBatch(studentData.batch._id);
        setClassrooms(classrooms);
  
      } catch (error) {
        console.error('Failed to fetch data:', error);
        toast({
          title: 'Error',
          description: error.message || 'Failed to load classrooms',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
  
    if (user?.role === 'student') {
      fetchStudentAndClassrooms();
    } else {
      setIsLoading(false);
    }
  }, [user, toast]);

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

  return (
    <MainLayout requiredRole="student">
      <div className="mb-6">
        <h1 className="text-3xl font-heading font-bold">My Classrooms</h1>
      </div>

      <div className="space-y-6">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
          </div>
        ) : classrooms.length === 0 ? (
          <Card className="border border-gray-200 shadow-sm">
            <CardContent className="text-center py-8 text-gray-500">
              No classrooms found for your batch.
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
                  <div className="space-y-4">
                    {classroom.videos.map((video) => (
                      <div key={video._id} className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-primary-600 hover:text-primary-700"
                          onClick={() => handlePlayVideo(video)}
                        >
                          <Play className="h-4 w-4 mr-1" />
                          {video.title}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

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
    </MainLayout>
  );
};

export default StudentClassrooms;