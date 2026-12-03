import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";

export default function Carousel({ images = [] }) {
  //check available images
  if (images.length === 0) {
    return (
      <div className="flex aspect-square w-full items-center justify-center bg-gray-100 text-sm text-gray-500">
        No image available
      </div>
    );
  }

  //check multiple images
  const hasMultipleImages = images.length > 1;

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl">
      <Swiper
        modules={[Pagination, Autoplay]}
        pagination={
          hasMultipleImages ? { clickable: true } : false
        }
        loop={hasMultipleImages}
        autoplay={
          hasMultipleImages
            ? { delay: 3000, disableOnInteraction: false }
            : false
        }
        className="w-full min-w-0"
      >
        {images.map((img, index) => (
          <SwiperSlide key={img.publicId || index}>
            <img
              src={img.url}
              alt={img.alt || "Cake image"}
              className="w-full object-cover"
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
