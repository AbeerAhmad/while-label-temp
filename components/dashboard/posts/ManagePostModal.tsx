import { endOfDay, isBefore, isToday, setHours, setMinutes } from "date-fns";
import { Formik, FormikHelpers } from "formik";
import React, { FC, Fragment, useEffect, useState } from "react";

import CustomDateInput from "@/components/CustomDateInput";
import Checkbox from "@/components/v2/Checkbox";
import DatePicker from "@/components/v2/DatePicker";
import FileUploadInput from "@/components/v2/FileUploadInput";
import FilterableSelect from "@/components/v2/FilterableSelect";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import TextArea from "@/components/v2/TextArea";
import {
  IMAGE_DIMENSIONS,
  LinkToPostTypes,
  MAX_IMAGE_SIZE,
  UPLOAD_TYPES,
} from "@/config/constants";
import sessionConfig from "@/config/session";
import {
  useCreatePost,
  useUpdatePost,
} from "@/hooks/mutations/posts/usePostMutation";
import { useGetProducts } from "@/hooks/queries/products/useProductQuery";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useFileUpload from "@/hooks/useFileUpload";
import { useMediaQuery } from "@/hooks/v2/useMediaQuery";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { CreatePostFormType, CreatePostType, Posts } from "@/types/Posts";
import { ModalHook } from "@/types/UseModal";
import { clearUndefinedAndNull, getFromLocalStorage } from "@/utils";
import { createPostDeepLink, getDeepLinkId } from "@/utils/post";
import { postsValidationSchema } from "@/validations";

import SelectPostAppPage from "./SelectPostAppPage";
import SelectPostItem from "./SelectPostItem";
import SelectPostStoreCredit from "./SelectPostStoreCredit";
import SelectPostSubscriptionPlan from "./SelectPostSubscriptionPlan";
import AiButton from "@/components/AiButton";
import useModal from "@/hooks/v2/useModal";
import AiModal from "@/components/AiModal";

type props = {
  controller: ModalHook<{ post: Posts; isEdit: boolean }>;
};

