import { useRouter } from "next/router";
import React from "react";

import Accordion from "./Accordion";
import Button from "./Button";

const FreeModeBanner = () => {
  const router = useRouter();
  return (
    <div className="fixed bottom-10 right-2 z-[80] flex min-h-[48px] w-[225px] flex-col justify-center rounded-md p-[10px] sm:bottom-7  md:bottom-5">
      <Accordion
        showOpenAccordion={false}
        title={"Free mode"}
        titleClass="text-white font-medium  text-sm"
        className="!border-none !bg-[#111213] !text-white "
        contentClass="px-2 text-sm"
        indicatorColor="#FFFFFF"
        indicatorSize={15}
      >
        <div className="flex flex-col gap-2">
          <p className="text-sm text-white">
            Select a plan to build your mobile app
          </p>
          <div>
            <Button onClick={() => router.push("/onboarding/pricing")}>
              Buy a plan
            </Button>
          </div>
        </div>
      </Accordion>
    </div>
  );
};

export default FreeModeBanner;
