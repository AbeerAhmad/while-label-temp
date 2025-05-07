import { CircularProgress, Image } from "@nextui-org/react";
import NextImage from "next/image";
import React from "react";

import { useAdvanceLayout } from "../../../../hooks/useAdvanceLayout";

export default function LoaderUi() {
  const { theme } = useAdvanceLayout();

  return (
    <div className="flex flex-col  md:flex-row">
      <div className="relative h-full min-w-max">
        <Image
          as={NextImage}
          src={"/app-customization/Loader.png"}
          width={350}
          height={650}
          alt="iphone-frame"
          className="object-contain"
        />
        <div className="absolute bottom-[2.8rem] left-[2.2rem] z-10 h-[89.5%] w-[17.5rem] rounded-[3.5rem] ">
          <div className="flex size-full flex-col items-center justify-center gap-2">
            <CircularProgress
              size="sm"
              classNames={{ svg: "indicator-color" }}
              aria-label="Loading..."
            />
            <p className="text-xs text-[#1B1F2A]">
              {theme?.components?.loader?.checkout?.order_calculation}
            </p>
          </div>
        </div>
      </div>
      <div className="relative h-full min-w-max">
        <Image
          as={NextImage}
          src={"/app-customization/Loader.png"}
          width={350}
          height={650}
          alt="iphone-frame"
          className="object-contain"
        />
        <div className="absolute bottom-[2.8rem] left-[2.2rem] z-10 h-[89.5%] w-[17.5rem] rounded-[3.5rem] ">
          <div className="flex size-full flex-col items-center justify-center gap-2">
            <CircularProgress
              classNames={{ svg: "indicator-color" }}
              size="sm"
              aria-label="Loading..."
            />
            <p className="text-xs text-[#1B1F2A]">
              {theme?.components?.loader?.checkout?.payment_processing}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
