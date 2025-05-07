import "react-phone-number-input/style.css";

import type { FunctionComponent } from "react";
import React from "react";
import PhoneInput, { Country } from "react-phone-number-input";
import { getCountryCallingCode } from "react-phone-number-input/input";

import InfoBanner from "./InfoBanner";
import Input from "./Input";

interface InputProps {
  label?: string;
  errMsg?: string | null;
  value: string;
  id?: string;
  onlyCountries: string[];
  onChange: (number: string) => void;
  disabled?: boolean;
}
const PhoneNumberInput: FunctionComponent<InputProps> = ({
  label,
  errMsg,
  id,
  onlyCountries,
  onChange,
  disabled = true,
  value,
}) => {
  return (
    <div className="w-full">
      <div className="mb-1 flex justify-between">
        <label className="text-base text-[#202223]" htmlFor={id}>
          {label}
        </label>
      </div>
      <div className="flex w-full items-center">
        <div className="relative w-full">
          <div className="flex w-full items-center">
            <PhoneInput
              className="!w-full"
              countryCallingCodeEditable={false}
              onChange={(val) => onChange(String(val))}
              international
              inputComponent={Input}
              countries={onlyCountries as Country[]}
              disabled={disabled}
              smartCaret
              defaultCountry="US"
              value={value}
              onCountryChange={(value) => {
                if (value) {
                  onChange("+" + getCountryCallingCode(value));
                }
              }}
            />
          </div>
        </div>
      </div>
      {errMsg ? (
        <div className="mt-1 text-xs text-pd-danger-500">
          {<InfoBanner message={errMsg} iconColor="#D72C0D" filled />}
        </div>
      ) : null}
    </div>
  );
};

export default PhoneNumberInput;
