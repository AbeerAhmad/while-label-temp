import { Divider } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import React, { FC } from "react";
import { FaPlus } from "react-icons/fa6";
import { RiDeleteBinLine } from "react-icons/ri";
import * as Yup from "yup";

import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import Checkbox from "@/components/v2/Checkbox";
import Input from "@/components/v2/Input";
import Switch from "@/components/v2/Switch";
import { EMAIL_SETTINGS_KEYS } from "@/config/constants";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useToast from "@/hooks/v2/useToast";
import { NotificationEmailsType } from "@/types/Store";
import { replaceAll } from "@/utils";

type EmailSchemaType = Yup.ObjectSchema<Record<string, any>>;
const createEmailSchema = (types: InitialValuesType): EmailSchemaType => {
  const shape: Record<string, Yup.ObjectSchema<Record<string, any>>> = {};
  Object.keys(types).forEach((item) => {
    shape[item] = Yup.object().shape({
      active: Yup.boolean(),
      email:
        item === EMAIL_SETTINGS_KEYS.NOTIFICATION_EMAILS
          ? Yup.string().optional()
          : Yup.string()
              .email()
              .when("active", {
                is: true,
                then: (validator) => validator.required(),
                otherwise: Yup.string().optional(),
              })
              .label(`Email address`),
      emails: Yup.array().of(
        Yup.object().shape({
          email: Yup.string()
            .email("Email address must be a valid email")
            .required("Email is required"),
          pickup: Yup.boolean(),
          delivery: Yup.boolean(),
        }),
      ),
    });
  });
  return Yup.object().shape(shape);
};
type EmailSettingsType = {
  email?: string;
  emails?: NotificationEmailsType[];
  active: boolean;
};
type InitialValuesType = {
  [key: string]: EmailSettingsType;
};

type EmailType = {
  type: "bcc_outgoing_email" | "notification_emails";
  feature_flag: "bcc_outgoing_emails" | "notification_emails";
  label: string;
  multiple?: boolean;
};

type EmailSettingsFormProps = {
  types: EmailType[];
  formTitle: string;
  hasPermission: boolean;
  initialValues: InitialValuesType;
};

