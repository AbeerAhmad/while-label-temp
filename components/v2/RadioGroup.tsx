import {
  RadioGroup as NextRadioGroup,
  RadioGroupProps as DefaultProps,
} from "@nextui-org/react";
import React from "react";

type RadioGroupProps = DefaultProps & {
  baseClass?: string; // Radio group root wrapper, it wraps the label and the wrapper.
  wrapperClass?: string; // Radio group wrapper, it wraps all Radios.
  labelClass?: string; // Radio group label, it is placed before the wrapper.
  descriptionClass?: string; // Description slot for the radio group.
  errorMessageClass?: string; // Error message slot for the radio group.
};

const RadioGroup: React.FC<RadioGroupProps> = ({
  color = "primary",
  isDisabled = false,
  children,
  baseClass = "",
  wrapperClass = "",
  labelClass = "",
  descriptionClass = "",
  errorMessageClass = "",
  ...otherProps
}) => {
  return (
    <NextRadioGroup
      classNames={{
        base: `${baseClass}`,
        wrapper: `${wrapperClass}`,
        label: `${labelClass}`,
        description: `${descriptionClass}`,
        errorMessage: `${errorMessageClass}`,
      }}
      color={color}
      isDisabled={isDisabled}
      {...otherProps}
    >
      {children}
    </NextRadioGroup>
  );
};

export default RadioGroup;
