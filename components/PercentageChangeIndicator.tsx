import React, { FC } from "react";
import { GoArrowDownLeft, GoArrowUpRight } from "react-icons/go";

const PercentageChangeIndicator: FC<{
  percentageChange: string | number;
  interval?: string;
}> = ({ percentageChange, interval = "" }) => {
  return (
    <div className="w-fit">
      <div className={`flex gap-3`}>
        {+percentageChange >= 0 ? (
          <GoArrowUpRight color="#008060" size={20} className="min-w-[20px]" />
        ) : (
          <GoArrowDownLeft color="#D82C0D" size={20} className="min-w-[20px]" />
        )}
        <span className="text-[#6D7175]">
          {+percentageChange > 0 ? "+" : ""}
          {percentageChange}% {interval}
        </span>
      </div>
    </div>
  );
};

export default PercentageChangeIndicator;
