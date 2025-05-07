import { CircularProgress } from "@nextui-org/react";
import React from "react";
import { IoIosArrowRoundForward } from "react-icons/io";

import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";

export default function OnBoardingUi() {
  const { slidesData, activeSlideIndex } = useAdvanceLayout();
  const activeSlide = slidesData[activeSlideIndex];
  return (
    <div
      className="size-full"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${activeSlide?.image_url})`,
        backgroundSize: "cover",
      }}
    >
      <div className="flex size-full items-end justify-center pb-[70px]">
        <div className="flex flex-col gap-6">
          <div className="flex w-full justify-center">
            <span className="text-center text-3xl font-semibold text-white">
              {activeSlide?.heading}
            </span>
          </div>
          <div className="flex w-full justify-center px-4 text-center">
            <span className="text-lg text-white">{activeSlide?.body}</span>
          </div>
          <div className="flex w-full justify-center">
            <CircularProgress
              classNames={{
                svg: "w-[110px] h-[110px] drop-shadow-md",
                indicator: "stroke-white",
                track: "stroke-white/10",
              }}
              value={(activeSlideIndex + 1) * 33}
              valueLabel={
                <div className="flex size-[80px] items-center justify-center rounded-full bg-[#0171EA] ">
                  <IoIosArrowRoundForward color="white" size={50} />
                </div>
              }
              strokeWidth={0.1}
              showValueLabel={true}
            />
          </div>
          {activeSlideIndex < 2 && (
            <div className="flex w-full justify-center text-center">
              <span className="text-lg  font-light text-white">Skip</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
