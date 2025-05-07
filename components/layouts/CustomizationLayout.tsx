import { useRouter } from "next/router";
import React, { FC, PropsWithChildren } from "react";
import { IoIosArrowRoundBack } from "react-icons/io";

const CustomizationLayout: FC<PropsWithChildren & { heading?: string }> = ({
  children,
  heading,
}) => {
  const router = useRouter();

  return (
    <div className="size-full bg-white md:mt-8">
      <div className="flex w-full items-center  gap-2 px-8 py-2 md:p-4">
        <div
          role="presentation"
          onClick={() => router.back()}
          className="flex size-[38px] items-center justify-center rounded-full border hover:cursor-pointer"
        >
          <IoIosArrowRoundBack size={24} />
        </div>
        <span className="font h-full text-2xl font-semibold ">{heading}</span>
      </div>
      <div className="w-full bg-white px-8 py-4">{children}</div>
    </div>
  );
};

export default CustomizationLayout;
