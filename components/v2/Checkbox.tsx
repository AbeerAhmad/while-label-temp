import { Checkbox as NextCheckbox, CheckboxProps } from "@nextui-org/react";
import React from "react";

const Checkbox: React.FC<CheckboxProps> = ({ children, ...otherProps }) => {
  return <NextCheckbox {...otherProps}>{children}</NextCheckbox>;
};

export default Checkbox;
