import "react-multi-carousel/lib/styles.css";

import React, { FC, ReactNode } from "react";
import CustomCarousel, { CarouselProps } from "react-multi-carousel";

import CarouselButtonGroup from "./CarouselButtonGroup";
import CarouselCustomDots from "./CarouselCustomDots";

interface ResponsiveType {
  [key: string]: {
    breakpoint: {
      max: number;
      min: number;
    };
    items: number;
    partialVisibilityGutter?: number;
    paritialVisibilityGutter?: number;
    slidesToSlide?: number;
  };
}

type Props = Omit<CarouselProps, "responsive"> & {
  showButton?: boolean;
  baseClass?: string;
  children: ReactNode;
  responsive?: ResponsiveType;
  nextButtonLabel?: string;
  prevButtonLabel?: string;
  showPrevButton?: boolean;
};

const defaultResponsive = {
  desktop: {
    breakpoint: { max: 4000, min: 768 },
    items: 4,
  },
  mobile: {
    breakpoint: { max: 768, min: 0 },
    items: 1,
  },
};

const Carousel: FC<Props> = ({
  showButton,
  children,
  showDots,
  baseClass = "relative h-full flex w-full flex-col items-center justify-center",
  responsive = defaultResponsive,
  nextButtonLabel = "Next",
  prevButtonLabel = "Previous",
  showPrevButton = true,
  itemClass = "w-full flex item-center justify-center",
  ...rest
}) => {
  return (
    <div className={baseClass}>
      <CustomCarousel
        itemClass={itemClass}
        className=" w-full"
        sliderClass="z-[10]"
        responsive={responsive}
        customButtonGroup={
          showButton ? (
            <CarouselButtonGroup
              nextButtonLabel={nextButtonLabel}
              prevButtonLabel={prevButtonLabel}
              showPrevButton={showPrevButton}
            />
          ) : null
        }
        showDots={showDots}
        dotListClass="top-0  "
        customDot={<CarouselCustomDots />}
        {...rest}
      >
        {children}
      </CustomCarousel>
    </div>
  );
};

export default Carousel;
