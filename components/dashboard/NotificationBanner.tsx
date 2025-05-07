import { Button } from "@nextui-org/react";
import React, { FC, useState } from "react";
import { AiFillInfoCircle } from "react-icons/ai";
import { BsExclamationDiamondFill } from "react-icons/bs";
import { IoCheckmarkCircleSharp, IoCloseSharp } from "react-icons/io5";

import { NotificationBannerVariantType } from "@/types/Store";

type Props = {
  title: string;
  body: string;
  titleClass?: string;
  bodyClass?: string;
  buttonConfig?: {
    buttonText: string;
    action: () => void;
    isLink?: boolean;
  };
  variant?: NotificationBannerVariantType;
};

const NotificationBanner: FC<Props> = ({
  title,
  body,
  buttonConfig,
  titleClass = "text-xl font-medium",
  bodyClass = "text-sm",
  variant = "default",
}) => {
  const [visible, setVisibility] = useState(true);

  if (!visible) {
    return null;
  }

  const getColorScheme = () => {
    switch (variant) {
      case "success":
        return {
          borderColor: "#95C9B4",
          iconColor: "#007F5F",
          backgroundColor: "#F1F8F5",
          Icon: IoCheckmarkCircleSharp,
        };
      case "info":
        return {
          borderColor: "#98C6CD",
          iconColor: "#00A0AC",
          backgroundColor: "#EBF9FC",
          Icon: AiFillInfoCircle,
        };
      case "warning":
        return {
          borderColor: "#E1B878",
          iconColor: "#B98900",
          backgroundColor: "#FFF5EA",
          Icon: AiFillInfoCircle,
        };
      case "critical":
        return {
          borderColor: "#E0B3B2",
          iconColor: "#D72C0D",
          backgroundColor: "#FFF4F4",
          Icon: BsExclamationDiamondFill,
        };
      default:
        return {
          borderColor: "#BABFC3",
          iconColor: "#5C5F62",
          backgroundColor: "#F6F6F7",
          Icon: AiFillInfoCircle,
        };
    }
  };

  const { borderColor, iconColor, backgroundColor, Icon } = getColorScheme();

  return (
    <div className=" w-full px-3 py-2 text-[#202223] transition-all duration-75 ease-in-out">
      <div
        className={`relative rounded-lg border transition-all duration-75 ease-in-out hover:shadow-sm`}
        style={{ borderColor, backgroundColor }}
      >
        <div className="flex items-start gap-4 px-5 py-4">
          <div className="pt-0.5">
            <Icon size={22} color={iconColor} />
          </div>
          <div className="flex w-full flex-wrap items-end justify-between">
            <div className="flex flex-col gap-1 break-all">
              <h1 className={titleClass}>{title}</h1>
              <p className={bodyClass}>{body}</p>
            </div>
            <div className="pt-1">
              {buttonConfig && buttonConfig?.buttonText && (
                <Button
                  variant="bordered"
                  className="rounded-md border-1"
                  style={{ borderColor }}
                  onClick={buttonConfig?.action}
                >
                  {buttonConfig?.buttonText}
                </Button>
              )}
            </div>
          </div>
        </div>
        <div className={`absolute right-2 top-2`}>
          <IoCloseSharp
            size={16}
            color={"#5C5F62"}
            onClick={() => setVisibility(false)}
            className="cursor-pointer rounded-lg"
          />
        </div>
      </div>
    </div>
  );
};

export default NotificationBanner;
