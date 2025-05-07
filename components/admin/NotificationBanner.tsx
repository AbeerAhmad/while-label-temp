import "react-datepicker/dist/react-datepicker.css";

import { Form, Formik, FormikHelpers } from "formik";
import { useRouter } from "next/router";
import React, { FC, useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import * as Yup from "yup";

import { Notification_BANNER_TYPES } from "@/config/constants";
import { useAdminUpdateStore } from "@/hooks/mutations/admin/store/useAdminStoreMutation";
import useGetAdminStore from "@/hooks/queries/admin/store/useGetAdminStore";
import useModal from "@/hooks/v2/useModal";
import useToast from "@/hooks/v2/useToast";

import sessionConfig from "../../config/session";
import { User } from "../../types";
import { NotificationBannerType } from "../../types/Store";
import { getErrorMessage, getFromLocalStorage } from "../../utils";
import CustomDateInput from "../CustomDateInput";
import Button from "../v2/Button";
import Checkbox from "../v2/Checkbox";
import InfoBanner from "../v2/InfoBanner";
import Input from "../v2/Input";
import Modal from "../v2/Modal";
import Select from "../v2/Select";
import TextArea from "../v2/TextArea";
import NotificationBannerInfo from "./NotificationBannerInfo";

const stringValidator = Yup.string().when("is_editing", {
  is: true,
  then: Yup.string().optional(),
  otherwise: Yup.string().required(),
});

const notificationValidationSchema = Yup.object().shape({
  is_editing: Yup.boolean().default(false),
  never_expire: Yup.boolean().default(true),
  title: stringValidator,
  body: stringValidator,
  type: Yup.string().oneOf(Notification_BANNER_TYPES).default("default"),
  expires_at: Yup.string().when("never_expire", {
    is: false,
    then: Yup.string().required(),
    otherwise: Yup.string().nullable().optional(),
  }),
  button_text: Yup.string().optional(),
  button_link: Yup.string().when("button_text", {
    is: (exists: any) => !!exists,
    then: Yup.string().required(
      "Button link cannot be empty when button text is set.",
    ),
    otherwise: Yup.string().optional(),
  }),
});

const NotificationBannerAdmin: FC = () => {
  const [initialData, setInitialData] = useState({
    title: "",
    body: "",
    expires_at: null as Date | string | number | null,
    type: "default",
    button_text: "",
    button_link: "",
    never_expire: true,
    is_editing: false,
  });

  const router = useRouter();

  const createNotificationController = useModal();
  const { data: store } = useGetAdminStore(
    (router.query.store_id as string) ?? "",
  );

  const updateAdminStore = useAdminUpdateStore(store?.store_id ?? "");

  const toast = useToast();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const [notification, setNotification] = useState<NotificationBannerType>();

  useEffect(() => {
    if (
      store?.notification_banner &&
      typeof store?.notification_banner === "object" &&
      Object.entries(store?.notification_banner).length > 0
    ) {
      const { notification_banner } = store;
      setNotification(notification_banner);
    }
  }, [store]);

  useEffect(() => {
    setInitialData({
      title: notification?.title ?? "",
      body: notification?.body ?? "",
      button_link: notification?.button?.link ?? "",
      button_text: notification?.button?.title ?? "",
      expires_at: notification?.expires_at ?? null,
      type: notification?.type ?? "default",
      is_editing: true,
      never_expire: notification?.expires_at ? false : true,
    });
  }, [notification]);

  const submit = (
    payload: typeof initialData,
    helpers: FormikHelpers<typeof initialData>,
  ) => {
    helpers.setSubmitting(true);
    try {
      const notification_banner = {
        title: payload.title,
        body: payload.body,
        ...(payload.button_text &&
          payload.button_link && {
            button: {
              title: payload.button_text,
              link: payload.button_link,
            },
          }),
        type: payload?.type ?? "default",
        expires_at: payload.never_expire ? null : payload.expires_at,
        updated_at: new Date(),
        updated_by: user?.user_id,
        visible: notification ? notification.visible : true,
      };
      updateAdminStore.mutate(
        {
          notification_banner,
        },
        {
          onSuccess: (data) => {
            setNotification(data?.notification_banner);
            createNotificationController.closeModal();
            toast.success(
              `Notification banner ${
                notification ? "updated" : "created"
              } successfully`,
            );
          },
          onSettled: () => {
            helpers.setSubmitting(false);
          },
        },
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div>
      <div className="">
        <div className="flex flex-col gap-3 px-5">
          <span className="text-xl font-semibold">Banner announcement</span>
          <span className="">
            Create banner announcements for Merchants on the fly
          </span>
        </div>

        {!notification && (
          <div className="mt-5 px-5">
            <Button
              onClick={() => {
                createNotificationController.openModal();
              }}
            >
              <span>Create</span>
            </Button>
          </div>
        )}
      </div>

      {notification && (
        <div>
          <NotificationBannerInfo
            modalController={createNotificationController}
            setNotification={setNotification}
            notification={notification}
          />
        </div>
      )}

      <Formik
        initialValues={initialData}
        validationSchema={notificationValidationSchema}
        onSubmit={submit}
        enableReinitialize
        validateOnChange
      >
        {({
          values,
          touched,
          errors,
          setFieldValue,
          handleChange,
          handleBlur,
          isSubmitting,
          handleSubmit,
        }) => (
          <Modal
            onOpen={createNotificationController.openModal}
            isOpen={createNotificationController.isOpen}
            onOpenChange={createNotificationController.onOpenChange}
            onClose={createNotificationController.closeModal}
            scrollBehavior="inside"
            size="4xl"
            showOpenButton={false}
            successButtonLoader={isSubmitting}
            handleSubmit={handleSubmit}
            title={
              notification
                ? "Edit banner announcement"
                : "Create banner announcement"
            }
          >
            <Form className="flex flex-col gap-4">
              <div>
                <Input
                  name="title"
                  label="Title"
                  placeholder="Enter title here..."
                  value={values.title}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.title && errors.title ? errors.title : null
                  }
                />
              </div>

              <div>
                <TextArea
                  name="body"
                  label="Message"
                  placeholder="Enter message here..."
                  value={values.body}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.body && errors.body ? errors.body : null
                  }
                />
              </div>

              <div>
                <Input
                  name="button_text"
                  label="Button text (optional)"
                  placeholder="Enter button title here..."
                  value={values.button_text}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.button_text && errors.button_text
                      ? errors.button_text
                      : null
                  }
                />
              </div>
              <div>
                <Select
                  disallowEmptySelection
                  listboxClass="capitalize"
                  label="Type"
                  innerWrapperClass="capitalize"
                  onChange={(e) => setFieldValue("type", e.target.value)}
                  selectedKeys={[values?.type]}
                  defaultSelectedKeys={[values?.type ?? "default"]}
                  data={Notification_BANNER_TYPES.map((value) => ({
                    key: value,
                    label: value,
                    value: value,
                  }))}
                />
              </div>
              <div className="flex flex-col gap-2">
                <InfoBanner
                  filled
                  message={
                    <div className="flex flex-col break-words text-sm">
                      <p>
                        For public URLs, use the full path including the
                        protocol (e.g., https://www.google.com).
                      </p>
                      <p>
                        For internal dashboard URLs, use the relative path
                        (e.g., /dashboard/push-notification).
                      </p>
                    </div>
                  }
                />
                <Input
                  name="button_link"
                  label="Button link (optional)"
                  placeholder="Enter button link"
                  value={values.button_link}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.button_link && errors.button_link
                      ? errors.button_link
                      : null
                  }
                />
              </div>

              <Checkbox
                isSelected={values.never_expire}
                onValueChange={(value) => {
                  void setFieldValue("never_expire", value);
                }}
              >
                Never expire
              </Checkbox>

              {!values.never_expire && (
                <div>
                  <div>
                    <span className="mb-3.5 text-base">Expiry date</span>
                  </div>
                  <div
                    className={`relative min-h-[36px] w-full rounded-lg border
                      ${
                        touched.expires_at && errors.expires_at
                          ? "border-pd-danger-500"
                          : "border-[#AEB4B9]"
                      }`}
                  >
                    <DatePicker
                      placeholderText="Expiry date"
                      selected={
                        values.expires_at ? new Date(values.expires_at) : null
                      }
                      customInput={<CustomDateInput />}
                      onChange={(date) =>
                        setFieldValue(
                          "expires_at",
                          new Date(date as Date).getTime(),
                        )
                      }
                      minDate={new Date()}
                      wrapperClassName="w-full"
                    />
                    {touched.expires_at && errors.expires_at ? (
                      <div className="text-xs text-pd-danger-500">
                        {touched.expires_at && errors.expires_at}
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
            </Form>
          </Modal>
        )}
      </Formik>
    </div>
  );
};

export default NotificationBannerAdmin;
