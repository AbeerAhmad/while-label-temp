"use client";

import { Button } from "@nextui-org/react";
import Image from "next/image";
import { FC } from "react";

interface AiButtonProps {
  title?: string;
  className?: string;
  onClick: () => void;
}

const AiButton: FC<AiButtonProps> = ({
  title,
  className,
  onClick,
  ...props
}) => {
  return (
    <Button
      color="primary"
      onClick={onClick}
      style={{
        background:
          "linear-gradient(97.09deg, #FFFA8C -8.52%, #923ED5 55.26%, #0171EA 120.37%)",
        color: "white",
        borderRadius: "8px",
        border: "none",
        cursor: "pointer",
      }}
      className={`flex items-center justify-center ${className}`}
    >
      <div className="flex items-center gap-1">
        <Image src={"/svg/wand.svg"} alt="icon" width={20} height={20} />
        {title}
      </div>
    </Button>
  );
};

export default AiButton;
