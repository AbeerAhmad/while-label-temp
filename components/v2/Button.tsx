import { Button as NextButton, ButtonProps, cn } from "@nextui-org/react";
import React from "react";

const Button: React.FC<ButtonProps> = ({
  radius = "sm",
  color = "primary",
  isDisabled = false,
  className = "max-sm:h-unit-xl max-sm:min-w-unit-16 max-sm:text-sm max-sm:font-normal",
  ...otherProps
}) => {
  const isDanger = color === "danger";
  return (
    <NextButton
      className={cn(`${className}`, {
        "bg-[#D82C0D]": isDanger,
      })}
      isDisabled={isDisabled}
      color={isDisabled ? "default" : color}
      radius={radius}
      {...otherProps}
    />
  );
};

export default Button;
