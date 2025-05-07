import { FormikProps } from "formik";
import React, { FC } from "react";

import InfoBanner from "@/components/v2/InfoBanner";
import Input from "@/components/v2/Input";
import InputWithSelect from "@/components/v2/InputWithSelect";
import Select from "@/components/v2/Select";
import { getStreakDiscountType } from "@/config/constants";
import { ConfigureStoreStreakType } from "@/types";

type ConfigureStreakProps = {
  formik: FormikProps<ConfigureStoreStreakType>;
  terminology: string;
};

const ConfigureStreak: FC<ConfigureStreakProps> = ({ formik, terminology }) => {
  const { values, errors, touched, handleChange, handleBlur, setFieldValue } =
    formik;
  return (
    <div className="flex flex-col gap-4 py-4">
      <InfoBanner message="The streak will reset either on completion or if the customer fails to meet the minimum spending requirement for any given day." />
      <Input
        type="text"
        name={`name`}
        id={`name`}
        label={"Name"}
        placeholder="Current Streak"
        value={values.name}
        description="Eg. 10 Days Streak, 10 Days Challenge, Current Streak"
        onChange={handleChange}
        onBlur={handleBlur}
        maxLength={48}
        showCharCountIndicator
        errorMessage={touched?.name && errors?.name ? errors?.name : ""}
      />
      <Input
        type="number"
        name={`no_of_days`}
        id={`no_of_days`}
        label={"Number of days"}
        placeholder="7"
        value={`${values.no_of_days ?? ""}`}
        onChange={handleChange}
        onBlur={handleBlur}
        errorMessage={
          touched?.no_of_days && errors?.no_of_days ? errors?.no_of_days : ""
        }
      />

      <Input
        type="number"
        name={`minimum_order_amount`}
        id={`minimum_order_amount`}
        startContent="$"
        label={"Minimum spend amount per day"}
        placeholder="20"
        value={`${values.minimum_order_amount ?? ""}`}
        onBlur={handleBlur}
        onChange={handleChange}
        errorMessage={
          touched?.minimum_order_amount && errors?.minimum_order_amount
            ? errors?.minimum_order_amount
            : ""
        }
      />
      <Select
        data={getStreakDiscountType(terminology)}
        label="Prize type"
        onChange={async (e) => {
          await setFieldValue("rewards_type", e.target.value);
        }}
        selectedKeys={[String(values?.rewards_type)]}
      />

      <Input
        id="rewards_amount"
        type="number"
        label="Prize amount"
        name={`rewards_amount`}
        startContent="$"
        placeholder="20"
        value={`${values.rewards_amount ?? ""}`}
        onBlur={handleBlur}
        onChange={handleChange}
        errorMessage={
          touched?.rewards_amount && errors?.rewards_amount
            ? errors?.rewards_amount
            : ""
        }
      />
    </div>
  );
};

export default ConfigureStreak;
