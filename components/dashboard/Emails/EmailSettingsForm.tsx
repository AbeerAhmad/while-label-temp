import { Divider } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import React, { FC } from "react";
import * as Yup from "yup";

import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Input from "@/components/v2/Input";
import Switch from "@/components/v2/Switch";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useModal from "@/hooks/v2/useModal";
import useToast from "@/hooks/v2/useToast";
import { replaceAll } from "@/utils";

const EmailSchema = Yup.object().shape({
  active: Yup.boolean(),
  email: Yup.string()
    .email()
    .when("active", {
      is: true,
      then: (validator) => validator.required(),
    })
    .label("Email address"),
});

type InitialValuesType = {
  email: string;
  active: boolean;
};

type EmailSettingsFormProps = {
  initialValues: InitialValuesType;
  formTitle: string;
  type:
    | "contact_support_email"
    | "bcc_outgoing_email"
    | "review_ranking_email"
    | "monthly_report_email";
  feature_flag:
    | "bcc_outgoing_emails"
    | "customer_support_emailing"
    | "bad_review_alert"
    | "monthly_report_email";
  label: string;
  inputDescription?: string;
  hasPermission: boolean;
  confirmMessage: string;
};

const EmailSettingsForm: FC<EmailSettingsFormProps> = ({
  feature_flag,
  formTitle,
  hasPermission,
  initialValues,
  inputDescription = "",
  label,
  type,
  confirmMessage,
}) => {
  const toast = useToast();
  const disableConfirmation = useModal();

  const updateStore = useUpdateStore();

  const handleSubmit = (
    type:
      | "contact_support_email"
      | "bcc_outgoing_email"
      | "review_ranking_email"
      | "monthly_report_email",
    feature_flag:
      | "bcc_outgoing_emails"
      | "customer_support_emailing"
      | "bad_review_alert"
      | "monthly_report_email",
    values: InitialValuesType,
    helpers: FormikHelpers<InitialValuesType>,
  ) => {
    if (!hasPermission) {
      return toast.error(`Insufficient permission to update ${type} settings.`);
    }

    updateStore.mutate(
      {
        contact_emails: { [type]: values.email },
        features_flag: {
          [feature_flag]: values.active,
        },
      },
      {
        onSuccess: () => {
          toast.success(
            `${
              type[0].toUpperCase() +
              type?.split("_").slice(0, 2).join(" ").slice(1)
            } setting updated`,
          );
          helpers.resetForm({ values });
        },
        onSettled: () => {
          helpers.setSubmitting(false);
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <Formik
        initialValues={initialValues}
        onSubmit={(values, helpers) =>
          handleSubmit(type, feature_flag, values, helpers)
        }
        validateOnChange={true}
        validationSchema={EmailSchema}
        enableReinitialize
      >
        {({
          values,
          isSubmitting,
          errors,
          touched,
          setFieldValue,
          handleChange,
          handleBlur,
          dirty,
        }) => (
          <Form>
            <div className="bg-white">
              <Accordion
                className="border-1 border-pd-gray-300 "
                title={formTitle}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-3">
                    <div className="flex justify-between py-2">
                      <h1 className="text-sm text-[#202223]">{label}</h1>
                      <Switch
                        id={`${type}_switch`}
                        name="active"
                        isReadOnly={!hasPermission}
                        className="pl-2"
                        isSelected={values?.active}
                        data-cy={`switch_${type}`}
                        onValueChange={async (value) => {
                          if (value) {
                            await setFieldValue("active", value);
                          } else {
                            disableConfirmation?.openModal();
                          }
                        }}
                      />
                    </div>

                    {values?.active && (
                      <Input
                        type="text"
                        id={`${type}_input`}
                        name={`email`}
                        label="Email"
                        placeholder="Email Address"
                        isDisabled={!hasPermission}
                        dataCyKey={`input_${type}`}
                        value={values?.email}
                        description={inputDescription}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        errorMessage={
                          touched?.email && errors?.email ? errors?.email : ""
                        }
                      />
                    )}
                  </div>
                  <Divider />
                  <div className="flex w-full justify-end">
                    <Button
                      type="submit"
                      radius="sm"
                      isLoading={isSubmitting}
                      isDisabled={isSubmitting || !hasPermission || !dirty}
                      className="text-sm"
                      data-cy={`${replaceAll(formTitle)}_save_btn`}
                    >
                      Save
                    </Button>
                  </div>
                </div>
              </Accordion>
            </div>
            <ConfirmationModal
              isOpen={disableConfirmation.isOpen}
              onOpenChange={disableConfirmation.onOpenChange}
              onClose={disableConfirmation.closeModal}
              title={`Disable ${formTitle}?`}
              successButtonLoader={isSubmitting && disableConfirmation?.isOpen}
              handleSubmit={async () => {
                disableConfirmation.closeModal();
                await setFieldValue("active", false);
              }}
              confirmButtonCyLabel="confirm_setting"
            >
              <h3 className="py-2">{confirmMessage}</h3>
            </ConfirmationModal>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default EmailSettingsForm;
