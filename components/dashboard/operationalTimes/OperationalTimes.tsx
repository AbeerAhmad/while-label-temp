import type { FC } from "react";
import React from "react";

import { PageLayout } from "@/types";

import BusyMode from "./busyMode/BusyMode";
import CategoryPrepTime from "./CategoryPrepTime";
import PrepTime from "./PrepTime";
import RestrictedDates from "./RestrictedDates";

const OperationalTimes: FC & PageLayout = () => {
  return (
    <div className="p-4">
      <div className="flex items-center gap-4">
        <h3 className="py-2 text-xl font-medium">Operational time</h3>
      </div>
      <div className="w-full pb-10">
        <div className="flex flex-col gap-6 pt-4 md:gap-4">
          <BusyMode />
          <CategoryPrepTime />
          <PrepTime />
          <RestrictedDates />
        </div>
      </div>
    </div>
  );
};

export default OperationalTimes;
