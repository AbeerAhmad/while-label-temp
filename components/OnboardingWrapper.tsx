import React, { FC, PropsWithChildren } from "react";

const OnboardingWrapper: FC<PropsWithChildren> = ({ children }) => {
  return (
    <div className="pt-32 md:mx-auto md:max-w-3xl">
      <div>{children}</div>
    </div>
  );
};

export default OnboardingWrapper;
