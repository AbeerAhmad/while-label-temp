import React, { FC } from "react";
import { LiaApple } from "react-icons/lia";
import { PiGooglePlayLogo } from "react-icons/pi";

import ProgressBar from "./ProgressBar";

const OnboardingWizard: FC<{
  step: number;
  start?: boolean;
}> = ({ step = 1, start = true }) => {
  const timelineStyle = start
    ? "justify-start px-10 sm:w-11/12 sm:pl-28"
    : "justify-center w-full";

  return (
    <div className="w-full rounded-lg bg-white py-1 shadow">
      <div className={`grid grid-cols-4 gap-2 px-10 ${timelineStyle}`}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <div
                className={`size-[34px] rounded-full border-2 ${
                  step >= 1 ? "border-pd-blue-500" : "border-pd-gray-350"
                } p-2`}
              >
                <img src="/onboarding/user-square.svg" alt="profile" />
              </div>
            </div>
          </div>
          <div
            className={`flex-col justify-start gap-1 ${
              step >= 1 ? "text-black" : "text-pd-gray-400"
            } hidden text-nowrap md:block`}
          >
            <h1 className={`text-nowrap ${step >= 1 ? "font-medium" : ""}`}>
              Get started
            </h1>
            <p className="text-[10px]">Get to know you</p>
          </div>
          <ProgressBar completed={step > 1 ? 100 : 50} />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <div
                className={`size-[34px] rounded-full border-2 ${
                  step >= 2 ? "border-pd-blue-500" : "border-pd-gray-350"
                } p-2`}
              >
                <img src="/onboarding/link-2.svg" alt="link" />
              </div>
            </div>
          </div>
          <div
            className={`flex-col justify-start gap-1 text-nowrap ${
              step >= 2 ? "text-black" : "text-pd-gray-400"
            } hidden md:block`}
          >
            <h1 className={`text-nowrap ${step >= 2 ? "font-medium" : ""}`}>
              Connect & Sync
            </h1>
            <p className="text-[10px]">Seamlessly connect your POS</p>
          </div>
          <ProgressBar completed={step > 2 ? 100 : step === 2 ? 50 : 0} />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`size-[34px] rounded-full border-2 ${
                step >= 3 ? "border-pd-blue-500" : "border-pd-gray-350"
              } p-2`}
            >
              <img src="/onboarding/card-tick.svg" alt="link" />
            </div>
          </div>
          <div
            className={`flex-col justify-start gap-1  ${
              step >= 3 ? "text-black" : "text-pd-gray-400"
            } hidden md:block`}
          >
            <h1 className={`text-nowrap ${step >= 3 ? "font-medium" : ""}`}>
              Pick Your Plan
            </h1>
            <p className="text-[10px]">
              Effortlessly pick your plan and locations
            </p>
          </div>
          <ProgressBar completed={step > 3 ? 100 : step === 3 ? 50 : 0} />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`flex size-[34px] rounded-full border-2 ${
                step > 3 ? "border-none bg-pd-blue-500" : "border-pd-gray-350"
              } p-2`}
            >
              <LiaApple
                color={step > 3 ? "text-pd-blue-500" : "text-pd-gray-350"}
                size={14}
              />
              <PiGooglePlayLogo
                color={step > 3 ? "text-pd-blue-500" : "text-pd-gray-350"}
                size={14}
              />
            </div>
          </div>
          <div
            className={`flex-col justify-start gap-1  ${
              step > 3 ? "text-black" : "text-pd-gray-400"
            } hidden md:block`}
          >
            <h1 className={`text-nowrap ${step > 3 ? "font-medium" : ""}`}>
              Launch Your App
            </h1>
            <p className="text-[10px]">Launch instantly, grow immediately</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingWizard;
