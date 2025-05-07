import {
  Button as NextButton,
  Popover,
  PopoverContent,
  PopoverProps,
  PopoverTrigger,
} from "@nextui-org/react";
import { Config, Driver, DriveStep } from "driver.js";
import React from "react";
import { AiFillInfoCircle } from "react-icons/ai";

import useTourGuide from "@/hooks/v2/useTourGuide";

import Button from "./Button";

type Props = {
  steps: (obj: Driver) => DriveStep[];
  options?: Config;
  placement?: PopoverProps["placement"];
};

const TourGuide = ({ steps, options, placement }: Props) => {
  const tour = useTourGuide({ steps: steps, options });

  return (
    <Popover
      placement={placement}
      classNames={{
        base: "w-full before:bg-[#E4E5E7]",
      }}
      showArrow
    >
      <PopoverTrigger>
        <NextButton
          size="sm"
          radius="full"
          variant="faded"
          className="animate-custom-pulse border-none bg-transparent"
          isIconOnly
        >
          <AiFillInfoCircle size={18} color="#292D32" />
        </NextButton>
      </PopoverTrigger>
      <PopoverContent className={"gap-3 p-0"}>
        <div className="max-w-64">
          <div className="rounded-t-lg bg-[#E4E5E7] p-3">
            <h1 className="text-sm font-medium">Need Help?</h1>
          </div>
          <div className="flex flex-col gap-2 px-3 pb-3 pt-2">
            <p className="text-sm text-pd-gray-550">
              Learn how to utilize this section of the Merchant dashboard
              effectively.
            </p>
            <div>
              <Button size="sm" onClick={() => tour.drive()}>
                Take a tour
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default TourGuide;
