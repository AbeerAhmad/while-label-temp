import { Divider } from "@nextui-org/react";
import React from "react";
import { FaCheck } from "react-icons/fa6";

import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";

import ClockIcon from "../../svgs/ClockIcon";
import DiscountIcon from "../../svgs/DiscountIcon";
import LocationIcon from "../../svgs/LocationIcon";
import ReceiptIcon from "../../svgs/ReceiptIcon";
import TimePauseIcon from "../../svgs/TimePauseIcon";

export default function SubscriptionTextUi() {
  const { theme, appInfo } = useAdvanceLayout();
  const back_image = theme?.components?.make_subscription_text?.image_url;
  const features = [
    {
      icon: <DiscountIcon />,
      title: "100% off eligible items",
      action: "View items",
    },
    {
      icon: <ReceiptIcon />,
      title: "Limited to {N} items per day and {N} items per week",
      action: "",
    },
    {
      icon: <ClockIcon />,
      title: "Cancel anytime",
      action: "",
    },
    {
      icon: <TimePauseIcon />,
      title: "Pause indefinitely",
      action: "",
    },
    {
      icon: <LocationIcon />,
      title: "All locations",
      action: "View locations",
    },
  ];
  return (
    <div>
      <div
        style={{
          backgroundColor: !back_image ? appInfo?.primary_color : "transparent",
          backgroundImage: `url(${back_image})`,
          aspectRatio: "1",
        }}
        className={`min-h-[23px]`}
      >
        <div className="mx-auto flex h-[370px] w-4/5 flex-1 flex-col items-center justify-end gap-3 pb-[15%]">
          <p className="text-center text-[32px] font-semibold text-white">
            {theme?.components?.make_subscription_text?.heading}
          </p>
          <p className="text-center text-[16px] font-normal text-white">
            {theme?.components?.make_subscription_text?.body}
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-3 p-5">
        <p className="text-center text-medium font-semibold">Choose a plan</p>
        <div
          style={{
            borderColor: appInfo?.primary_color,
            borderWidth: "1px",
            borderRadius: "10px",
          }}
          className="p-3"
        >
          <div className="flex items-center justify-between">
            <p className="text-[14px] font-semibold text-[#1B1F2A]">
              Unlimited Subscription
            </p>
            <div
              className="flex size-5 items-center justify-center rounded-full"
              style={{ backgroundColor: appInfo?.primary_color }}
            >
              <FaCheck size={12} color="white" />
            </div>
          </div>
          <p className="text-sm font-normal text-[#1B1F2A]">$24.00/week</p>
          <p className="text-sm font-normal text-[#858F9C]">
            Introducing our Unlimited Coffee Bag Subscription! For just $24 per
            wee...Show More
          </p>
          <Divider className="my-2" />
          <div className="flex flex-col gap-2">
            {features?.map((item, index) => {
              return (
                <div className="flex items-center justify-between" key={index}>
                  <div className="flex gap-3">
                    {item.icon}
                    <p className="text-sm font-normal text-[#1B1F2A]">
                      {item?.title}
                    </p>
                  </div>
                  <p
                    className="text-sm font-semibold"
                    style={{ color: appInfo?.primary_color }}
                  >
                    {item?.action}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="-mt-5 px-6 pt-5">
        <div
          style={{ backgroundColor: appInfo?.primary_color }}
          className="flex items-center justify-between gap-3 rounded-2xl p-4"
        >
          <p className="text-sm font-normal text-white">Subscribe & Save</p>
          <p className="text-[19px] font-semibold text-white">$24.00/wk</p>
        </div>
      </div>
    </div>
  );
}
