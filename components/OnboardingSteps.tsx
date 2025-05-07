import { Divider } from "@nextui-org/react";
import React, { FC } from "react";

const OnboardingSteps: FC<{
  step: number;
  start?: boolean;
}> = ({ step = 1, start = true }) => {
  const stepOne = step >= 1;
  const stepTwo = step > 1;
  const stepThree = step > 2;

  const timelineStyle = start
    ? "justify-start px-10 sm:w-11/12 sm:pl-28"
    : "justify-center w-full";

  return (
    <div className="flex flex-col justify-between sm:py-6 md:py-12">
      <div
        className={`absolute top-8 flex gap-2 px-10 ${timelineStyle} md:static md:flex-col md:gap-1 md:px-0 lg:w-full`}
      >
        <div className="flex gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 md:flex-col">
              <div
                className={`size-12 rounded-full border-2 ${
                  stepOne ? "border-pd-blue-500" : "border-pd-gray-350"
                } p-2`}
              >
                <h1
                  className={`mt-1 text-center font-medium ${
                    stepOne ? "text-pd-blue-500" : "text-pd-gray-350"
                  }`}
                >
                  1
                </h1>
              </div>
              <Divider
                className={`w-12 md:h-7 md:w-0.5 ${
                  stepTwo ? "bg-pd-blue-500" : "bg-pd-gray-350"
                }`}
              />
            </div>
          </div>
          <div
            className={`hidden flex-col justify-start gap-1 md:flex  ${
              stepOne ? "text-black" : "text-pd-gray-400"
            }`}
          >
            <h1 className="text-xl font-medium">Create your account</h1>
            <p>Create your Per Diem account</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 md:flex-col">
              <div
                className={`size-12 rounded-full border-2 ${
                  stepTwo ? "border-pd-blue-500" : "border-pd-gray-350"
                } p-2`}
              >
                <h1
                  className={`mt-1 text-center font-medium ${
                    stepTwo ? "text-pd-blue-500" : "text-pd-gray-350"
                  }`}
                >
                  2
                </h1>
              </div>
              <Divider
                className={`w-12 md:h-10 md:w-0.5 ${
                  stepThree ? "bg-pd-blue-500" : "bg-pd-gray-350"
                }`}
              />
            </div>
          </div>
          <div
            className={`hidden flex-col justify-start gap-1 md:flex  ${
              stepTwo ? "text-black" : "text-pd-gray-400"
            }`}
          >
            <h1 className="text-xl font-medium ">Choose a plan</h1>
            <p>get 7 days free trial upon signup</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex gap-4">
            <div
              className={`size-12 rounded-full border-2 ${
                stepThree ? "border-pd-blue-500" : "border-pd-gray-350"
              } p-2`}
            >
              <h1
                className={`mt-1 text-center font-medium ${
                  stepThree ? "text-pd-blue-500" : "text-pd-gray-350"
                }`}
              >
                3
              </h1>
            </div>
          </div>
          <div
            className={`hidden flex-col justify-start gap-1 md:flex  ${
              stepThree ? "text-black" : "text-pd-gray-400"
            }`}
          >
            <h1 className="text-xl font-medium">Connect to POS</h1>
            <p>
              Connect your newly created Per Diem account to your Square POS
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingSteps;
