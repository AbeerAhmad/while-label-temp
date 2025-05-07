import { Divider } from "@nextui-org/react";
import axios from "axios";
import classNames from "classnames";
import { Form, Formik, FormikHelpers } from "formik";
import { useRouter } from "next/router";
import type { FC } from "react";
import React, { useEffect, useState } from "react";

import FeatureToggle from "@/components/FeatureToggle";
import { FEATURE_FLAGS } from "@/config/constants";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import Sentry from "@/lib/sentry";

import useToast from "../../../hooks/v2/useToast";
import { CreateGiftAmountSchema } from "../../../validations";
import Accordion from "../../v2/Accordion";
import Button from "../../v2/Button";
import Input from "../../v2/Input";

const GiftCardAmountSettings: FC<any> = ({ isDisabled }) => {
  const router = useRouter();
  const InitialData = {
    amountOption1: "" as string | number,
    amountOption2: "" as string | number,
    amountOption3: "" as string | number,
  };

  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const [initialValues, setValues] = useState(InitialData);
  const [saveChanges, setSaveChanges] = useState(true);

  const toast = useToast();

  useEffect(() => {
    if (store?.custom_gift_amounts_in_cents) {
      setValues({
        amountOption1: store.custom_gift_amounts_in_cents?.[0] / 100,
        amountOption2: store.custom_gift_amounts_in_cents?.[1] / 100,
        amountOption3: store.custom_gift_amounts_in_cents?.[2] / 100,
      });
    }
  }, [store]);

  const submit = async (
    values: typeof initialValues,
    helpers: FormikHelpers<typeof initialValues>,
  ) => {
    if (isDisabled) {
      toast.error(`Insufficient permission to update gift cards amount`);
      return;
    }

    try {
      const payload = Object.values(values).map((value) => Number(value) * 100);

      await updateStore.mutateAsync({
        custom_gift_amounts_in_cents: payload,
      });

      helpers.resetForm({ values });
      toast.success("Updated store successfully");
    } catch (err) {
      Sentry.captureException(err);
      if (axios.isAxiosError(err)) {
        const msg: string = err?.response?.data?.message || err?.message;
        toast.error(msg);
      }
    } finally {
      helpers.setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={submit}
      validateOnChange={true}
      validationSchema={CreateGiftAmountSchema}
      enableReinitialize
    >
      {({ isSubmitting, values, touched, errors, handleChange, dirty }) => (
        <div>
          <div>
            <div className="flex flex-wrap items-center justify-between py-1 pb-2">
              <h3 className="pb-2 text-xl font-medium">Gift Cards</h3>
              <Button
                onClick={() => router.push("gift-cards/transactions")}
                size="md"
              >
                View gift card transactions
              </Button>
            </div>
          </div>

          <FeatureToggle
            displayFeatureName="gift card"
            featureFlag={FEATURE_FLAGS["Gift cards"]}
            permissionKey="featureFlag:update"
          />
          <Accordion
            baseClass="bg-white rounded-[0.75rem] p-0 m-0"
            title="Amount configuration"
          >
            <p className="py-4 text-sm">Setup gift card amounts for your app</p>

            <Form className="w-full">
              <div className="flex flex-col flex-wrap gap-4">
                <div className="flex flex-col flex-wrap gap-8">
                  <div className="relative space-x-0 space-y-4 sm:flex sm:space-x-4 sm:space-y-0">
                    <div className="relative flex  w-full items-center">
                      <Input
                        type="number"
                        name="amountOption1"
                        id="amountOption1"
                        label="Amount option 1"
                        placeholder="$ 25.00"
                        isDisabled={isDisabled}
                        value={String(values.amountOption1)}
                        onChange={(e) => {
                          setSaveChanges(false);
                          handleChange(e);
                        }}
                        errorMessage={
                          touched.amountOption1 && errors.amountOption1
                            ? errors.amountOption1
                            : ""
                        }
                      />
                    </div>

                    <div className="relative flex  w-full items-center">
                      <Input
                        type="number"
                        name="amountOption2"
                        id="amountOption2"
                        label="Amount option 2"
                        isDisabled={isDisabled}
                        placeholder="$ 50.00"
                        value={String(values.amountOption2)}
                        onChange={(e) => {
                          setSaveChanges(false);
                          handleChange(e);
                        }}
                        errorMessage={
                          touched.amountOption2 && errors.amountOption2
                            ? errors.amountOption2
                            : ""
                        }
                      />
                    </div>

                    <div className="relative flex w-full items-center">
                      <Input
                        type="number"
                        name="amountOption3"
                        id="amountOption3"
                        label="Amount option 3"
                        placeholder="$ 100.00"
                        isDisabled={isDisabled}
                        value={String(values.amountOption3)}
                        onChange={(e) => {
                          setSaveChanges(false);
                          handleChange(e);
                        }}
                        errorMessage={
                          touched.amountOption3 && errors.amountOption3
                            ? errors.amountOption3
                            : ""
                        }
                      />
                    </div>
                  </div>
                </div>

                <Divider className="bg-[#E1E3E5]" />
                <Button
                  type="submit"
                  isLoading={isSubmitting}
                  isDisabled={
                    saveChanges || isSubmitting || !dirty || isDisabled
                  }
                  className={classNames(`flex w-[4rem] justify-center`)}
                >
                  Save
                </Button>
              </div>
            </Form>
          </Accordion>
        </div>
      )}
    </Formik>
  );
};

export default GiftCardAmountSettings;
