import { Image } from "@nextui-org/react";
import NextImage from "next/image";
import React from "react";

import Button from "@/components/v2/Button";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";

export default function FulfillmentUi() {
  const { theme, i18n } = useAdvanceLayout();
  const { data: store } = useGetActiveStore();

  return (
    <div className="flex flex-col  md:flex-row">
      <div className="relative h-full min-w-max">
        <Image
          as={NextImage}
          src={"/app-customization/Fulfillment-Instruction-1.png"}
          width={350}
          height={650}
          alt="iphone-frame"
          className="object-contain"
        />
        <div className="absolute left-[7.5rem] top-[22rem] z-10 h-[39.5%] w-[12.5rem] rounded-[3.5rem] ">
          <div className="flex size-full flex-col items-start justify-center gap-1">
            <h1 className="text-xs font-medium">
              {theme.components.fulfillment_instructions.pickup.heading}
            </h1>
            <p className="h-12 max-w-[10.2rem] text-xs text-[#8F8F8F]">
              {theme.components.fulfillment_instructions.pickup.body}
            </p>
            <div className="absolute bottom-[1.2rem] right-[1.8rem] w-[230px]">
              <Button
                style={{
                  backgroundColor: String(store?.primary_color),
                }}
                className="w-full rounded-[1.17rem]"
              >
                {i18n("Done")}
              </Button>
            </div>
          </div>
        </div>
      </div>
      <div className="relative h-full min-w-max">
        <Image
          as={NextImage}
          src={"/app-customization/Fulfillment-Instruction-2.png"}
          width={350}
          height={650}
          alt="iphone-frame"
          className="object-contain"
        />
        <div className="absolute left-[7.5rem] top-[22rem] z-10 h-[39.5%] w-[12.5rem] rounded-[3.5rem] ">
          <div className="mt-4 flex size-full flex-col items-start gap-0.5">
            <h1 className="text-xs font-medium">
              {theme.components.fulfillment_instructions?.delivery?.heading}
            </h1>
            <p className="h-14 max-w-[10.2rem] text-xs text-[#8F8F8F]">
              {theme.components.fulfillment_instructions?.delivery?.body}
            </p>
            <div className="absolute bottom-[1.2rem] right-[1.8rem] w-[230px]">
              <Button
                style={{
                  backgroundColor: String(store?.primary_color),
                }}
                className="w-full rounded-[1.17rem]"
              >
                {i18n("Done")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
