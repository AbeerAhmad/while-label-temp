import "driver.js/dist/driver.css";

import { Config, Driver, driver, DriveStep } from "driver.js";

type Props = {
  steps: (obj: Driver) => DriveStep[];
  options?: Config;
};

const useTourGuide = ({
  steps,
  options = {
    doneBtnText: "Finish",
    prevBtnText: "Back",
    showProgress: true,
    popoverClass: "",
  },
}: Props) => {
  const driverObj = driver({
    ...options,
  });
  driverObj.setSteps(steps(driverObj));
  return driverObj;
};

export default useTourGuide;
