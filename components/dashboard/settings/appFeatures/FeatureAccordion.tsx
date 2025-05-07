import { Divider, Tooltip } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import React, { FC } from "react";

import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import Switch from "@/components/v2/Switch";
import { FEATURE_FLAGS_EXPLANATION } from "@/config/constants";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User, UserPermissionNameType } from "@/types";
import { getFromLocalStorage } from "@/utils";

type Feature = {
  key: string;
  label: string;
  permissionKey: UserPermissionNameType;
};

type FeatureAccordionProps = {
  title: string;
  features: Feature[];
  initialFlags: { [key: string]: boolean };
};

const FeatureAccordion: FC<FeatureAccordionProps> = ({
  title,
  features,
  initialFlags,
}) => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { hasPermission } = usePermissions(user);
  const updateStore = useUpdateStore();
  const toast = useToast();
  const handleSubmit = (
    values: typeof initialFlags,
    helpers: FormikHelpers<typeof initialFlags>,
  ) => {
    updateStore.mutate(
      {
        features_flag: values,
      },
      {
        onSuccess: () => {
          toast.success("Settings updated successfully");
          helpers.resetForm({ values });
        },
        onSettled: () => {
          helpers.setSubmitting(false);
        },
      },
    );
  };

  return (
    <div className="border-1 md:rounded-xl">
      <Formik initialValues={initialFlags} onSubmit={handleSubmit}>
        {({ values, handleChange, isSubmitting, dirty }) => (
          <Form>
            <Accordion
              className=" !rounded-none !border-none !bg-white !p-0 md:!rounded-xl"
              titleClass="!p-0 font-medium sm:text-lg text-base"
              headingClass="px-4 py-2"
              contentClass="border-t border-pd-gray-300 p-0"
              title={title}
            >
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-4 px-4 pt-6">
                  {features.map((feature) => (
                    <div
                      key={feature.key}
                      className="flex items-center justify-between"
                    >
                      <Tooltip
                        showArrow
                        delay={500}
                        placement="right-end"
                        className="max-w-72 break-words"
                        color="foreground"
                        content={FEATURE_FLAGS_EXPLANATION[feature.key] || ""}
                      >
                        <h1 className="cursor-context-menu text-sm">
                          {feature.label}
                        </h1>
                      </Tooltip>
                      <Switch
                        isDisabled={!hasPermission(feature.permissionKey)}
                        isSelected={values[feature.key] || false}
                        onValueChange={(value) =>
                          handleChange({
                            target: {
                              name: feature.key,
                              value,
                            },
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
                <Divider />
                <div className="flex justify-end pr-2">
                  <Button
                    type="submit"
                    isLoading={isSubmitting}
                    isDisabled={!dirty || isSubmitting}
                  >
                    Save
                  </Button>
                </div>
              </div>
            </Accordion>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default FeatureAccordion;
