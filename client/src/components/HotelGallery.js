import React from 'react';
import { Carousel } from 'react-responsive-carousel';
import "react-responsive-carousel/lib/styles/carousel.min.css";
import '../styles/carousel.css';

const HotelGallery = ({ images, hotelName }) => {
  if (!images || images.length === 0) {
    return (
      <div className="h-96 bg-gray-100 flex items-center justify-center">
        <span className="text-gray-500">No images available</span>
      </div>
    );
  }

  return (
    <div className="carousel-container">
      <div className="carousel-main">
        <Carousel
          showArrows={true}
          showStatus={false}
          showThumbs={true}
          infiniteLoop={true}
          useKeyboardArrows={true}
          autoPlay={true}
          interval={5000}
          stopOnHover={true}
          swipeable={true}
          dynamicHeight={false}
          emulateTouch={true}
          thumbWidth={90}
          showIndicators={true}
          transitionTime={300}
          swipeScrollTolerance={5}
          className="rounded-lg overflow-hidden"
          renderArrowPrev={(onClickHandler, hasPrev, label) => (
            <button
              type="button"
              onClick={onClickHandler}
              title={label}
              className="absolute left-0 z-10 top-1/2 -translate-y-1/2 bg-black bg-opacity-30 hover:bg-opacity-60 text-white p-4 transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          renderArrowNext={(onClickHandler, hasNext, label) => (
            <button
              type="button"
              onClick={onClickHandler}
              title={label}
              className="absolute right-0 z-10 top-1/2 -translate-y-1/2 bg-black bg-opacity-30 hover:bg-opacity-60 text-white p-4 transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
          renderThumbs={(children) => 
            children.map((item, index) => (
              <img
                key={index}
                src={images[index]}
                alt={`${hotelName} thumbnail ${index + 1}`}
                className="object-cover h-full w-full"
              />
            ))
          }
        >
          {images.map((image, index) => (
            <div key={index} className="h-96">
              <img 
                src={image} 
                alt={`${hotelName} ${index + 1}`} 
                className="object-cover h-full w-full"
              />
            </div>
          ))}
        </Carousel>
      </div>
    </div>
  );
};

export default HotelGallery;