const OutGoingEmailSettingsForm: FC<EmailSettingsFormProps> = ({
  types,
  formTitle,
  hasPermission,
  initialValues,
}) => {
  const toast = useToast();
  const updateStore = useUpdateStore();
  const handleSubmit = (
    values: InitialValuesType,
    helpers: FormikHelpers<InitialValuesType>,
  ) => {
    if (!hasPermission) {
      return toast.error(`Insufficient permission to update settings.`);
    }
    const payload = types.reduce(
      (acc, type) => {
        acc.contact_emails = {
          ...acc.contact_emails,
          [type.type]:
            type.type === "notification_emails"
              ? values[type.type].emails
              : values[type.type].email,
        };
        acc.features_flag = {
          ...acc.features_flag,
          [type.feature_flag]: values[type.type].active,
        };
        return acc;
      },
      {
        contact_emails: {},
        features_flag: {},
      },
    );
    updateStore.mutate(payload, {
      onSuccess: () => {
        toast.success(`${formTitle.slice(0, -1)} setting updated`);
        helpers.resetForm({ values });
      },
      onError: () => {
        toast.error(`Failed to update ${formTitle.slice(0, -1)} setting`);
        helpers.setSubmitting(false);
      },
    });
  };
  return (
    <div className="flex flex-col gap-6">
      <Accordion className="border-1 border-pd-gray-300 " title={formTitle}>
        <Formik
          initialValues={initialValues}
          onSubmit={handleSubmit}
          validateOnChange={true}
          validationSchema={() => createEmailSchema(initialValues)}
          enableReinitialize
        >
          {({
            values,
            isSubmitting,
            setFieldValue,
            handleChange,
            touched,
            errors,
            dirty,
          }) => (
            <Form>
              <div className="flex flex-col gap-3 ">
                {types.map((type) => (
                  <div key={type.type}>
                    <div className="flex flex-col gap-4">
                      <div className="mt-3 flex flex-col gap-3">
                        <div className="flex justify-between ">
                          <p> {type.label}</p>
                          <Switch
                            name={`${type.type}.active`}
                            className="pl-2"
                            isSelected={values[type.type].active}
                            data-cy={`checkbox_${type.type}`}
                            onValueChange={async (value) => {
                              await setFieldValue(`${type.type}.active`, value);
                            }}
                          />
                        </div>

                        {values?.[type.type]?.active &&
                          (type?.multiple &&
                          Array.isArray(values[type.type].emails) ? (
                            <div className="flex flex-col gap-3">
                              <div className="rounded-lg bg-white shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
                                <p className="border-b border-pd-gray-300 bg-[#FAFBFB] p-4 text-sm font-medium">
                                  Email address
                                </p>
                                {(
                                  (values[type.type]
                                    .emails as NotificationEmailsType[]) || []
                                ).map((item, index) => {
                                  const emailErrors = (
                                    errors[
                                      type.type as keyof InitialValuesType
                                    ] as unknown as {
                                      emails?: Array<{ email?: string }>;
                                    }
                                  )?.emails;
                                  return (
                                    <div className="flex flex-col gap-3 p-4  md:flex-row md:items-center">
                                      <Input
                                        key={index}
                                        type="text"
                                        name={`${type?.type}.emails[${index}].email`}
                                        label={``}
                                        dataCyKey={`input_${type.type}_${index}.email`}
                                        placeholder="Email Address"
                                        isDisabled={!hasPermission}
                                        value={item.email}
                                        onChange={handleChange}
                                        errorMessage={
                                          Array.isArray(
                                            touched?.[
                                              type?.type as keyof InitialValuesType
                                            ]?.emails,
                                          ) &&
                                          emailErrors &&
                                          emailErrors[index]?.email
                                            ? emailErrors[index]?.email
                                            : ""
                                        }
                                        className="md:max-w-80"
                                      />
                                      <div className=" flex flex-1 items-center justify-between gap-3">
                                        <div className="flex items-center gap-8">
                                          <Checkbox
                                            name={`${type.type}.emails[${index}].pickup`}
                                            className="pl-2"
                                            isSelected={item.pickup}
                                            data-cy={`checkbox_${type.type}_${index}.pickup`}
                                            onValueChange={async (value) => {
                                              await setFieldValue(
                                                `${type.type}.emails[${index}].pickup`,
                                                value,
                                              );
                                            }}
                                          >
                                            Pickup
                                          </Checkbox>
                                          <Checkbox
                                            name={`${type.type}.emails[${index}].delivery`}
                                            className="pl-2"
                                            isSelected={item.delivery}
                                            data-cy={`checkbox_${type.type}_${index}.delivery`}
                                            onValueChange={async (value) => {
                                              await setFieldValue(
                                                `${type.type}.emails[${index}].delivery`,
                                                value,
                                              );
                                            }}
                                          >
                                            Delivery
                                          </Checkbox>
                                        </div>
                                        <div>
                                          {(values?.[type.type]?.emails ?? [])
                                            ?.length > 1 && (
                                            <RiDeleteBinLine
                                              color="#5C5F62"
                                              className="cursor-pointer"
                                              size={23}
                                              onClick={() => {
                                                const newEmails =
                                                  values?.[
                                                    type.type
                                                  ]?.emails?.filter(
                                                    (_, i) => i !== index,
                                                  ) ?? [];
                                                setFieldValue(
                                                  `${type.type}.emails`,
                                                  newEmails,
                                                );
                                              }}
                                            />
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              {(values?.[type.type]?.emails ?? []).length <
                                3 && (
                                <div
                                  className="flex cursor-pointer items-center gap-1"
                                  onClick={() => {
                                    const newEmails = [
                                      ...(values?.[type.type]?.emails ?? []),
                                      {
                                        email: "",
                                        pickup: true,
                                        delivery: true,
                                      },
                                    ];
                                    setFieldValue(
                                      `${type.type}.emails`,
                                      newEmails,
                                    );
                                  }}
                                >
                                  <FaPlus color="#2C6ECB" />
                                  <p className="text-[14px] font-normal text-[#2C6ECB]">
                                    Add another email
                                  </p>
                                </div>
                              )}
                            </div>
                          ) : (
                            <Input
                              type="text"
                              name={`${type.type}.email`}
                              label="Email"
                              dataCyKey={`input_${type?.type}`}
                              placeholder="Email Address"
                              isDisabled={!hasPermission}
                              value={values?.[type.type].email as string}
                              onChange={handleChange}
                              errorMessage={
                                touched[type.type as keyof InitialValuesType]
                                  ?.email &&
                                errors[type.type as keyof InitialValuesType]
                                  ?.email
                                  ? errors[type.type as keyof InitialValuesType]
                                      ?.email
                                  : ""
                              }
                            />
                          ))}
                      </div>
                    </div>
                  </div>
                ))}
                <Divider className="my-5" />
                <div className="flex w-full justify-end">
                  <Button
                    type="submit"
                    radius="sm"
                    isLoading={updateStore.isPending}
                    isDisabled={isSubmitting || !hasPermission || !dirty}
                    className="text-sm"
                    data-cy={`${replaceAll(formTitle)}_save_btn`}
                  >
                    Save
                  </Button>
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </Accordion>
    </div>
  );
};

export default OutGoingEmailSettingsForm;
