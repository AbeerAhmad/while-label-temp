import React, { FC } from "react";

import TourGuide from "@/components/v2/TourGuide";
import { INTEGRATION_GUIDE_STEPS } from "@/config/tourGuideSteps";

import SendgridConnect from "./Sendgrid";

const Integrations: FC = () => {
  return (
    <div className="p-4">
      <div className="flex items-center gap-1 pb-4">
        <h3 className="text-xl font-bold">Integrations</h3>
        <TourGuide steps={INTEGRATION_GUIDE_STEPS} />
      </div>

      <div className="tour-guide-integration flex w-full flex-col items-center gap-5 lg:max-w-[80%] lg:flex-row">
        <SendgridConnect />
      </div>
    </div>
  );
};

export default Integrations;
