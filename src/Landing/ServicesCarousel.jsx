import React from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const images = [
  "https://www.uniquementors.com//assets/uploads/photo2-services-23.jpg",
  "https://www.uniquementors.com//assets/uploads/photo2-services-1510810472-24.webp",
  "https://www.uniquementors.com//assets/uploads/photo2-services-25.jpg",
  "https://www.uniquementors.com//assets/uploads/photo2-services-1274163054-26.webp",
  "https://www.uniquementors.com//assets/uploads/photo2-services-941522472-27.webp",
  "https://www.uniquementors.com//assets/uploads/photo2-services-718075445-28.webp",
  "https://www.uniquementors.com//assets/uploads/photo2-services-994892426-30.webp"
];

const ServicesCarousel = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl font-heading font-bold text-center mb-12">
          Our Services Gallery
        </h2>
        <div className="relative">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent>
              {images.map((src, index) => (
                <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                  <div className="p-1">
                    <img
                      src={src}
                      alt={`Service ${index + 1}`}
                      className="rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 aspect-video object-cover w-full"
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
      </div>
    </section>
  );
};

export default ServicesCarousel;