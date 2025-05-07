import { Form, Formik, FormikHelpers, isString } from "formik";
import { useRouter } from "next/router";
import React, { FC, useEffect, useState } from "react";
import * as Yup from "yup";

import { TIP_NONE_OPTION } from "@/config/constants";
import { useAdminUpdateStore } from "@/hooks/mutations/admin/store/useAdminStoreMutation";
import useGetAdminStore from "@/hooks/queries/admin/store/useGetAdminStore";
import useModal from "@/hooks/v2/useModal";
import useToast from "@/hooks/v2/useToast";

import Button from "../v2/Button";
import ConfirmationModal from "../v2/ConfirmationModal";
import Input from "../v2/Input";
import Select from "../v2/Select";
import Spinner from "../v2/Spinner";
import Switch from "../v2/Switch";

const TipsSchema = Yup.object().shape({
  tip1: Yup.number().integer().positive().required().label("Value"),
  tip2: Yup.number().integer().positive().required().label("Value"),
  tip3: Yup.number().integer().positive().required().label("Value"),
  defaultTip: Yup.mixed()
    .oneOf([0, 1, 2, "none"])
    .required()
    .label("Default Tip"),
});

const TipSettings: FC = () => {
  const router = useRouter();
  const { data: store, isLoading } = useGetAdminStore(
    (router.query.store_id as string) ?? "",
  );

  const updateAdminStore = useAdminUpdateStore(store?.store_id ?? "");
  const toast = useToast();
  const [initialValues, setInitialValues] = useState({
    active: store?.tips.active || false,
    tip1: store?.tips.options[0] || "",
    tip2: store?.tips.options[1] || "",
    tip3: store?.tips.options[2] || "",
    defaultTip: store?.tips.default_option ?? "",
  });

  const dialogModalController = useModal();

  useEffect(() => {
    if (store) {
      setInitialValues({
        active: store?.tips.active || false,
        tip1: store?.tips.options[0] || "",
        tip2: store?.tips.options[1] || "",
        tip3: store?.tips.options[2] || "",
        defaultTip: store?.tips.default_option ?? "",
      });
    }
  }, [store]);

  const submit = (
    payload: typeof initialValues,
    { setSubmitting }: FormikHelpers<typeof initialValues>,
  ) => {
    setSubmitting(true);
    const { active, defaultTip, ...options } = payload;

    updateAdminStore.mutate(
      {
        tips: {
          active,
          default_option: defaultTip,
          options: Object.values(options),
        },
      },
      {
        onSuccess: () => {
          toast.success("Tipping configuration updated successfully.");
        },
        onSettled: () => {
          setSubmitting(false);
        },
      },
    );
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50dvh] w-full flex-col items-center justify-center">
        <Spinner loading size="lg" />
      </div>
    );
  }

  return (
    <Formik
      validationSchema={TipsSchema}
      initialValues={initialValues}
      onSubmit={submit}
      enableReinitialize
      validateOnChange
    >
      {({
        values,
        handleChange,
        handleBlur,
        errors,
        touched,
        isSubmitting,
        setFieldValue,
      }) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { active, defaultTip, ...tippingOptions } = values;
        const defaultOptions = Object.values(tippingOptions).map(
          (t) => `${t}%`,
        );
        const selectedOption = isString(defaultTip)
          ? TIP_NONE_OPTION
          : defaultOptions[defaultTip];
        return (
          <Form className="">
            <div className="mb-6">
              <div className="bg-white py-3.5 pl-12 pr-2 shadow-sm md:bg-pd-gray-200 md:pl-0 md:pr-8 md:shadow-none">
                <h3 className="text-lg font-medium sm:text-xl sm:font-bold">
                  Tips
                </h3>
              </div>
              <p className="text-sm">
                Customize tipping percentages for your app.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <span className="font-semibold">Tipping</span>
                  <div className="mb-2 flex h-12 items-center justify-between rounded border px-4 py-2">
                    <span>Enable tipping</span>
                    <Switch
                      name="active"
                      isSelected={values.active}
                      onValueChange={async (value) => {
                        if (!value) {
                          dialogModalController.openModal();
                          return;
                        }

                        await setFieldValue("active", value);
                      }}
                    />
                  </div>
                </div>

                <div>
                  <Select
                    data={[
                      {
                        key: "none",
                        label: "None",
                        value: "none",
                      },
                      ...defaultOptions.map((value, index) => ({
                        label: value,
                        value: value,
                        key: String(index),
                      })),
                    ]}
                    label="Default tipping option"
                    onChange={async (e) => {
                      const value = e.target.value;
                      if (value.toLowerCase() === "none") {
                        await setFieldValue("defaultTip", "none");
                      } else {
                        await setFieldValue("defaultTip", Number(value));
                      }
                    }}
                    selectedKeys={[String(defaultTip)]}
                    placeholder="Select a default tipping option"
                    value={selectedOption}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <div>
                  <Input
                    name="tip1"
                    label="Tipping option 1"
                    startContent="%"
                    value={String(values.tip1)}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    errorMessage={
                      errors.tip1 && touched.tip1 ? errors.tip1 : ""
                    }
                  />
                </div>

                <div>
                  <Input
                    name="tip2"
                    label="Tipping option 2"
                    startContent="%"
                    value={String(values.tip2)}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    errorMessage={
                      errors.tip2 && touched.tip2 ? errors.tip2 : ""
                    }
                  />
                </div>

                <div>
                  <Input
                    name="tip3"
                    label="Tipping option 3"
                    startContent="%"
                    value={String(values.tip3)}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    errorMessage={
                      errors.tip3 && touched.tip3 ? errors.tip3 : ""
                    }
                  />
                </div>
              </div>

              <div>
                <Button
                  type="submit"
                  isLoading={isSubmitting}
                  isDisabled={isSubmitting}
                >
                  Save
                </Button>
              </div>
            </div>
            <ConfirmationModal
              isOpen={dialogModalController.isOpen}
              onOpenChange={dialogModalController.onOpenChange}
              onClose={dialogModalController.closeModal}
              handleSubmit={async () => {
                await setFieldValue("active", false);
                dialogModalController.closeModal();
              }}
              title="Disable tipping?"
            >
              <p className="py-2">Are you sure you want to disable tipping?</p>
            </ConfirmationModal>
          </Form>
        );
      }}
    </Formik>
  );
};

export default TipSettings;
