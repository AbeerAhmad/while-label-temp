import {
  Button as NextButton,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@nextui-org/react";
import React from "react";
import { AiFillInfoCircle } from "react-icons/ai";

type Props = {
  all_locations?: boolean;
  locations_count?: number;
};

const OutOfStockInfo = ({ locations_count, all_locations }: Props) => {
  return (
    <Popover
      placement="right"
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
            <h1 className="text-sm font-medium">Out-of-stock - Today only</h1>
          </div>
          <div className="flex flex-col gap-2 px-3 pb-3 pt-2">
            <p className="text-sm text-pd-gray-550">
              This item is temporarily unavailable today at{" "}
              {all_locations
                ? "all locations"
                : `${Number(locations_count)} location(s)`}
              , exclusively on the mobile app. It will automatically become
              available again after today.
            </p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default OutOfStockInfo;
