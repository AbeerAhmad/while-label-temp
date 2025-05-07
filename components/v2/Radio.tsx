import {
  Radio as NextRadio,
  RadioProps as DefaultProps,
} from "@nextui-org/react";
import React from "react";

type RadioProps = DefaultProps & {
  baseClass?: string; // Radio root wrapper, it wraps all elements.
  wrapperClass?: string; // Radio wrapper, it wraps the control element.
  labelWrapperClass?: string; // Label and description wrapper.
  labelClass?: string; // Label slot for the radio.
  controlClass?: string; // Control element, it is the circle element.
  descriptionClass?: string; // Description slot for the radio.
};

const Radio: React.FC<RadioProps> = ({
  color = "primary",
  isDisabled = false,
  children,
  baseClass = "!items-start",
  wrapperClass = "mt-1",
  labelWrapperClass = "",
  labelClass = "text-lg font-medium",
  controlClass = "",
  descriptionClass = "text-[#6D7175]",
  ...otherProps
}) => {
  return (
    <NextRadio
      color={color}
      isDisabled={isDisabled}
      classNames={{
        base: `${baseClass}`,
        wrapper: `${wrapperClass}`,
        labelWrapper: `${labelWrapperClass}`,
        label: `${labelClass}`,
        control: `${controlClass}`,
        description: `${descriptionClass}`,
      }}
      {...otherProps}
    >
      {children}
    </NextRadio>
  );
};

export default Radio;
