import { Chip as NextChip, ChipProps } from "@nextui-org/react";
import React from "react";

const Chip: React.FC<ChipProps> = ({ children, ...otherProps }) => {
  return <NextChip {...otherProps}> {children} </NextChip>;
};

export default Chip;
