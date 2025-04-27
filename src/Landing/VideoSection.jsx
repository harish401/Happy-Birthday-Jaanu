import React from 'react';
import { AspectRatio } from '@/components/ui/aspect-ratio';

const VideoSection = () => {
  return (
    <section className="py-20 bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-6">
        <div className="max-w-4xl mx-auto">
          <AspectRatio ratio={16 / 9}>
            <iframe
              src="https://www.youtube.com/embed/sd2qJC1L3sQ"
              title="Uniquementors Introduction"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="rounded-lg shadow-xl w-full h-full"
            />
          </AspectRatio>
        </div>
      </div>
    </section>
  );
};

export default VideoSection;
