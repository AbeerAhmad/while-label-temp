import { Tab, Tabs } from "@nextui-org/react";
import { endOfDay, isBefore, isToday, setHours, setMinutes } from "date-fns";
import { FormikProps } from "formik";
import React, { FC } from "react";

import CustomDateInput from "@/components/CustomDateInput";
import SelectPostAppPage from "@/components/dashboard/posts/SelectPostAppPage";
import SelectPostItem from "@/components/dashboard/posts/SelectPostItem";
import SelectPostStoreCredit from "@/components/dashboard/posts/SelectPostStoreCredit";
import SelectPostSubscriptionPlan from "@/components/dashboard/posts/SelectPostSubscriptionPlan";
import Checkbox from "@/components/v2/Checkbox";
import DatePicker from "@/components/v2/DatePicker";
import FileUploadInput from "@/components/v2/FileUploadInput";
import FilterableSelect from "@/components/v2/FilterableSelect";
import Input from "@/components/v2/Input";
import TextArea from "@/components/v2/TextArea";
import {
  IMAGE_DIMENSIONS,
  LinkToPostTypes,
  MAX_IMAGE_SIZE,
  UPLOAD_TYPES,
} from "@/config/constants";
import sessionConfig from "@/config/session";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useFileUpload from "@/hooks/useFileUpload";
import usePermissions from "@/hooks/v2/usePermissions";
import { User } from "@/types";
import { CreatePostFormType } from "@/types/Posts";
import { getFromLocalStorage } from "@/utils";
import { createPostDeepLink, getDeepLinkId } from "@/utils/post";
import AiButton from "../AiButton";
import useModal from "@/hooks/v2/useModal";
import AiModal from "../AiModal";
import { g } from "nuqs/dist/serializer-BZD8Ur_m";

type CreatePostProps = {
  formik: FormikProps<CreatePostFormType>;
  onSkipChange: (skip: boolean) => void;
  skipped: boolean;
  title?: string;
};
const CreatePost: FC<CreatePostProps> = ({
  formik,
  onSkipChange,
  skipped,
  title = "Would you like to write a post for this coupon?",
}) => {
  const { touched, errors, values, handleChange, handleBlur, setFieldValue } =
    formik;

  const { data: store } = useGetActiveStore();

  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { hasPermission } = usePermissions(user);
  const createPostPermissions = hasPermission("posts:create");

  const aiGeneratorModalController = useModal<string>();
  const isDisabled = !createPostPermissions;

  const upload = useFileUpload({
    mimeTypes: ["image/png", "image/jpg", "image/jpeg"],
    maxSize: MAX_IMAGE_SIZE,
    maxDimension: IMAGE_DIMENSIONS.POST_IMAGE,
  });

  return (
    <div className="flex w-full flex-col items-center justify-center">
      <div className="flex w-full flex-col items-center justify-center gap-5">
        <div className="gao-2 flex w-full justify-between py-2">
          <h4>{title}</h4>
          <Tabs
            defaultSelectedKey={skipped ? "false" : "true"}
            onSelectionChange={(key) => {
              onSkipChange(key === "false");
            }}
            color="primary"
            radius="none"
            classNames={{
              tabList: "p-0 border-2 border-pd-blue-500 rounded-md",
            }}
            aria-label="options"
          >
            <Tab key={"true"} title="Yes" />
            <Tab key={"false"} title="No" />
          </Tabs>
        </div>
        {!skipped && (
          <div className="flex w-full flex-col gap-4">
            <h1 className="font-medium">Details</h1>
            <div className=" pb-2 pt-6 relative flex flex-col items-center gap-4 md:flex-row">
              <Input
                name="title"
                id="title"
                label={`Title`}
                placeholder="Enter title here..."
                value={values?.title}
                isDisabled={isDisabled}
                onChange={handleChange}
                errorMessage={
                  touched.title && errors.title ? errors.title : null
                }
                endContent={
                  <AiButton
                    onClick={aiGeneratorModalController.openModal}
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
                isDisabled={isDisabled}
                placeholder="Enter post body here..."
                value={values?.body}
                onChange={handleChange}
                errorMessage={touched.body && errors.body ? errors.body : null}
              />
              <AiButton
                title="Generate"
                onClick={() => aiGeneratorModalController.openModal("body")} // Pass 'body' or any name here
                className="ml-3 mb-3 p-2 absolute top-36"
              />
            </div>
            <Input
              name="button_text"
              id="button_text"
              label={`Button Text`}
              isDisabled={isDisabled}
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
                isDisabled={isDisabled}
                placeholder="Enter URL here..."
                value={values?.url}
                onChange={handleChange}
                errorMessage={touched.url && errors.url ? errors.url : null}
              />
            )}
            {values.type === "item" && (
              <>
                <SelectPostItem
                  onSelectProduct={(product) => {
                    void setFieldValue(
                      "url",
                      createPostDeepLink(values.type, product?.product_id),
                    );
                    void setFieldValue("item", product);
                  }}
                  product_id={getDeepLinkId(values.url)}
                  errorMessage={touched.url && errors.url ? errors.url : null}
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
                errorMessage={touched.url && errors.url ? errors.url : null}
              />
            )}
            {values.type === "subscription_plan" && (
              <SelectPostSubscriptionPlan
                onSelect={(plan) => {
                  void setFieldValue(
                    "url",
                    createPostDeepLink(values.type, plan?.subscription_plan_id),
                  );
                  void setFieldValue("item", plan);
                }}
                subscription_plan_id={getDeepLinkId(values.url)}
                errorMessage={touched.url && errors.url ? errors.url : null}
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
                errorMessage={touched.url && errors.url ? errors.url : null}
              />
            )}
            {!values?.defaultItemImage && (
              <div className="flex flex-col gap-[10px]">
                <p className="text-sm font-normal">Post image</p>
                <FileUploadInput
                  store_id={store?.store_id}
                  type={UPLOAD_TYPES.POST_IMAGE}
                  upload={upload}
                  isDisabled={isDisabled}
                  dimension={IMAGE_DIMENSIONS.POST_IMAGE}
                  handleChange={async (url) => {
                    await setFieldValue("media_url", url);
                  }}
                  value={values.media_url ?? ""}
                  showChangeImage
                  horizantalView={!!values.media_url}
                  showCropper
                />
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
                        !isToday(new Date(values.starts_at || Date()))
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
                    isToday(new Date(values?.starts_at || Date()))
                      ? new Date()
                      : setHours(setMinutes(new Date(), 0), 0)
                  }
                  maxTime={setHours(setMinutes(endOfDay(new Date()), 59), 23)}
                  showTimeSelect
                  disabled={isDisabled}
                  timeIntervals={15}
                  dateFormat="Pp"
                  wrapperClassName="w-full"
                  customInput={<CustomDateInput />}
                  selected={new Date(values.starts_at || Date())}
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
                    maxTime={setHours(setMinutes(endOfDay(new Date()), 59), 23)}
                    placeholderText="MM/dd/yyyy"
                    onBlur={handleBlur}
                    wrapperClassName="w-full"
                    disabled={isDisabled}
                    customInput={<CustomDateInput />}
                    minDate={new Date()}
                    selected={
                      values.expires_at ? new Date(values.expires_at) : null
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
        )}
      </div>
      {aiGeneratorModalController.isOpen && (
        <AiModal
          controller={aiGeneratorModalController}
          onPromptChange={(generatedText: string) => {
            setFieldValue(aiGeneratorModalController.modalData, generatedText);
          }}
        />
      )}
    </div>
  );
};
export default CreatePost;
