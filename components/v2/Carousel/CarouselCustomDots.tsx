import React, { FC } from "react";
import { DotProps } from "react-multi-carousel";

const CarouselCustomDots: FC<DotProps> = ({ active }) => {
  return (
    <li className={`${active ? "active" : "inactive"}  `}>
      <button
        className={`mx-0.5 ${
          active
            ? "h-2 w-6 rounded-md bg-pd-blue-500"
            : "size-2 rounded-full bg-[#E4E5E7]"
        }`}
      />
    </li>
  );
};

export default CarouselCustomDots;
