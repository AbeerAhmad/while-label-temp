import { Link, Tab } from "@nextui-org/react";
import { Form, Formik, FormikErrors, FormikHelpers } from "formik";
import React, { FC } from "react";
import { AiFillInfoCircle } from "react-icons/ai";
import { CiSquarePlus, CiSquareRemove } from "react-icons/ci";

import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import InfoBanner from "@/components/v2/InfoBanner";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import PopoverInfoBanner from "@/components/v2/PopoverInfoBanner";
import PopoverPicker from "@/components/v2/PopoverPicker";
import Switch from "@/components/v2/Switch";
import Table from "@/components/v2/Table";
import Tabs from "@/components/v2/Tabs";
import { DEFAULT_COLORS, LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { RouletteOption, RouletteSettingsType } from "@/types/Store";
import { centsToDollarsWithoutSymbol, getFromLocalStorage } from "@/utils";
import { rouletteSettingsSchema } from "@/validations";

import RoulettePreview from "./svgs/RoulettePreview";

const RouletteSettings: FC = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store, isLoading } = useGetActiveStore();

  const defaultRouletteData: RouletteSettingsType = {
    minimum_amount_in_cents: 0,
    enabled: false,
    nothing_percentage: 40,
    roulette_options: [
      { winning_percentage: 10, value: 10 },
      { winning_percentage: 10, value: 10 },
      { winning_percentage: 10, value: 10 },
      { winning_percentage: 10, value: 10 },
      { winning_percentage: 10, value: 10 },
      { winning_percentage: 10, value: 10 },
    ],
    styling: {
      roulette_color: {
        primary_color: store?.primary_color ?? DEFAULT_COLORS.primary,
        secondary_color: DEFAULT_COLORS.secondary,
        primary_text_color: DEFAULT_COLORS.secondary,
        secondary_text_color: DEFAULT_COLORS.secondary_text,
      },
      button_color: {
        background_color: store?.primary_color ?? DEFAULT_COLORS.primary,
        text_color: DEFAULT_COLORS.secondary,
      },
    },
  };

  const updateStore = useUpdateStore();

  const initialData = {
    minimum_amount_in_cents: centsToDollarsWithoutSymbol(
      store?.roulette?.minimum_amount_in_cents ??
        defaultRouletteData.minimum_amount_in_cents,
    ),
    nothing_percentage: store?.roulette?.roulette_options?.find(
      (options) => options?.value === 0,
    )?.winning_percentage,
    enabled: store?.roulette?.enabled || defaultRouletteData.enabled,
    roulette_options:
      store?.roulette?.roulette_options?.filter(
        (options) => options?.value !== 0,
      ) || defaultRouletteData.roulette_options,
    styling: store?.roulette?.styling || defaultRouletteData.styling,
  };
  const toast = useToast();
  const rewardTerminology = store?.rewards?.terminology ?? "";
  const previewController = useModal<RouletteOption[]>();
  const skeleton = useSkeleton();
  const { hasPermission } = usePermissions(user);
  const updateRewardsPermissions = hasPermission("rewards:update");

  const submit = (
    payload: typeof initialData,
    helpers: FormikHelpers<typeof initialData>,
  ) => {
    helpers.setSubmitting(true);

    updateStore.mutate(
      {
        roulette: {
          minimum_amount_in_cents: payload.minimum_amount_in_cents * 100,
          enabled: payload.enabled,
          styling: payload?.styling,
          roulette_options: [
            ...payload.roulette_options,
            { value: 0, winning_percentage: payload.nothing_percentage },
          ],
        },
      },
      {
        onSuccess: () => {
          toast.success("Roulette settings updated");
        },
        onSettled: () => {
          helpers.setSubmitting(false);
        },
      },
    );
  };

  if (isLoading) {
    return skeleton.list();
  }

  return (
    <Formik
      initialValues={initialData}
      onSubmit={submit}
      validationSchema={rouletteSettingsSchema}
      enableReinitialize
    >
      {({
        values,
        touched,
        errors,
        isValid,
        setFieldValue,
        handleChange,
        handleBlur,
      }) => (
        <Form>
          <Accordion
            textValue="Roulette"
            baseClass="bg-white rounded-[0.75rem] p-0 m-0"
            title={
              <div className="flex justify-between">
                Spin the Wheel
                <div>
                  <Switch
                    id="enabled"
                    isDisabled={!updateRewardsPermissions}
                    isSelected={values?.enabled}
                    onValueChange={() => {
                      void setFieldValue("enabled", !values?.enabled);
                      updateStore.mutate(
                        {
                          roulette: {
                            ...store?.roulette,
                            enabled: !values?.enabled,
                          },
                        },
                        {
                          onSuccess: () => {
                            toast.success(
                              `Roulette ${!values?.enabled ? "enabled" : "disabled"} successfully`,
                            );
                          },
                        },
                      );
                    }}
                  />
                </div>
              </div>
            }
            showOpenAccordion={false}
          >
            <div className="mt-3 flex flex-col gap-3 rounded-lg border border-[#E1E3E5]  p-5">
              <div className="flex flex-wrap items-center justify-between">
                <h1 className="text-sm text-[#202223]">
                  Let customers spin the wheel to win prizes.
                </h1>
                <Link
                  onClick={() => {
                    previewController.openModal(values.roulette_options);
                  }}
                  className="cursor-pointer text-sm text-[#2C6ECB]"
                >
                  Preview spinning wheel
                </Link>
              </div>
              <Tabs tabClass="w-fit">
                <Tab
                  title={
                    <div className="flex items-center space-x-2">
                      {(errors.minimum_amount_in_cents ||
                        errors.roulette_options ||
                        errors.nothing_percentage) && (
                        <AiFillInfoCircle size={18} color="red" />
                      )}
                      <span>Configuration</span>
                    </div>
                  }
                  key={"configuration"}
                >
                  <div className="flex flex-col gap-5">
                    <InfoBanner
                      filled
                      message="We recommend that prizes and equivalent points match loyalty setup on your Square dashboard."
                    />
                    <Input
                      id={`minimum_amount_in_cents`}
                      type="number"
                      min={1}
                      label="Minimum spend amount"
                      value={`${values.minimum_amount_in_cents}`}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      description="Users will need to spend at least this amount to see the spinning wheel."
                      errorMessage={
                        touched.minimum_amount_in_cents &&
                        errors.minimum_amount_in_cents
                          ? errors.minimum_amount_in_cents
                          : undefined
                      }
                    />

                    <div>
                      <Table
                        className="overflow-x-auto "
                        removeWrapper
                        tdClass={!isValid ? "align-baseline" : ""}
                        columns={[
                          {
                            key: "slot",
                            label: (
                              <div className="flex items-center">
                                <h1>Wheel slots</h1>
                                <PopoverInfoBanner
                                  title="Wheel slots"
                                  description="These are available slots on the spinning wheel. There are 6 dynamic slots available."
                                />
                              </div>
                            ),
                          },

                          {
                            key: "reward",
                            label: (
                              <div className="flex items-center">
                                <h1>{rewardTerminology} Reward</h1>
                                <PopoverInfoBanner
                                  title={`${rewardTerminology} Reward`}
                                  description="This is the amount of [terminology]s that a user can get for each wheel slot."
                                />
                              </div>
                            ),
                          },
                          {
                            key: "chance",
                            label: (
                              <div className="flex items-center">
                                <h1>Percentage chance</h1>
                                <PopoverInfoBanner
                                  title="Percentage chance"
                                  description="This is the chance of winning each slot after a user spins the wheel."
                                />
                              </div>
                            ),
                          },
                          {
                            key: "delete",
                            label: "",
                          },
                        ]}
                        rows={values.roulette_options.map((option, index) => ({
                          key: `${index}`,
                          slot: (
                            <h4 className="text-[#6D7175]"> {index + 1} </h4>
                          ),

                          reward: (
                            <Input
                              id={`roulette_options[${index}].value`}
                              type="number"
                              min={1}
                              value={`${option.value}`}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              errorMessage={
                                touched.roulette_options?.[index]?.value &&
                                (
                                  errors.roulette_options?.[
                                    index
                                  ] as FormikErrors<RouletteOption>
                                )?.value
                                  ? (
                                      errors.roulette_options?.[
                                        index
                                      ] as FormikErrors<RouletteOption>
                                    )?.value
                                  : undefined
                              }
                            />
                          ),
                          chance: (
                            <Input
                              id={`roulette_options[${index}].winning_percentage`}
                              type="number"
                              min={0}
                              baseClass="max-w-[20rem]"
                              startContent="%"
                              value={`${option.winning_percentage}`}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              errorMessage={
                                touched.roulette_options?.[index]
                                  ?.winning_percentage &&
                                (
                                  errors.roulette_options?.[
                                    index
                                  ] as FormikErrors<RouletteOption>
                                )?.winning_percentage
                                  ? (
                                      errors.roulette_options?.[
                                        index
                                      ] as FormikErrors<RouletteOption>
                                    )?.winning_percentage
                                  : typeof errors?.roulette_options === "string"
                                    ? errors?.roulette_options
                                    : undefined
                              }
                            />
                          ),
                          delete: (
                            <div className="flex items-center  gap-2">
                              {values.roulette_options.length > 3 && (
                                <Button
                                  isIconOnly
                                  variant="flat"
                                  color="default"
                                  className="h-full w-fit min-w-fit bg-transparent"
                                  onClick={() => {
                                    const newOptions = [
                                      ...values.roulette_options,
                                    ];
                                    newOptions.splice(index, 1);
                                    void setFieldValue(
                                      "roulette_options",
                                      newOptions,
                                    );
                                  }}
                                >
                                  <CiSquareRemove
                                    color="#5C5F62"
                                    className="rounded-md"
                                    size={24}
                                  />
                                </Button>
                              )}

                              {values.roulette_options.length < 6 &&
                                index ===
                                  values.roulette_options.length - 1 && (
                                  <Button
                                    isIconOnly
                                    variant="flat"
                                    color="default"
                                    className="h-full w-fit min-w-fit bg-transparent"
                                    onClick={() => {
                                      const newOptions = [
                                        ...values.roulette_options,
                                      ];
                                      newOptions.push({
                                        winning_percentage: 10,
                                        value: 10,
                                      });
                                      void setFieldValue(
                                        "roulette_options",
                                        newOptions,
                                      );
                                    }}
                                  >
                                    <CiSquarePlus
                                      color="#5C5F62"
                                      className="rounded-md"
                                      size={24}
                                    />
                                  </Button>
                                )}
                            </div>
                          ),
                        }))}
                        total={values.roulette_options.length}
                        limit={LIMIT}
                      />
                      <div className="rounded-b-lg border border-pd-gray-225 shadow-md">
                        <div className="p-4">
                          <Input
                            name="nothing_percentage"
                            type="number"
                            max={100}
                            min={0}
                            value={`${values.nothing_percentage ?? 0}`}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            startContent="%"
                            label="Percentage chance to win nothing"
                            description={`Users will have a ${
                              values.nothing_percentage ?? 0
                            }% chance of winning nothing.`}
                            placeholder="Percentage"
                            errorMessage={
                              touched.nothing_percentage &&
                              errors.nothing_percentage
                                ? errors.nothing_percentage
                                : typeof errors?.roulette_options === "string"
                                  ? errors?.roulette_options
                                  : undefined
                            }
                          />
                        </div>
                        <InfoBanner
                          filled
                          message="Total percentage chance including wheel slots and the chance to win nothing MUST equal 100%."
                        />
                      </div>
                    </div>
                  </div>
                </Tab>
                <Tab
                  title={
                    <div className="flex items-center space-x-2">
                      {errors.styling && (
                        <AiFillInfoCircle size={18} color="red" />
                      )}
                      <span>Styling</span>
                    </div>
                  }
                  key={"styling"}
                >
                  <div className="flex flex-col gap-5">
                    <div>
                      <div className="flex w-full justify-between pb-5">
                        <h1 className="text-base font-medium">
                          Roulette color
                        </h1>
                        <Link
                          type="button"
                          className="cursor-pointer text-sm text-[#2C6ECB]"
                          onClick={() => {
                            void setFieldValue(
                              "styling.roulette_color.primary_color",
                              store?.primary_color ?? DEFAULT_COLORS.primary,
                            );
                            void setFieldValue(
                              "styling.roulette_color.primary_text_color",
                              DEFAULT_COLORS.secondary,
                            );
                            void setFieldValue(
                              "styling.roulette_color.secondary_color",
                              DEFAULT_COLORS.secondary,
                            );
                            void setFieldValue(
                              "styling.roulette_color.secondary_text_color",
                              DEFAULT_COLORS.secondary_text,
                            );
                          }}
                        >
                          Reset
                        </Link>
                      </div>

                      <div className="flex flex-col gap-5">
                        <div className="flex flex-col items-center gap-2 md:flex-row">
                          <Input
                            label="Primary Color"
                            placeholder="Primary color hex"
                            name="styling.roulette_color.primary_color"
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={
                              values?.styling?.roulette_color?.primary_color
                            }
                            errorMessage={
                              touched.styling?.roulette_color?.primary_color &&
                              errors.styling?.roulette_color?.primary_color
                                ? errors.styling?.roulette_color?.primary_color
                                : undefined
                            }
                            endContent={
                              <PopoverPicker
                                isIconOnly
                                buttonClass="max-w-[1.5rem] max-h-[1.5rem] min-w-[1.5rem] rounded-sm"
                                aria-label="Primary color"
                                colorHex={
                                  values?.styling?.roulette_color?.primary_color
                                }
                                setColorHex={(color: string) => {
                                  void setFieldValue(
                                    "styling.roulette_color.primary_color",
                                    color,
                                  );
                                }}
                              />
                            }
                          />
                          <Input
                            label="Primary Text Color"
                            name="styling.roulette_color.primary_text_color"
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={
                              values?.styling?.roulette_color
                                ?.primary_text_color
                            }
                            placeholder="Primary text color hex"
                            errorMessage={
                              touched.styling?.roulette_color
                                ?.primary_text_color &&
                              errors.styling?.roulette_color?.primary_text_color
                                ? errors.styling?.roulette_color
                                    ?.primary_text_color
                                : undefined
                            }
                            endContent={
                              <PopoverPicker
                                isIconOnly
                                buttonClass="max-w-[1.5rem] max-h-[1.5rem] min-w-[1.5rem] rounded-sm"
                                aria-label="primary text color"
                                colorHex={
                                  values?.styling?.roulette_color
                                    ?.primary_text_color
                                }
                                setColorHex={(color: string) => {
                                  void setFieldValue(
                                    "styling.roulette_color.primary_text_color",
                                    color,
                                  );
                                }}
                              />
                            }
                          />
                        </div>
                        <div className="flex flex-col items-center gap-2 md:flex-row">
                          <Input
                            label="Secondary Color"
                            placeholder="Secondary color hex"
                            name="styling.roulette_color.secondary_color"
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={
                              values?.styling?.roulette_color?.secondary_color
                            }
                            errorMessage={
                              touched.styling?.roulette_color
                                ?.secondary_color &&
                              errors.styling?.roulette_color?.secondary_color
                                ? errors.styling?.roulette_color
                                    ?.secondary_color
                                : undefined
                            }
                            endContent={
                              <PopoverPicker
                                isIconOnly
                                buttonClass="max-w-[1.5rem] max-h-[1.5rem] min-w-[1.5rem] rounded-sm"
                                aria-label="secondary color"
                                colorHex={
                                  values?.styling?.roulette_color
                                    ?.secondary_color
                                }
                                setColorHex={(color: string) => {
                                  void setFieldValue(
                                    "styling.roulette_color.secondary_color",
                                    color,
                                  );
                                }}
                              />
                            }
                          />
                          <Input
                            label="Secondary Text Color"
                            placeholder="Secondary text color hex"
                            name="styling.roulette_color.secondary_text_color"
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={
                              values?.styling?.roulette_color
                                ?.secondary_text_color
                            }
                            errorMessage={
                              touched.styling?.roulette_color
                                ?.secondary_text_color &&
                              errors.styling?.roulette_color
                                ?.secondary_text_color
                                ? errors.styling?.roulette_color
                                    ?.secondary_text_color
                                : undefined
                            }
                            endContent={
                              <PopoverPicker
                                isIconOnly
                                buttonClass="max-w-[1.5rem] max-h-[1.5rem] min-w-[1.5rem] rounded-sm"
                                aria-label="popover text secondary_color"
                                colorHex={
                                  values?.styling?.roulette_color
                                    ?.secondary_text_color
                                }
                                setColorHex={(color: string) => {
                                  void setFieldValue(
                                    "styling.roulette_color.secondary_text_color",
                                    color,
                                  );
                                }}
                              />
                            }
                          />
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="flex w-full justify-between pb-5">
                        <h1 className="text-base font-medium">Button color</h1>
                        <Link
                          type="button"
                          className="cursor-pointer text-sm text-[#2C6ECB]"
                          onClick={() => {
                            void setFieldValue(
                              "styling.button_color.background_color",
                              store?.primary_color ?? DEFAULT_COLORS.primary,
                            );
                            void setFieldValue(
                              "styling.button_color.text_color",
                              DEFAULT_COLORS.secondary,
                            );
                          }}
                        >
                          Reset
                        </Link>
                      </div>

                      <div className="flex flex-col gap-4">
                        <div className="flex flex-col items-center gap-2 md:flex-row">
                          <Input
                            label="Background Color"
                            name="styling.button_color.background_color"
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={
                              values?.styling?.button_color?.background_color
                            }
                            errorMessage={
                              touched.styling?.button_color?.background_color &&
                              errors.styling?.button_color?.background_color
                                ? errors.styling?.button_color?.background_color
                                : undefined
                            }
                            endContent={
                              <PopoverPicker
                                isIconOnly
                                buttonClass="max-w-[1.5rem] max-h-[1.5rem] min-w-[1.5rem] rounded-sm"
                                aria-label="button background_color"
                                colorHex={
                                  values?.styling?.button_color
                                    ?.background_color
                                }
                                setColorHex={(color: string) => {
                                  void setFieldValue(
                                    "styling.button_color.background_color",
                                    color,
                                  );
                                }}
                              />
                            }
                            placeholder="Background color hex"
                          />
                          <Input
                            label="Text"
                            name="styling.button_color.text_color"
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={values?.styling?.button_color?.text_color}
                            placeholder="Text color hex"
                            errorMessage={
                              touched.styling?.button_color?.text_color &&
                              errors.styling?.button_color?.text_color
                                ? errors.styling?.button_color?.text_color
                                : undefined
                            }
                            endContent={
                              <PopoverPicker
                                isIconOnly
                                buttonClass="max-w-[1.5rem] max-h-[1.5rem] min-w-[1.5rem] rounded-sm"
                                aria-label="button text color"
                                colorHex={
                                  values?.styling?.button_color?.text_color
                                }
                                setColorHex={(color: string) => {
                                  void setFieldValue(
                                    "styling.button_color.text_color",
                                    color,
                                  );
                                }}
                              />
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </Tab>
              </Tabs>
            </div>

            <div className="pt-4">
              <Button
                type="submit"
                isLoading={updateStore.isPending}
                isDisabled={updateStore.isPending || !updateRewardsPermissions}
              >
                Save
              </Button>
            </div>
          </Accordion>
          <Modal
            onOpen={previewController.openModal}
            isOpen={previewController.isOpen}
            onOpenChange={previewController.onOpenChange}
            onClose={previewController.closeModal}
            size="full"
            showDivider={false}
            baseClass="overflow-y-auto"
            showSuccessButton={false}
            showOpenButton={false}
            showModalFooter={false}
          >
            <div className="relative flex flex-col items-center justify-center">
              <div className="relative h-full min-w-max">
                <RoulettePreview
                  segments={[
                    "20 points",
                    "30 points",
                    "30 points",
                    "10 points",
                    "30 points",
                    "10 points",
                  ]}
                  amountSpent={values.minimum_amount_in_cents}
                  primaryColor={values?.styling?.roulette_color.primary_color}
                  secondaryColor={
                    values?.styling?.roulette_color.secondary_color
                  }
                  terminology={store?.rewards?.terminology}
                  primaryTextColor={
                    values?.styling?.roulette_color.primary_text_color
                  }
                  secondaryTextColor={
                    values?.styling?.roulette_color.secondary_text_color
                  }
                  buttonColor={values?.styling?.button_color.background_color}
                  buttonTextColor={values?.styling?.button_color.text_color}
                  size={150}
                />
              </div>
            </div>
          </Modal>
        </Form>
      )}
    </Formik>
  );
};

export default RouletteSettings;
