import React, { FC, PropsWithChildren } from "react";

import PerDiemLogo from "../PerDiemLogo";

const AuthLayout: FC<PropsWithChildren> = ({ children }) => {
  return (
    <div className="grid h-screen grid-cols-1 bg-[#0171EA] bg-[url('/AuthSplash.png')] bg-contain bg-[5rem_4rem] bg-no-repeat lg:grid-cols-2">
      <div className="hidden flex-col lg:flex ">
        <div className="flex flex-[0.7] items-start" />
        <div className="z-10 flex-[0.3] bg-[#202223] text-white">
          <div className="flex size-full flex-col items-start justify-center gap-2 px-20">
            <h1 className="text-2xl font-bold xl:text-3xl">
              Supercharge Your Business with a Game-Changing Mobile App!
            </h1>
            <p className="text-sm font-normal text-[#FFFFFF] xl:text-base">
              Empower Your Business&apos;s Flavorful Future: Craft Your App with
              Ease!
            </p>
          </div>
        </div>
      </div>
      <div className="z-10 flex flex-col items-center justify-end bg-[#202223] lg:justify-around lg:bg-[#F2F7FE]">
        <div className="flex size-full bg-[#F2F7FE] [clip-path:circle(90%_at_50%_120%)]  md:[clip-path:circle(80%_at_50%_120%)] lg:hidden "></div>
        <div className="absolute left-1/2 top-1/2 flex size-full -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-evenly gap-4 lg:relative lg:h-full lg:justify-center">
          <div className="flex w-full items-start justify-around lg:hidden ">
            <PerDiemLogo white className="h-16 px-0 sm:px-8" />
          </div>
          <div className="w-[90%] lg:w-4/5">{children}</div>
          <span />
          <p className="text-sm text-[#8C9196] sm:text-base lg:absolute lg:bottom-0 lg:mb-10">
            2023 Per Diem. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
