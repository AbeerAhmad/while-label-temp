import {
  Card as NextCard,
  CardHeader,
  CardProps as DefaultCardProps,
  cn,
} from "@nextui-org/react";
import React, { FC, ReactNode, useState } from "react";
import { AiFillInfoCircle, AiOutlineInfoCircle } from "react-icons/ai";
import { BiX } from "react-icons/bi";
import { BsExclamationDiamond, BsExclamationDiamondFill } from "react-icons/bs";

type InfoBannerProps = DefaultCardProps & {
  baseClass?: string; // The main wrapper that wraps whole card content
  innerClass?: string; // The inner wrapper that wraps card header and body
  titleClass?: string; // The title wrapper that wraps title of card
  messageClass?: string; // The message wrapper that contain card message
  iconVariant?: "info" | "diamondInfo" | "none";
  bannerVariant?: "info" | "warning" | "error";
  message?: ReactNode;
  headerClass?: string;
  size?: number;
  filled?: boolean;
  iconColor?: string;
  Icon?: ReactNode;
  isDismissable?: boolean;
};

const InfoBanner: FC<InfoBannerProps> = ({
  baseClass = "",
  headerClass = "",
  innerClass = "",
  titleClass = "",
  messageClass = "",
  iconVariant = "info",
  iconColor = "#0171EA",
  bannerVariant = "info",
  message = "",
  filled = false,
  size = 20,
  isDismissable = false,
  Icon,
  ...otherProps
}) => {
  const [visible, setVisibility] = useState(true);

  if (!visible) {
    return null;
  }

  const getBannerClass = () => {
    switch (bannerVariant) {
      case "warning":
        return "bg-[#FFF4F4] border border-[#E0B3B2]";
      case "error":
        return "bg-[#FFF4F4] border border-[#E0B3B2]";
      default:
        return "bg-pd-blue-150";
    }
  };

  const IconComponent = () => {
    switch (iconVariant) {
      case "diamondInfo":
        return (
          <div className={"w-5"}>
            {filled ? (
              <BsExclamationDiamondFill size={size} color={iconColor} />
            ) : (
              <BsExclamationDiamond size={size} color={iconColor} />
            )}
          </div>
        );
      case "info":
        return (
          <div className={"w-5"}>
            {filled ? (
              <AiFillInfoCircle size={size} color={iconColor} />
            ) : (
              <AiOutlineInfoCircle size={size} color={iconColor} />
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <NextCard
      className={cn("shadow-none rounded-lg", getBannerClass(), baseClass)}
      {...otherProps}
    >
      <CardHeader
        className={cn(
          "flex items-start justify-between gap-3 px-4",
          headerClass,
        )}
      >
        <div className="flex items-start gap-3">
          <div
            className={cn({
              "pt-[0.01rem]": otherProps.title && message,
            })}
          >
            {Icon ? Icon : <IconComponent />}
          </div>

          <div className={cn("flex flex-col gap-1", innerClass)}>
            {otherProps.title && (
              <p className={cn("break-all text-base font-bold", titleClass)}>
                {otherProps.title}
              </p>
            )}
            {message && (
              <p className={cn("break-words text-sm", messageClass)}>
                {message}
              </p>
            )}
          </div>
        </div>
        {isDismissable && (
          <div className="flex items-end justify-end">
            <BiX
              size={25}
              onClick={() => setVisibility(false)}
              className="cursor-pointer"
            />
          </div>
        )}
      </CardHeader>
    </NextCard>
  );
};

export default InfoBanner;
