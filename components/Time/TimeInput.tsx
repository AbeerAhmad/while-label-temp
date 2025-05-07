import React, {
  type ChangeEvent,
  cloneElement,
  type ComponentPropsWithoutRef,
  type FC,
  type ReactElement,
} from "react";

import getNewValue from "../../utils/timeMask/getNewValue";

export type Props = ComponentPropsWithoutRef<"input"> & {
  input?: ReactElement;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

const TimeInput: FC<Props> = ({ value, input, onChange, ...props }) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const newValue = getNewValue(String(value), event.target.value);
    event.target.value = newValue;

    if (onChange) {
      onChange(event);
    }
  };

  if (input) {
    return cloneElement(input, {
      ...props,
      onChange: handleChange,
      value,
    });
  }

  return <input {...props} onChange={handleChange} type="text" value={value} />;
};

export default TimeInput;