const ManagePostModal: FC<props> = ({ controller }) => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { hasPermission } = usePermissions(user);
  const { data: store } = useGetActiveStore();
  const postPermissions = hasPermission("posts:create");
  const isMobileDevice = useMediaQuery("(max-width: 768px)");
  const { data: storeProducts } = useGetProducts("", 0, []);
  const modalData = controller?.modalData;
  const toast = useToast();
  const createPost = useCreatePost();
  const aiGeneratorModalController = useModal();
  const updatePost = useUpdatePost();
  const [initialValues, setInitialValues] = useState<CreatePostFormType>({
    title: modalData?.post?.title || "",
    body: modalData?.post?.body || "",
    url: modalData?.post?.url ? modalData?.post?.url?.split(":")[1] : "",
    active: modalData?.post?.active || false,
    button_text: modalData?.post?.button_text || "",
    type: modalData?.post?.type ?? "item",
    media_url: modalData?.post?.media_url || "",
    defaultItemImage: false,
    item: null,
    isEdit: modalData?.isEdit,
    starts_at: modalData?.post?.starts_at
      ? new Date(modalData?.post?.starts_at).getTime()
      : Date.now(),
    expires_at: modalData?.post?.expires_at
      ? new Date(modalData?.post.expires_at).getTime()
      : (null as Date | number | null),
    never_expire: modalData?.post?.expires_at ? false : true,
  });
  useEffect(() => {
    if (storeProducts?.products?.length && modalData?.post?.type === "item") {
      const product = storeProducts?.products?.find(
        (product) => product.product_id === getDeepLinkId(modalData?.post?.url),
      );
      const mediaUrl =
        product?.images?.find((img) => img.primary)?.url ||
        product?.images?.[0]?.url ||
        String(product?.image?.url);
      if (product) {
        setInitialValues({
          ...initialValues,
          item: product,
          defaultItemImage: mediaUrl === modalData?.post?.media_url,
        });
      }
    }
  }, [storeProducts]);

  const handleSubmit = (
    values: typeof initialValues,
    helpers: FormikHelpers<typeof initialValues>,
  ) => {
    if (!postPermissions) {
      return toast.error("Insufficient permissions");
    }
    const isLinkWithItem = values?.type === "item" && values?.item;
    const deeplink = values?.url;
    const payload: CreatePostType = clearUndefinedAndNull({
      title: values?.title,
      body: values?.body,
      button_text: values?.button_text,
      media_url:
        isLinkWithItem && values?.defaultItemImage
          ? String(values?.item?.images?.find((img) => img.primary)?.url) ||
            String(values?.item?.image?.url)
          : values?.media_url,
      url:
        values?.type === "external_url"
          ? values?.url
          : `${store?.ios_bundle_id ?? ""}${deeplink}`,
      type: values?.type,
      starts_at: values.starts_at,
      expires_at: values.never_expire ? null : (values.expires_at as Date),
    });
    if (modalData?.isEdit) {
      return updatePost.mutate(
        { ...payload, post_id: modalData?.post?.post_id },
        {
          onSuccess: () => {
            toast.success("Post successfully updated");
            controller.closeModal();
          },
          onError: () => {
            helpers.setSubmitting(false);
          },
        },
      );
    }
    createPost.mutate(payload, {
      onSuccess: () => {
        controller.closeModal();
      },
      onError: () => {
        helpers.setSubmitting(false);
      },
    });
  };
  const upload = useFileUpload({
    mimeTypes: ["image/png", "image/jpg", "image/jpeg"],
    maxSize: MAX_IMAGE_SIZE,
    maxDimension: IMAGE_DIMENSIONS.POST_IMAGE,
  });
  return (
    <>
      <Formik
        initialValues={initialValues}
        onSubmit={handleSubmit}
        validateOnChange={true}
        validationSchema={postsValidationSchema}
        enableReinitialize
      >
        {({
          isSubmitting,
          touched,
          errors,
          values,
          handleSubmit,
          handleChange,
          handleBlur,
          setFieldValue,
        }) => (
          <Fragment>
            <Modal
              onOpen={controller.openModal}
              isOpen={controller.isOpen}
              onOpenChange={controller.onOpenChange}
              onClose={controller.closeModal}
              placement="bottom"
              isDismissable={false}
              isKeyboardDismissDisabled={false}
              size="5xl"
              isDisabled={isSubmitting}
              successButtonLoader={isSubmitting}
              title={modalData?.isEdit ? "Edit post" : "Create a post"}
              scrollBehavior="inside"
              bodyClass="px-0"
              baseClass={`max-w-full sm:m-0 overflow-y-auto  ${
                isMobileDevice ? "min-h-full" : "min-h-[90dvh]"
              } m-0 `}
              showOpenButton={false}
              showFooterDivider={true}
              handleSubmit={handleSubmit}
            >
              <div className="flex w-full flex-col items-center justify-center">
                <div className="flex w-3/5 flex-col items-center justify-center gap-5 sm:w-4/5">
                  <div className="flex w-full flex-col gap-4">
                    <h1 className="font-medium">Details</h1>
                    <div className=" pb-2 pt-6 flex flex-col items-center gap-4 md:flex-row">
                      <Input
                        name="title"
                        id="title"
                        label={`Title`}
                        placeholder="Enter title here..."
                        value={values?.title}
                        onChange={handleChange}
                        errorMessage={
                          touched.title && errors.title ? errors.title : null
                        }
                        endContent={
                          <AiButton
                            onClick={() =>
                              aiGeneratorModalController.openModal("title")
                            }
                            className="max-w-fit p-0 min-w-12 min-h-4 h-8"
                          />
                        }
                      />
                    </div>
                    <div className=" pt-4 relative w-full">
                      <TextArea
                        name="body"
                        id="body"
                        label={`Body`}
                        placeholder="Enter post body here..."
                        value={values?.body}
                        onChange={handleChange}
                        errorMessage={
                          touched.body && errors.body ? errors.body : null
                        }
                        maxLength={1000}
                        showCharCountIndicator
                      />
                      <AiButton
                        title="Generate"
                        onClick={() =>
                          aiGeneratorModalController.openModal("body")
                        }
                        className="ml-3 mb-3 p-2 absolute top-36"
                      />
                    </div>
                    <Input
                      name="button_text"
                      id="button_text"
                      label={`Button Text`}
                      placeholder="Enter text here..."
                      value={values?.button_text}
                      onChange={handleChange}
                      errorMessage={
                        touched.button_text && errors.button_text
                          ? errors.button_text
                          : null
                      }
                    />
                    <div className="items-edit-modal-categories w-full">
                      <FilterableSelect
                        useSelectStyle
                        data={LinkToPostTypes}
                        selectStyleLabel={"Link to"}
                        aria-label="Link to"
                        showStartContent={false}
                        triggerScaleOnOpen={false}
                        disallowEmptySelection={true}
                        placement="bottom"
                        selectionMode="single"
                        listboxItemIcon={""}
                        listBoxClass="!mx-0 pt-1"
                        defaultSelectedKeys={[values?.type]}
                        containerPadding={0}
                        onSelectionChange={(keys: string[]) => {
                          void setFieldValue("item", null);
                          void setFieldValue("url", "");
                          void setFieldValue("defaultItemImage", false);
                          void setFieldValue("type", keys[0]);
                        }}
                        showSearchBar={false}
                        closeOnSelect
                      />
                    </div>
                    {values.type === "external_url" && (
                      <Input
                        name="url"
                        id="url"
                        label={`URL`}
                        placeholder="Enter URL here..."
                        value={values?.url}
                        onChange={handleChange}
                        errorMessage={
                          touched.url && errors.url ? errors.url : null
                        }
                      />
                    )}
                    {values.type === "item" && (
                      <>
                        <SelectPostItem
                          onSelectProduct={(product) => {
                            void setFieldValue(
                              "url",
                              createPostDeepLink(
                                values.type,
                                product?.product_id,
                              ),
                            );
                            void setFieldValue("item", product);
                          }}
                          product_id={getDeepLinkId(values.url)}
                          errorMessage={
                            touched.url && errors.url ? errors.url : null
                          }
                        />
                        {values?.item && !values?.isEdit && (
                          <Checkbox
                            isSelected={values.defaultItemImage}
                            onValueChange={(value) => {
                              void setFieldValue("defaultItemImage", value);
                            }}
                          >
                            Use default item image as post image
                          </Checkbox>
                        )}
                      </>
                    )}
                    {values.type === "store_credit" && (
                      <SelectPostStoreCredit
                        onSelect={(plan) => {
                          void setFieldValue(
                            "url",
                            createPostDeepLink(values.type, plan?.plan_id),
                          );
                          void setFieldValue("item", plan);
                        }}
                        plan_id={getDeepLinkId(values.url)}
                        errorMessage={
                          touched.url && errors.url ? errors.url : null
                        }
                      />
                    )}
                    {values.type === "subscription_plan" && (
                      <SelectPostSubscriptionPlan
                        onSelect={(plan) => {
                          void setFieldValue(
                            "url",
                            createPostDeepLink(
                              values.type,
                              plan?.subscription_plan_id,
                            ),
                          );
                          void setFieldValue("item", plan);
                        }}
                        subscription_plan_id={getDeepLinkId(values.url)}
                        errorMessage={
                          touched.url && errors.url ? errors.url : null
                        }
                      />
                    )}
                    {values.type === "app_page" && (
                      <SelectPostAppPage
                        onSelect={(page) => {
                          void setFieldValue(
                            "url",
                            createPostDeepLink(values.type, page?.key),
                          );
                          void setFieldValue("item", page);
                        }}
                        page_id={getDeepLinkId(values.url)}
                        errorMessage={
                          touched.url && errors.url ? errors.url : null
                        }
                      />
                    )}
                    {!values?.defaultItemImage && (
                      <div className="flex flex-col gap-[10px]">
                        <p className="text-sm font-normal">Post image</p>
                        <FileUploadInput
                          store_id={store?.store_id}
                          type={UPLOAD_TYPES.POST_IMAGE}
                          upload={upload}
                          dimension={IMAGE_DIMENSIONS.POST_IMAGE}
                          handleChange={async (url) => {
                            await setFieldValue("media_url", url);
                          }}
                          value={values.media_url ?? ""}
                          showChangeImage
                          horizantalView={!!values.media_url}
                          showCropper
                        />
                        {errors?.media_url && (
                          <p className="text-danger">{errors.media_url}</p>
                        )}
                      </div>
                    )}

                    <div className="flex w-full flex-col justify-start gap-2 md:flex-row">
                      <div className="flex w-full flex-col gap-2">
                        <label htmlFor="datePicker" className="text-sm">
                          Start date
                        </label>
                        <DatePicker
                          onChange={async (date) => {
                            if (date) {
                              const newDate =
                                isBefore(date, new Date()) &&
                                !isToday(new Date(values.starts_at))
                                  ? new Date().toISOString()
                                  : date?.toISOString();
                              await setFieldValue(
                                "starts_at",
                                new Date(newDate).getTime(),
                              );
                            }
                          }}
                          placeholderText="MM/dd/yyyy"
                          minDate={new Date()}
                          minTime={
                            isToday(new Date(values?.starts_at))
                              ? new Date()
                              : setHours(setMinutes(new Date(), 0), 0)
                          }
                          maxTime={setHours(
                            setMinutes(endOfDay(new Date()), 59),
                            23,
                          )}
                          showTimeSelect
                          timeIntervals={15}
                          dateFormat="Pp"
                          wrapperClassName="w-full"
                          customInput={<CustomDateInput />}
                          selected={new Date(values.starts_at)}
                        />
                        {touched.starts_at && errors.starts_at ? (
                          <div className=" text-xs text-pd-danger-500">
                            {touched.starts_at && errors.starts_at}
                          </div>
                        ) : null}
                      </div>
                      {!values.never_expire && (
                        <div className="flex w-full flex-col gap-2">
                          <label htmlFor="datePicker" className="text-sm">
                            End date (Optional)
                          </label>

                          <DatePicker
                            id="expires_at"
                            name="expires_at"
                            onChange={async (date) => {
                              if (date) {
                                const newDate =
                                  isBefore(date, new Date()) &&
                                  !isToday(new Date(values.expires_at ?? ""))
                                    ? new Date().toISOString()
                                    : date?.toISOString();
                                await setFieldValue(
                                  "expires_at",
                                  new Date(newDate).getTime(),
                                );
                              }
                            }}
                            showTimeSelect
                            timeIntervals={15}
                            dateFormat="Pp"
                            minTime={
                              !values?.expires_at ||
                              isToday(new Date(values?.expires_at))
                                ? new Date()
                                : setHours(setMinutes(new Date(), 0), 0)
                            }
                            maxTime={setHours(
                              setMinutes(endOfDay(new Date()), 59),
                              23,
                            )}
                            placeholderText="MM/dd/yyyy"
                            onBlur={handleBlur}
                            wrapperClassName="w-full"
                            customInput={<CustomDateInput />}
                            minDate={new Date()}
                            selected={
                              values.expires_at
                                ? new Date(values.expires_at)
                                : null
                            }
                          />
                          {touched.expires_at && errors.expires_at ? (
                            <div className="text-xs text-pd-danger-500">
                              {touched.expires_at && errors.expires_at}
                            </div>
                          ) : null}
                        </div>
                      )}
                      <div
                        className={`mb-2 flex min-w-fit ${
                          touched.starts_at && errors.starts_at
                            ? "items-center"
                            : "items-end "
                        } `}
                      >
                        <Checkbox
                          isSelected={values.never_expire}
                          onValueChange={async (value) => {
                            await setFieldValue("never_expire", value);
                          }}
                        >
                          Never expire
                        </Checkbox>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Modal>
            {aiGeneratorModalController.isOpen && (
              <AiModal
                controller={aiGeneratorModalController}
                onPromptChange={(generatedText: string) => {
                  setFieldValue(
                    aiGeneratorModalController.modalData,
                    generatedText,
                  );
                }}
              />
            )}
          </Fragment>
        )}
      </Formik>
    </>
  );
};
export default ManagePostModal;
