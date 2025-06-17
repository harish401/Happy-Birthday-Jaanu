import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const AddVideoDialog = ({
  isAddVideoDialogOpen,
  setIsAddVideoDialogOpen,
  vimeoVideos,
  videoFormData,
  setVideoFormData,
  handleAddVideoSubmit,
  handleLoadMoreVideos,
  hasMoreVideos,
  isSubmitting,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [open, setOpen] = useState(false);

  // Filter videos based on search query
  const filteredVideos = vimeoVideos.filter((video) =>
    video.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Dialog open={isAddVideoDialogOpen} onOpenChange={setIsAddVideoDialogOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Video to Classroom</DialogTitle>
          <DialogDescription>
            Select an existing Vimeo video or upload a new one.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleAddVideoSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="videoId">Select Existing Video</Label>
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between border-gray-300 focus:border-primary-600 focus:ring-primary-600 text-left"
                  >
                    {videoFormData.videoId
                      ? vimeoVideos.find((v) => v.videoId === videoFormData.videoId)?.title
                      : 'Select video'}
                    <span className="ml-2">▼</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput
                      placeholder="Search videos..."
                      value={searchQuery}
                      onValueChange={setSearchQuery}
                      className="h-9"
                    />
                    <CommandList>
                      <CommandEmpty>No videos found.</CommandEmpty>
                      <CommandGroup>
                        {vimeoVideos.length === 0 ? (
                          <CommandItem disabled>Loading videos...</CommandItem>
                        ) : (
                          filteredVideos.map((video) => (
                            <CommandItem
                              key={video.videoId}
                              value={video.videoId}
                              onSelect={() => {
                                setVideoFormData({
                                  ...videoFormData,
                                  videoId: video.videoId,
                                  title: video.title,
                                  file: null,
                                });
                                setOpen(false);
                                setSearchQuery('');
                              }}
                            >
                              {video.title}
                            </CommandItem>
                          ))
                        )}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {hasMoreVideos && (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full mt-2"
                  onClick={handleLoadMoreVideos}
                >
                  Load More Videos
                </Button>
              )}
            </div>
            <div className="space-y-2">
              <Label>Or Upload New Video</Label>
              <Input
                type="file"
                accept="video/*"
                onChange={(e) =>
                  setVideoFormData({
                    ...videoFormData,
                    file: e.target.files[0],
                    videoId: '',
                  })
                }
                className="border-gray-300"
                disabled
              />
              <p className="text-xs text-gray-500">
                Video upload is not yet available. Please select an existing video.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Video Title</Label>
              <Input
                id="title"
                value={videoFormData.title}
                onChange={(e) =>
                  setVideoFormData({ ...videoFormData, title: e.target.value })
                }
                placeholder="e.g., ADC BATCH CLASS 07"
                className="border-gray-300 focus:border-primary-600 focus:ring-primary-600"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
              onClick={() => setIsAddVideoDialogOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-[#1e2737] hover:bg-[#2e3b50] text-white"
              disabled={isSubmitting || (!videoFormData.videoId && !videoFormData.file)}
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
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddVideoDialog;