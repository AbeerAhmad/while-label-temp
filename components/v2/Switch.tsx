import {
  Switch as NextSwitch,
  SwitchProps as DefaultProps,
} from "@nextui-org/react";
import React, { FC } from "react";

type SwitchProps = DefaultProps & {
  baseClass?: string; // Base slot for the switch. It is the main wrapper.
  wrapperClass?: string; // The wrapper of the start icon, end icon and thumb.
  thumbClass?: string; // The thumb element of the switch. It is the circle element.
  labelClass?: string; // The thumb element of the switch. It is the circle element.
  startContentClass?: string; // The icon slot at the start of the switch.
  endContentClass?: string; // The icon slot at the end of the switch.
  thumbIconClass?: string; // The icon slot inside the thumb.
};

const Switch: FC<SwitchProps> = ({
  baseClass = "",
  wrapperClass = "group-data-[selected=true]:bg-[#CDE5FF]",
  thumbClass = "group-data-[selected=true]:bg-[#0171EA] bg-[#8F8F8F]",
  labelClass = "",
  startContentClass = "",
  endContentClass = "",
  thumbIconClass = "",
  color = "primary",
  size = "sm",
  children,
  ...otherProps
}) => {
  return (
    <NextSwitch
      aria-label="Perdiem Switch"
      color={color}
      size={size}
      classNames={{
        base: `${baseClass}`,
        wrapper: `${wrapperClass}`,
        thumb: `${thumbClass}`,
        label: `${labelClass}`,
        startContent: `${startContentClass}`,
        endContent: `${endContentClass}`,
        thumbIcon: `${thumbIconClass}`,
      }}
      {...otherProps}
    >
      {children}
    </NextSwitch>
  );
};

export default Switch;
