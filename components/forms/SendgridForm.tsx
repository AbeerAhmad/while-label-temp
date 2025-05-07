import { QueryClient } from "@tanstack/react-query";
import { Formik, FormikHelpers } from "formik";
import React, { FC } from "react";

import Sentry from "@/lib/sentry";

import { US_STATES } from "../../config/constants";
import sessionConfig from "../../config/session";
import serverApi from "../../lib/apiInstances/serverApi";
import { Store, ToastHook } from "../../types";
import { ModalHook } from "../../types/UseModal";
import { clearUndefinedAndNull } from "../../utils";
import { SendGridSenderSchema } from "../../validations";
import FilterableSelect from "../v2/FilterableSelect";
import Input from "../v2/Input";
import Modal from "../v2/Modal";

type SendGridSenderType = {
  nickname: string;
  from_email: string;
  from_name: string;
  reply_to: string;
  reply_to_name: string;
  address: string;
  address2: string;
  state: string;
  city: string;
  country: string;
  zip: string;
};

type Props = {
  store: Store;
  queryClient: QueryClient;
  toast: ToastHook;
  setStore: (value: React.SetStateAction<Store | undefined>) => void;
  configController: ModalHook;
  openAlertModal: () => void;
};

const initialData: SendGridSenderType = {
  nickname: "",
  from_email: "",
  from_name: "",
  reply_to: "",
  reply_to_name: "",
  address: "",
  address2: "",
  state: "",
  city: "",
  country: "United states",
  zip: "",
};

const SendGridSenderForm: FC<Props> = ({
  store,
  setStore,
  queryClient,
  toast,
  openAlertModal,
  configController,
}) => {
  const submit = async (
    payload: SendGridSenderType,
    helpers: FormikHelpers<SendGridSenderType>,
  ) => {
    try {
      helpers.setSubmitting(true);
      const { data } = await serverApi.post(
        `/stores/${String(store.store_id)}/sendgrid-connect`,
        { ...clearUndefinedAndNull<SendGridSenderType>(payload) },
      );

      if (data?.store) {
        localStorage.setItem(sessionConfig.store, JSON.stringify(data.store));
        setStore(data.store as Store);
        queryClient.setQueryData(["store", data?.store?.store_id], data.store);
      }
      toast.success("Sendgrid successfully integrated");
      configController.closeModal();
      openAlertModal();
    } catch (err) {
      Sentry.captureException(err);
      toast.error("Sendgrid integration failed.");
    } finally {
      helpers.setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={initialData}
      onSubmit={submit}
      validationSchema={SendGridSenderSchema}
      validateOnChange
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
        setSubmitting,
      }) => (
        <Modal
          onOpen={configController.openModal}
          isOpen={configController.isOpen}
          onOpenChange={configController.onOpenChange}
          onClose={configController.closeModal}
          handleSubmit={() => {
            void submit(values, {
              setSubmitting,
            } as FormikHelpers<SendGridSenderType>);
          }}
          successButtonLoader={isSubmitting}
          title="Create a Sender"
          size="5xl"
          placement="top"
          scrollBehavior="inside"
          showOpenButton={false}
          showFooterDivider={true}
        >
          <div className="grid h-full grid-cols-2 gap-4 py-4">
            <div className="col-span-2 md:col-span-1">
              <Input
                type="text"
                name="from_name"
                id="from_name"
                label="From name"
                placeholder="Business name"
                value={values.from_name}
                onChange={handleChange}
                onBlur={handleBlur}
                errorMessage={
                  touched?.from_name && errors?.from_name
                    ? errors?.from_name
                    : null
                }
              />
            </div>

            <div className="col-span-2 md:col-span-1">
              <Input
                type="text"
                name="from_email"
                id="from_email"
                label="From email address"
                placeholder="Business email"
                value={values.from_email}
                onChange={handleChange}
                onBlur={handleBlur}
                errorMessage={
                  touched.from_email && errors.from_email
                    ? errors.from_email
                    : null
                }
              />
            </div>

            <div className="col-span-2 md:col-span-1">
              <Input
                type="text"
                name="reply_to_name"
                id="reply_to_name"
                label="Reply to name"
                placeholder="Business name"
                value={values.reply_to_name}
                onChange={handleChange}
                onBlur={handleBlur}
                errorMessage={
                  touched.reply_to_name && errors.reply_to_name
                    ? errors.reply_to_name
                    : null
                }
              />
            </div>

            <div className="col-span-2 md:col-span-1">
              <Input
                type="text"
                name="reply_to"
                id="reply_to"
                label="Reply to email address"
                placeholder="Business email"
                value={values.reply_to}
                onChange={handleChange}
                onBlur={handleBlur}
                errorMessage={
                  touched.reply_to && errors.reply_to ? errors.reply_to : null
                }
              />
            </div>

            <div className="col-span-2 md:col-span-1">
              <Input
                type="text"
                name="address"
                id="address"
                label="Business address"
                placeholder="Enter address"
                value={values.address}
                onChange={handleChange}
                onBlur={handleBlur}
                errorMessage={
                  touched.address && errors.address ? errors.address : null
                }
              />
            </div>

            <div className="col-span-2 md:col-span-1">
              <Input
                type="text"
                name="address2"
                id="address2"
                label="Business address line 2 (optional)"
                placeholder="Enter address"
                value={values.address2}
                onChange={handleChange}
                onBlur={handleBlur}
                errorMessage={
                  touched.address2 && errors.address2 ? errors.address2 : null
                }
              />
            </div>

            <div className=" col-span-2 flex size-full flex-col items-center gap-4 md:flex-row">
              <div className="w-full">
                <Input
                  type="text"
                  name="city"
                  id="city"
                  label="City"
                  placeholder="Enter city"
                  value={values.city}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.city && errors.city ? errors.city : null
                  }
                />
              </div>

              <div className="w-full">
                <FilterableSelect
                  buttonLabel="Select State"
                  selectionMode="single"
                  useSelectStyle
                  selectStyleLabel="State"
                  aria-label="order location"
                  data={US_STATES.map((state) => {
                    return {
                      key: state.abbreviation,
                      label: state.name,
                      value: state.name,
                    };
                  })}
                  onSelectionChange={async (keys: string[]) => {
                    await setFieldValue("state", keys[0]);
                  }}
                  defaultSelectedKeys={["AL"]}
                />
              </div>
            </div>

            <div className="col-span-2 grid grid-cols-3 gap-4">
              <div className="col-span-3 md:col-span-1">
                <Input
                  type="text"
                  name="zip"
                  id="zip"
                  label="Zip code"
                  placeholder="Enter zip code"
                  value={values.zip}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={touched.zip && errors.zip ? errors.zip : null}
                />
              </div>

              <div className="col-span-3 md:col-span-1">
                <Input
                  type="text"
                  name="country"
                  id="country"
                  label="Country"
                  isDisabled={true}
                  placeholder="Enter country"
                  value={values.country}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.country && errors.country ? errors.country : null
                  }
                />
              </div>

              <div className="col-span-3 md:col-span-1">
                <Input
                  type="text"
                  name="nickname"
                  id="nickname"
                  label="Nickname"
                  placeholder="Enter nickname"
                  value={values.nickname}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.nickname && errors.nickname ? errors.nickname : null
                  }
                />
              </div>
            </div>
          </div>
        </Modal>
      )}
    </Formik>
  );
};

export default SendGridSenderForm;
