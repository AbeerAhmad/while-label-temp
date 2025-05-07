import React, { FC } from "react";
import { ButtonGroupProps } from "react-multi-carousel";

import Button from "../Button";

type ButtonProps = ButtonGroupProps & {
  nextButtonLabel?: string;
  prevButtonLabel?: string;
  showPrevButton?: boolean;
};

const CarouselButtonGroup: FC<ButtonProps> = ({
  next,
  previous,
  carouselState,
  nextButtonLabel,
  prevButtonLabel,
  showPrevButton,
}) => {
  return (
    <div
      className="carousel-button-group flex size-full flex-col items-center justify-center gap-4 md:flex-row-reverse
    md:pt-6"
    >
      {carouselState?.currentSlide !==
        Number(carouselState?.totalItems) - 1 && (
        <Button
          size="lg"
          className="w-[95%] md:w-fit"
          onClick={() => {
            if (next) {
              next();
            }
          }}
        >
          {nextButtonLabel}
        </Button>
      )}
      {showPrevButton && carouselState?.currentSlide !== 0 && (
        <Button
          isDisabled={carouselState?.currentSlide === 0}
          size="lg"
          className="w-[95%] md:w-fit"
          onClick={() => {
            if (previous) {
              previous();
            }
          }}
        >
          {prevButtonLabel}
        </Button>
      )}
    </div>
  );
};

export default CarouselButtonGroup;
