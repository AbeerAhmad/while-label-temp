import { Divider, Link } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import Image from "next/image";
import type { FC } from "react";
import React, { useEffect, useState } from "react";

import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import Checkbox from "@/components/v2/Checkbox";
import Chip from "@/components/v2/Chip";
import Input from "@/components/v2/Input";
import Logo from "@/components/v2/Logo";
import Modal from "@/components/v2/Modal";
import TextArea from "@/components/v2/TextArea";
import {
  ADVANCE_NOTIFICATION_PREVIEW,
  ADVANCE_PUSH_NOTIFICATIONS_TiTLE_DESCS,
  DEFAULT_ADVANCE_PUSH_NOTIFICATIONS_TEXT,
} from "@/config/constants";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { EventMarketingsNotifications, User } from "@/types";
import { getFromLocalStorage } from "@/utils";
import { AdvanceNotificationsSchema } from "@/validations";
import AiButton from "@/components/AiButton";
import AiModal from "@/components/AiModal";

type AdvanceNotificationsPreviewType = {
  firstTrigger: string;
  firstTimer: string;
  secondTrigger: string;
  secondTimer: string;
};

const advancePushNotificationsInitialState = {
  notification_abandoned_cart: {
    active: false,
    title: "",
    body: "",
  },
  notification_lapsed_purchasers: {
    active: false,
    title: "",
    body: "",
  },
  notification_signup_no_order: {
    active: false,
    title: "",
    body: "",
  },
};
type ModalData = {
  key: string;
  value: string;
};

