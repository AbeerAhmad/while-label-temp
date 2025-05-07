import { Link } from "@nextui-org/react";
import React from "react";

import { replaceAll } from "@/utils";

interface Props {
  isAccordionOpen: boolean;
  handleReset: () => void;
  title: string;
  description?: string;
}
export default function AccordionTitle({
  isAccordionOpen,
  handleReset,
  title,
  description = "",
}: Props) {
  return (
    <div>
      <div className="flex w-full flex-row items-center justify-between gap-2">
        <h4 className="text-base font-medium" data-cy={replaceAll(title)}>
          {title}
        </h4>
        {isAccordionOpen && (
          <Link
            className="text-sm text-[#2C6ECB]"
            onClick={handleReset}
            data-cy={`reset_${replaceAll(title)}`}
          >
            Reset
          </Link>
        )}
      </div>
      {isAccordionOpen && description && (
        <h1 className="pt-2 text-sm font-normal text-[#202223]">
          {description}
        </h1>
      )}
    </div>
  );
}
