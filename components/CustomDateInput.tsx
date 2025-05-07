import React, { forwardRef } from "react";
import { LuCalendarDays } from "react-icons/lu";

const CustomDateInput = forwardRef<
  HTMLDivElement,
  { value?: any; onClick?: any }
>(({ value, onClick }, ref) => (
  <div
    ref={ref}
    role="presentation"
    onClick={onClick}
    className="flex h-10 w-full items-center justify-between rounded-lg border-medium border-default-200 px-4 py-2 text-sm focus-visible:border-primary-200 active:border-primary-200"
  >
    <div>
      <span>{value}</span>
    </div>
    <div>
      <LuCalendarDays className="" color="#5C5F62" />
    </div>
  </div>
));

CustomDateInput.displayName = "CustomDateInput";

export default CustomDateInput;