const AdvancePushNotifications: FC = () => {
  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const [advancePushNotifications, setAdvancePushNotifications] =
    useState<EventMarketingsNotifications>(
      advancePushNotificationsInitialState,
    );

  const toast = useToast();
  const marketingEventInfoController = useModal<{
    preview: AdvanceNotificationsPreviewType[];
    title: string;
    body: string;
    headerTitle: string;
  }>();
  const { hasPermission } = usePermissions(user);

  const updateAdvanceNotificationsPermissions = hasPermission(
    "advanceNotifications:update",
  );
  const aiGeneratorModalController = useModal<ModalData>();
  const submitAdvancePushNotifications = (
    values: typeof advancePushNotifications,
    helpers: FormikHelpers<typeof advancePushNotifications>,
  ) => {
    if (!updateAdvanceNotificationsPermissions) {
      toast.error("Insufficient permission to update advance notifications");
      return;
    }
    const payload: EventMarketingsNotifications = {
      notification_abandoned_cart: values.notification_abandoned_cart,
      notification_lapsed_purchasers: values.notification_lapsed_purchasers,
      notification_signup_no_order: values.notification_signup_no_order,
    };
    updateStore.mutate(
      { marketing_events: payload },
      {
        onSuccess: () => {
          toast.success("Advanced push notifications setting saved");
          helpers.resetForm({ values });
        },
        onSettled: () => {
          helpers.setSubmitting(false);
        },
      },
    );
  };

  useEffect(() => {
    setAdvancePushNotifications({
      ...DEFAULT_ADVANCE_PUSH_NOTIFICATIONS_TEXT,
      ...store?.marketing_events,
    } as EventMarketingsNotifications);
  }, [store]);

  return (
    <div>
      {store?.features_flag?.marketing_events && (
        <Formik
          initialValues={advancePushNotifications}
          onSubmit={submitAdvancePushNotifications}
          validateOnChange={true}
          validationSchema={AdvanceNotificationsSchema}
          enableReinitialize
        >
          {({
            isSubmitting,
            values,
            touched,
            errors,
            handleChange,
            handleBlur,
            setFieldValue,
            dirty,
          }) => (
            <div className="bg-white sm:p-0">
              <Accordion
                className="border-1 border-pd-gray-300"
                title={"Advanced push notifications"}
                showOpenAccordion={false}
                data-cy={"advanced_push_notifications"}
              >
                <Form>
                  <div className="flex flex-col gap-4">
                    <p className="pt-2 text-sm">
                      Send more push notifications to your customers to drive
                      growth.
                    </p>
                    {Object.keys(advancePushNotificationsInitialState).map(
                      (key, index) => (
                        <div
                          className="flex flex-col gap-4"
                          key={index}
                          id={key}
                        >
                          <div key={key} id={key} className="w-full">
                            <div>
                              <div className="flex items-start justify-between">
                                <div className="flex items-start gap-1 pb-1 sm:items-center">
                                  <Checkbox
                                    isDisabled={
                                      !updateAdvanceNotificationsPermissions
                                    }
                                    defaultSelected={
                                      values[
                                        key as keyof EventMarketingsNotifications
                                      ]?.active
                                    }
                                    onChange={handleChange}
                                    name={`${key}.active`}
                                    id={`${key}.active`}
                                    data-cy={`${key}_active`}
                                  />
                                  <h1 className="font-medium">
                                    {
                                      ADVANCE_PUSH_NOTIFICATIONS_TiTLE_DESCS[
                                        key as keyof EventMarketingsNotifications
                                      ].title
                                    }
                                  </h1>
                                </div>
                                <Link
                                  onClick={() => {
                                    marketingEventInfoController.openModal({
                                      preview:
                                        ADVANCE_NOTIFICATION_PREVIEW[
                                          key as keyof EventMarketingsNotifications
                                        ],
                                      title: String(
                                        values[
                                          key as keyof EventMarketingsNotifications
                                        ]?.title,
                                      ),
                                      body: String(
                                        values[
                                          key as keyof EventMarketingsNotifications
                                        ]?.body,
                                      ),
                                      headerTitle: String(
                                        ADVANCE_PUSH_NOTIFICATIONS_TiTLE_DESCS[
                                          key as keyof EventMarketingsNotifications
                                        ].title,
                                      ),
                                    });
                                  }}
                                  className="text-sm text-[#2C6ECB]"
                                >
                                  Preview
                                </Link>
                              </div>
                              <p className="pb-2 pl-8 text-sm font-light text-pd-gray-550">
                                {
                                  ADVANCE_PUSH_NOTIFICATIONS_TiTLE_DESCS[
                                    key as keyof EventMarketingsNotifications
                                  ].description
                                }
                              </p>
                            </div>
                            <div className=" flex w-full flex-col gap-10 pl-8 md:flex-row">
                              <div className="flex w-full flex-col gap-2">
                                <h3>Message</h3>
                                <div className=" pb-2 pt-6 flex flex-col items-center gap-4 md:flex-row">
                                  <Input
                                    type="text"
                                    name={`${key}.title`}
                                    id={`${key}.title`}
                                    dataCyKey={`input_${key}_title`}
                                    startContent={
                                      <p className="text-pd-gray-400">
                                        Subject:
                                      </p>
                                    }
                                    isDisabled={
                                      !updateAdvanceNotificationsPermissions
                                    }
                                    value={String(
                                      values[
                                        key as keyof EventMarketingsNotifications
                                      ]?.title,
                                    )}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    errorMessage={
                                      touched[
                                        key as keyof EventMarketingsNotifications
                                      ]?.title &&
                                      errors[
                                        key as keyof EventMarketingsNotifications
                                      ]?.title
                                        ? errors[
                                            key as keyof EventMarketingsNotifications
                                          ]?.title
                                        : ""
                                    }
                                    showCharCountIndicator
                                    maxLength={48}
                                    endContent={
                                      <AiButton
                                        onClick={() =>
                                          aiGeneratorModalController.openModal({
                                            key: key as keyof EventMarketingsNotifications,
                                            value: "title",
                                          })
                                        }
                                        className="max-w-fit p-0 min-w-12 min-h-4 h-8"
                                      />
                                    }
                                  />
                                </div>
                                <div className=" pt-4 relative w-full">
                                  <TextArea
                                    type="text"
                                    name={`${key}.body`}
                                    id={`${key}.body`}
                                    dataCyKey={`${key}_body`}
                                    isDisabled={
                                      !updateAdvanceNotificationsPermissions
                                    }
                                    value={String(
                                      values[
                                        key as keyof EventMarketingsNotifications
                                      ]?.body,
                                    )}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    errorMessage={
                                      touched[
                                        key as keyof EventMarketingsNotifications
                                      ]?.body &&
                                      errors[
                                        key as keyof EventMarketingsNotifications
                                      ]?.body
                                        ? errors[
                                            key as keyof EventMarketingsNotifications
                                          ]?.body
                                        : ""
                                    }
                                  />
                                  <AiButton
                                    title="Generate"
                                    onClick={() =>
                                      aiGeneratorModalController.openModal({
                                        key: key as keyof EventMarketingsNotifications,
                                        value: "body",
                                      })
                                    }
                                    className="ml-3 mb-3 p-2 absolute top-28"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                          <Divider />
                        </div>
                      ),
                    )}
                    <div className="flex w-full flex-row-reverse">
                      <Button
                        type="submit"
                        radius="sm"
                        color="primary"
                        isLoading={isSubmitting}
                        isDisabled={
                          isSubmitting ||
                          !dirty ||
                          !updateAdvanceNotificationsPermissions
                        }
                        data-cy={"save_advanced_push_notifications"}
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                </Form>
              </Accordion>
              {aiGeneratorModalController.isOpen && (
                <AiModal
                  controller={aiGeneratorModalController}
                  onPromptChange={(generatedText: string) => {
                    if (aiGeneratorModalController.modalData) {
                      setFieldValue(
                        `${aiGeneratorModalController.modalData.key}.${aiGeneratorModalController.modalData.value}`,
                        generatedText,
                      );
                    }
                  }}
                />
              )}
            </div>
          )}
        </Formik>
      )}
      {store?.features_flag?.marketing_events && (
        <Modal
          onOpen={marketingEventInfoController.openModal}
          isOpen={marketingEventInfoController.isOpen}
          onOpenChange={marketingEventInfoController.onOpenChange}
          onClose={marketingEventInfoController.closeModal}
          size="full"
          headerClass="text-2xl text-center py-6"
          title={`${
            marketingEventInfoController.modalData?.headerTitle ?? ""
          } - Automation Flow`}
          baseClass="overflow-y-auto"
          showSuccessButton={false}
          showOpenButton={false}
          showModalFooter={false}
        >
          <div className="relative flex flex-col items-center justify-center">
            {marketingEventInfoController.modalData?.preview.map(
              (data, index: number) => {
                return (
                  <div key={index}>
                    {index > 0 && (
                      <Divider className="block max-w-xs md:hidden" />
                    )}
                    <div className="flex flex-col items-center justify-center gap-2 py-4 md:flex-row">
                      <div className="flex max-w-72 flex-col gap-3 rounded-md border border-pd-gray-350 p-6">
                        <Chip className="bg-[#AEE9D1]">Trigger</Chip>
                        <p>{data?.firstTrigger ?? ""}</p>
                      </div>
                      <div className="h-4 w-12 pb-6 pt-3 md:py-0">
                        <Image
                          src={"/svg/arrow-1.svg"}
                          width={40}
                          height={40}
                          alt="arrow"
                          className="rotate-90 md:rotate-0"
                        />
                      </div>
                      <div>
                        <Button isDisabled color="default">
                          {data?.firstTimer ?? ""}
                        </Button>
                      </div>
                      <div className="h-4 w-12 pb-6 pt-3 md:py-0">
                        <Image
                          src={"/svg/arrow-1.svg"}
                          width={40}
                          height={40}
                          alt="arrow"
                          className="rotate-90 md:rotate-0"
                        />
                      </div>
                      <div className="flex max-w-72 flex-col gap-3 rounded-md border border-pd-gray-350 p-6">
                        <Chip className="bg-[#AEE9D1]">Action</Chip>
                        <p>{data?.secondTrigger ?? ""}</p>
                      </div>
                      <div className="h-4 w-12 pb-6 pt-3 md:py-0">
                        <Image
                          src={"/svg/arrow-1.svg"}
                          width={40}
                          height={40}
                          alt="arrow"
                          className=" rotate-90 md:rotate-0"
                        />
                      </div>
                      <div>
                        <Button isDisabled color="default">
                          {data?.secondTimer ?? ""}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              },
            )}

            <div className="relative">
              <Image
                src={"/event-marketing.png"}
                width={350}
                height={350}
                alt="iphone-frame"
                className="object-contain"
              />
              <div className="absolute bottom-[8.7rem] left-[3.4rem]">
                <div className="flex h-16 items-center gap-2">
                  <div>
                    <Logo height={35} width={35} />
                  </div>
                  <div className="flex max-h-16 max-w-44 flex-col">
                    <h1 className="text-xs font-medium">
                      {marketingEventInfoController.modalData?.title}
                    </h1>
                    <p className="text-[0.6rem]">
                      {marketingEventInfoController.modalData?.body}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AdvancePushNotifications;
