import { Divider, Link } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import Image from "next/image";
import type { FC } from "react";
import { useEffect, useState } from "react";

import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import Checkbox from "@/components/v2/Checkbox";
import Input from "@/components/v2/Input";
import Logo from "@/components/v2/Logo";
import Modal from "@/components/v2/Modal";
import TextArea from "@/components/v2/TextArea";
import { STREAK_PUSH_NOTIFICATIONS_TiTLE_DESCS } from "@/config/constants";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { StreakNotifications } from "@/types/Notification";
import { getFromLocalStorage } from "@/utils";
import { StreakNotificationsSchema } from "@/validations";
import AiButton from "@/components/AiButton";
import AiModal from "@/components/AiModal";

const streakPushNotificationsInitialState = {
  start: {
    active: false,
    title: "",
    body: "",
  },
  reminder: {
    active: false,
    title: "",
    body: "",
  },
  complete: {
    active: false,
    title: "",
    body: "",
  },
};
type ModalData = {
  key: string;
  value: string;
};

const StreakPushNotifications: FC = () => {
  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const aiGeneratorModalController = useModal<ModalData>();
  const [streakPushNotifications, setStreakPushNotifications] = useState(
    streakPushNotificationsInitialState,
  );

  const toast = useToast();
  const streakPreviewModal = useModal<{
    title: string;
    body: string;
    headerTitle: string;
  }>();
  const { hasPermission } = usePermissions(user);

  const updateStreakNotificationsPermissions = hasPermission(
    "streakNotifications:update",
  );
  const submitStreakPushNotifications = (
    values: typeof streakPushNotifications,
    helpers: FormikHelpers<typeof streakPushNotifications>,
  ) => {
    if (!updateStreakNotificationsPermissions) {
      toast.error("Insufficient permission to update streak notifications");
      return;
    }

    updateStore.mutate(
      {
        streak: {
          notifications: {
            start: values.start,
            reminder: values.reminder,
            complete: values.complete,
          },
        },
      },
      {
        onSuccess: () => {
          toast.success("Streak push notifications settings saved");
          helpers.resetForm({ values });
        },
        onSettled: () => {
          helpers.setSubmitting(false);
        },
      },
    );
  };

  useEffect(() => {
    if (store?.streak?.notifications) {
      setStreakPushNotifications((prev) => ({
        ...prev,
        ...store.streak.notifications,
      }));
    }
  }, [store?.streak?.notifications]);

  if (!store?.features_flag?.streak) {
    return null;
  }

  return (
    <div>
      <Formik
        initialValues={streakPushNotifications}
        onSubmit={submitStreakPushNotifications}
        validateOnChange={true}
        validationSchema={StreakNotificationsSchema}
        enableReinitialize
      >
        {({
          isSubmitting,
          values,
          touched,
          errors,
          handleChange,
          setFieldValue,
          handleBlur,
          dirty,
        }) => (
          <div className="bg-white sm:p-0">
            <Accordion
              className="border-1 border-pd-gray-300"
              title={"Streaks notifications"}
              showOpenAccordion={false}
              data-cy={"streak_push_notifications"}
            >
              <Form>
                <div className="flex flex-col gap-4">
                  <p className="pt-2 text-sm">
                    Notify your customers about their streaks with push
                    notifications.
                  </p>
                  {Object.keys(streakPushNotificationsInitialState).map(
                    (key, index) => (
                      <div className="flex flex-col gap-4" key={index} id={key}>
                        <div key={key} id={key} className="w-full">
                          <div>
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-1 pb-1 sm:items-center">
                                <Checkbox
                                  isDisabled={
                                    !updateStreakNotificationsPermissions
                                  }
                                  defaultSelected={
                                    values[key as keyof StreakNotifications]
                                      ?.active
                                  }
                                  onChange={handleChange}
                                  name={`${key}.active`}
                                  id={`${key}.active`}
                                  data-cy={`${key}_active`}
                                />
                                <h1 className="font-medium">
                                  {
                                    STREAK_PUSH_NOTIFICATIONS_TiTLE_DESCS[
                                      key as keyof StreakNotifications
                                    ].title
                                  }
                                </h1>
                              </div>
                              <Link
                                onClick={() => {
                                  streakPreviewModal.openModal({
                                    title: String(
                                      values[key as keyof StreakNotifications]
                                        ?.title,
                                    ),
                                    body: String(
                                      values[key as keyof StreakNotifications]
                                        ?.body,
                                    ),
                                    headerTitle: String(
                                      STREAK_PUSH_NOTIFICATIONS_TiTLE_DESCS[
                                        key as keyof StreakNotifications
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
                                STREAK_PUSH_NOTIFICATIONS_TiTLE_DESCS[
                                  key as keyof StreakNotifications
                                ].description
                              }
                            </p>
                          </div>
                          <div className="flex w-full flex-col gap-10 pl-8 md:flex-row">
                            <div className="flex w-full flex-col gap-2">
                              <h3>Message</h3>
                              <div className=" pb-2 pt-6 flex flex-col items-center gap-4 md:flex-row">
                                <Input
                                  type="text"
                                  name={`${key}.title`}
                                  id={`${key}.title`}
                                  dataCyKey={`input_${key}_title`}
                                  startContent={
                                    <p className="text-pd-gray-400">Subject:</p>
                                  }
                                  isDisabled={
                                    !updateStreakNotificationsPermissions
                                  }
                                  value={String(
                                    values[key as keyof StreakNotifications]
                                      ?.title,
                                  )}
                                  onChange={handleChange}
                                  onBlur={handleBlur}
                                  errorMessage={
                                    touched[key as keyof StreakNotifications]
                                      ?.title &&
                                    errors[key as keyof StreakNotifications]
                                      ?.title
                                  }
                                  showCharCountIndicator
                                  maxLength={48}
                                  endContent={
                                    <AiButton
                                      onClick={() =>
                                        aiGeneratorModalController.openModal({
                                          key: key as keyof StreakNotifications,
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
                                    !updateStreakNotificationsPermissions
                                  }
                                  value={String(
                                    values[key as keyof StreakNotifications]
                                      ?.body,
                                  )}
                                  onChange={handleChange}
                                  onBlur={handleBlur}
                                  errorMessage={
                                    touched[key as keyof StreakNotifications]
                                      ?.body &&
                                    errors[key as keyof StreakNotifications]
                                      ?.body
                                  }
                                />
                                <AiButton
                                  title="Generate"
                                  onClick={() =>
                                    aiGeneratorModalController.openModal({
                                      key: key as keyof StreakNotifications,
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
                        !updateStreakNotificationsPermissions
                      }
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

      <Modal
        onOpen={streakPreviewModal.openModal}
        isOpen={streakPreviewModal.isOpen}
        onOpenChange={streakPreviewModal.onOpenChange}
        onClose={streakPreviewModal.closeModal}
        size="full"
        headerClass="text-2xl text-center py-6"
        title={`${streakPreviewModal.modalData?.headerTitle ?? ""}`}
        baseClass="overflow-y-auto"
        showSuccessButton={false}
        showOpenButton={false}
        showModalFooter={false}
      >
        <div className="relative flex flex-col items-center justify-center">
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
                    {streakPreviewModal.modalData?.title}
                  </h1>
                  <p className="text-[0.6rem]">
                    {streakPreviewModal.modalData?.body}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default StreakPushNotifications;
