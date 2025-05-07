import { Spinner } from "@nextui-org/react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import React from "react";

import PerDiemLogo from "../PerDiemLogo";

const LogoLoader: React.FC = () => {
  const scale = useMotionValue(1);

  const pulseAnimation = {
    scale: [1, 1.4, 1],
    transition: {
      duration: 2,
      ease: "easeInOut",
      repeat: Infinity,
      repeatDelay: 1,
    },
  };

  const spinnerOpacity = useTransform(scale, [1, 1.2, 1.4], [1, 0.2, 0]);

  return (
    <div className="flex items-center justify-center">
      <div className="relative">
        <motion.div
          animate={pulseAnimation}
          style={{ scale }}
          className="relative z-10 flex items-center justify-center"
        >
          <div className="flex size-[3.1rem] items-center justify-center rounded-full shadow-md">
            <PerDiemLogo blue className="h-6" />
          </div>
        </motion.div>

        <motion.div
          style={{ opacity: spinnerOpacity }}
          className="absolute left-0 top-0 z-0 flex size-full items-center justify-center"
        >
          <Spinner
            className="z-0"
            classNames={{
              wrapper: "!h-16 !w-16",
            }}
            size="lg"
          />
        </motion.div>
      </div>
    </div>
  );
};

export default LogoLoader;
