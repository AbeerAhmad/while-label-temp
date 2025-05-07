import React, { FC, ReactNode } from "react";
import { AiFillInfoCircle, AiOutlineInfoCircle } from "react-icons/ai";
type Props = {
  message: string | ReactNode;
  className?: string;
  filled?: boolean;
  iconColor?: string;
  title?: string;
  innerClass?: string;
  titleClass?: string;
};

const InfoBanner: FC<Props> = ({
  message,
  iconColor = "#0171EA",
  filled,
  className,
  innerClass = "",
  titleClass = "font-medium",
  title,
}) => {
  const IconComponent = filled ? AiFillInfoCircle : AiOutlineInfoCircle;

  return (
    <div
      className={`flex items-start gap-2 rounded-lg ${
        title ? "flex-col" : ""
      } ${String(className)}`}
    >
      <div
        className={`flex w-full gap-2 ${innerClass} ${
          title ? "max-w-[96%]" : ""
        } `}
      >
        <div className="size-5">
          {<IconComponent size={20} color={iconColor} />}
        </div>
        <div>
          {title && <h1 className={`${titleClass}`}>{title}</h1>}
          <span className="text-sm font-normal">{message}</span>
        </div>
      </div>
    </div>
  );
};

export default InfoBanner;
