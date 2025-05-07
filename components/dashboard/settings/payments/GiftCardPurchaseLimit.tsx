import { Form, Formik } from "formik";
import React, { FC, useEffect, useRef, useState } from "react";
import { AiOutlineDollar } from "react-icons/ai";

import Checkbox from "@/components/v2/Checkbox";
import Input from "@/components/v2/Input";
import Select from "@/components/v2/Select";
import Switch from "@/components/v2/Switch";
import { PurchaseLimits } from "@/types/Store";
import { purchaseLimitSchema } from "@/validations";

import { PurchaseLimitIntervals } from "./TransactionManagement";

type Props = {
  triggerSubmit: boolean;
  giftCardPurchaseLimit: PurchaseLimits;
  setSubmitParams: React.Dispatch<
    React.SetStateAction<{
      triggerSubmit: boolean;
      isStoreCreditSettingsError: boolean;
      isGiftCardSettingsError: boolean;
    }>
  >;
  setGiftCardPurchaseLimit: React.Dispatch<
    React.SetStateAction<PurchaseLimits | undefined>
  >;
};

const GiftCardPurchaseLimitSettings: FC<Props> = ({
  triggerSubmit,
  giftCardPurchaseLimit,
  setSubmitParams,
  setGiftCardPurchaseLimit,
}) => {
  const [initialValues, setInitialValues] = useState({
    amount_limit_in_cents: "",
    interval_in_hours: "24",
    enabled: false,
    notify: false,
    block: false,
  });

  const submitButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (triggerSubmit) {
      submitButtonRef.current?.click();
    }
  }, [triggerSubmit]);

  useEffect(() => {
    if (giftCardPurchaseLimit) {
      const limit = +giftCardPurchaseLimit.amount_limit_in_cents / 100;
      setInitialValues({
        ...giftCardPurchaseLimit,
        amount_limit_in_cents: String(limit),
      });
    }
  }, []);

  return (
    <Formik
      validationSchema={purchaseLimitSchema}
      initialValues={initialValues}
      onSubmit={(values) => {
        setSubmitParams((prev) => {
          const temp = { ...prev };
          temp.isGiftCardSettingsError = false;

          const limit = +values.amount_limit_in_cents * 100;
          setGiftCardPurchaseLimit({
            ...values,
            amount_limit_in_cents: String(limit),
          });

          prev = temp;
          return prev;
        });
      }}
      enableReinitialize
    >
      {({ values, handleChange, setFieldValue }) => {
        return (
          <Form className="w-full">
            <div className="rounded-lg border p-5">
              <div className="flex justify-between">
                <span className="text-lg font-medium">
                  Gift cards transactions
                </span>
                <Switch
                  isSelected={values.enabled}
                  onValueChange={(value) => setFieldValue("enabled", value)}
                />
              </div>

              <div className="pt-5">
                <span>Manage fraudulent transactions on gift cards.</span>

                <div className="pt-5">
                  <div>
                    <p className="mb-1">Amount</p>
                    <Input
                      name="amount_limit_in_cents"
                      placeholder="0.00"
                      startContent={<AiOutlineDollar size={20} />}
                      value={values.amount_limit_in_cents}
                      onChange={handleChange}
                    />
                    <div>
                      <span className="text-sm text-[#6D7175]">
                        User can only spend this amount within the stipulated
                        interval
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-5">
                  <Select
                    data={PurchaseLimitIntervals}
                    label="Interval"
                    placeholder="Select gift card purchase limit interval"
                    onChange={(e) =>
                      setFieldValue("interval_in_hours", e.target.value)
                    }
                    selectedKeys={[String(values.interval_in_hours)]}
                  />
                  <div>
                    <span className="text-sm text-[#6D7175]">
                      User can only spend this amount within the stipulated
                      interval
                    </span>
                  </div>
                </div>

                <div className="pt-5">
                  <Checkbox
                    isSelected={values.notify}
                    onValueChange={(value) => setFieldValue("notify", value)}
                  >
                    Notify me on fraudulent gift card transactions.
                  </Checkbox>
                </div>
                <div className="pt-3">
                  <Checkbox
                    isSelected={values.block}
                    onValueChange={(value) => setFieldValue("block", value)}
                  >
                    Block fraudulent gift card transactions
                  </Checkbox>
                </div>
              </div>

              <button ref={submitButtonRef}></button>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default GiftCardPurchaseLimitSettings;
