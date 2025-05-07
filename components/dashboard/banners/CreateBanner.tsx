import { Divider, Image, Link, Skeleton } from "@nextui-org/react";
import { Form, Formik } from "formik";
import NextImage from "next/image";
import React, { FC, useEffect, useState } from "react";
import { BiTrash } from "react-icons/bi";

import CustomDateInput from "@/components/CustomDateInput";
import Button from "@/components/v2/Button";
import Checkbox from "@/components/v2/Checkbox";
import DatePicker from "@/components/v2/DatePicker";
import FileUploadInput from "@/components/v2/FileUploadInput";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import Radio from "@/components/v2/Radio";
import RadioGroup from "@/components/v2/RadioGroup";
import SearchBar from "@/components/v2/SearchBar";
import Select from "@/components/v2/Select";
import TextArea from "@/components/v2/TextArea";
import {
  CONSUMER_NOTIFICATION_IMAGE_TYPES,
  CONSUMER_NOTIFICATION_TYPES,
  DAYS_OF_THE_WEEK,
  DEBOUNCE_TIME,
  IMAGE_DIMENSIONS,
  MAX_IMAGE_SIZE,
  POST_TYPES,
  UPLOAD_TYPES,
} from "@/config/constants";
import sessionConfig from "@/config/session";
import { useCreateConsumerNotification } from "@/hooks/mutations/consumerNotifications/useCustomerNotificationsMutation";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import useDebounce from "@/hooks/useDebounce";
import useFileUpload from "@/hooks/useFileUpload";
import { useFilteredLocations } from "@/hooks/useFilteredLocations";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { ConsumerNotification, Store, User } from "@/types";
import {
  ConsumerNotificationModalController,
  PreviewBannerController,
  UpdateConsumerNotificationInput,
} from "@/types/ConsumerNotifications";
import {
  clearUndefinedAndNull,
  getErrorMessage,
  getFromLocalStorage,
} from "@/utils";
import { createPostDeepLink, getDeepLinkId } from "@/utils/post";
import { consumerNotificationSchema } from "@/validations/consumerNotification";

import SelectPostAppPage from "../posts/SelectPostAppPage";
import SelectPostItem from "../posts/SelectPostItem";
import SelectPostStoreCredit from "../posts/SelectPostStoreCredit";
import SelectPostSubscriptionPlan from "../posts/SelectPostSubscriptionPlan";
import PreviewBanner from "./PreviewBanner";
import AiButton from "@/components/AiButton";
import AiModal from "@/components/AiModal";

type Props = {
  controller: ConsumerNotificationModalController;
};

const CreateAnnouncement: FC<Props> = ({ controller }) => {
  const toast = useToast();
  const [locationFilter, setLocationFilter] = useState<string>("");
  const debouncedLocationSearch = useDebounce(locationFilter, DEBOUNCE_TIME);
  const [initialValues, setInitialValues] = useState<
    Omit<
      ConsumerNotification,
      "active" | "store_id" | "consumer_notification_id"
    > & { is_editing?: boolean }
  >({
    body: "",
    type: CONSUMER_NOTIFICATION_TYPES.ANNOUNCEMENTS,
    show_at: null,
    hide_at: null,
    is_editing: false,
    available_at_all_locations: false,
    available_at_location_ids: null,
    days_of_week: DAYS_OF_THE_WEEK.map((v, i) => i),
    style_type: "icon",
    image: "",
    video: "",
    images: [],
    link: { url: "", button_text: "Buy Now" } as ConsumerNotification["link"],
  });

  const [loading, setLoading] = useState(false);
  const store = getFromLocalStorage<Store>(sessionConfig.store) as Store;
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const aiGeneratorModalController = useModal<string>();
  const { hasPermission, canUserMutate } = usePermissions(user);
  const previewBannerController = useModal<PreviewBannerController>();
  const createBannerPermissions = hasPermission("banner:create");
  const updateBannerPermissions = hasPermission("banner:update");

  const isEdit =
    controller.modalData?.isEdit &&
    Object.entries(controller.modalData?.data ?? {}).length;

  const isPopUpBanner = (type: string) => {
    return (
      CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Display once"] === type ||
      CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Scheduled"] === type
    );
  };

  const [displaySetting, setDisplaySetting] = useState<
    "scheduled" | "display_once"
  >("scheduled");
  const [isScheduledAllWeek, setIsScheduledAllWeek] = useState(true);
  const linkTypes = { NONE: "none", ...POST_TYPES };
  const [selectedLinkType, setSelectedLinkType] = useState(linkTypes.NONE);

  const isDisabled = isEdit
    ? !updateBannerPermissions
    : !createBannerPermissions;

  const createConsumerNotification = useCreateConsumerNotification();
  const { data } = useGetLocations(debouncedLocationSearch);
  const filteredLocations = useFilteredLocations(data?.locations);
  const showAllLocationsOption =
    filteredLocations.length === (data?.locations.length || 1);

  function getYouTubeVideoId(url: string): string {
    if (!url) return "";
    const urlObj = new URL(url);
    let videoId = "";
    if (urlObj.hostname === "youtu.be") {
      // For short URLs like https://youtu.be/KP_A2ooJIYI
      videoId = urlObj.pathname.slice(1);
    } else if (
      urlObj.hostname === "www.youtube.com" ||
      urlObj.hostname === "youtube.com"
    ) {
      // For long URLs like https://www.youtube.com/watch?v=KP_A2ooJIYI
      videoId = urlObj.searchParams.get("v") ?? "";
    }
    return videoId;
  }
  const setPayload = (payload: typeof initialValues) => {
    const isPopUpBanner =
      payload?.type ===
        CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Display once"] ||
      payload?.type ===
        CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Scheduled"];

    const data = {
      body: payload.body,
      type: payload.type,
      show_at: payload.show_at
        ? new Date(payload.show_at).getTime() / 1000
        : null,
      hide_at: payload.hide_at
        ? new Date(payload.hide_at).setHours(23, 59, 59, 999) / 1000
        : null,
      available_at_all_locations: payload.available_at_all_locations ?? null,
      ...(!payload.available_at_all_locations && {
        available_at_location_ids: payload.available_at_location_ids ?? [],
      }),
      style_type: payload?.style_type,
      days_of_week: payload?.days_of_week,
      image:
        payload?.style_type === CONSUMER_NOTIFICATION_IMAGE_TYPES.IMAGE
          ? payload?.image
          : null,
      video:
        payload?.style_type === CONSUMER_NOTIFICATION_IMAGE_TYPES.VIDEO
          ? getYouTubeVideoId(payload?.video ?? "")
          : null,
      images:
        payload?.style_type === CONSUMER_NOTIFICATION_IMAGE_TYPES.IMAGE &&
        isPopUpBanner
          ? payload?.images
          : [],
      ...(payload.link?.url && { link: payload.link }),
    };

    return data;
  };

  const setBanner = async (payload: typeof initialValues) => {
    if (!createBannerPermissions) {
      toast.error(`Insufficient permission to create a banner`);
      return;
    }
    if (
      !canUserMutate(
        payload.available_at_location_ids ?? [],
        payload.available_at_all_locations,
      )
    ) {
      return toast.error("Insufficient location permission scope ");
    }
    setLoading(true);
    try {
      if (isEdit && controller.modalData?.editAction) {
        delete payload.is_editing;
        await controller.modalData.editAction(
          clearUndefinedAndNull<UpdateConsumerNotificationInput>({
            ...setPayload(payload),
            store_id: store.store_id,
          }),
        );
      } else {
        await createConsumerNotification.mutateAsync({
          ...clearUndefinedAndNull<typeof initialValues>(setPayload(payload)),
          store_id: store.store_id,
        });
      }
      controller.closeModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const getBannerTypeFromInput = (type: string) => {
    if (type === CONSUMER_NOTIFICATION_TYPES.POP_UP && !displaySetting) {
      return CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Scheduled"];
    }

    if (
      type === CONSUMER_NOTIFICATION_TYPES.POP_UP &&
      displaySetting === "scheduled"
    ) {
      return CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Scheduled"];
    }

    if (
      type === CONSUMER_NOTIFICATION_TYPES.POP_UP &&
      displaySetting === "display_once"
    ) {
      return CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Display once"];
    }

    return CONSUMER_NOTIFICATION_TYPES.ANNOUNCEMENTS;
  };

  useEffect(() => {
    if (isEdit) {
      const payload = controller.modalData?.data as ConsumerNotification;
      setInitialValues({
        body: payload.body,
        type: payload.type,
        show_at: payload.show_at,
        hide_at: payload.hide_at,
        is_editing: true,
        days_of_week: payload.days_of_week ?? [],
        available_at_all_locations: payload.available_at_all_locations,
        available_at_location_ids: payload.available_at_location_ids,
        style_type:
          payload.style_type ?? ("" as typeof initialValues.style_type),
        image: payload?.image ?? "",
        video: `https://www.youtube.com/watch?v=${String(payload?.video)}`,
        images: payload?.images ?? [],
        link: payload?.link ?? initialValues.link,
      });
      setIsScheduledAllWeek(payload?.days_of_week?.length === 7);
    }
  }, []);

  const logoUpload = useFileUpload({
    mimeTypes: ["image/jpeg", "image/png", "image/jpg"],
    maxSize: MAX_IMAGE_SIZE,
    maxDimension: IMAGE_DIMENSIONS.IMAGE_BACKGROUND,
  });

  return (
    <div>
      <Formik
        validationSchema={consumerNotificationSchema}
        onSubmit={setBanner}
        initialValues={initialValues}
        validateOnChange
        enableReinitialize
      >
        {({
          values,
          errors,
          touched,
          setFieldValue,
          handleChange,
          handleSubmit,
          handleBlur,
        }) => (
          <>
            <Modal
              onOpen={controller.openModal}
              isOpen={controller.isOpen}
              onOpenChange={controller.onOpenChange}
              onClose={controller.closeModal}
              title={isEdit ? "Edit banner" : "Create a banner"}
              successButtonLoader={loading}
              isDisabled={loading}
              successButtonLabel={isEdit ? "Update" : "Create"}
              size={"3xl"}
              handleSubmit={handleSubmit}
              showOpenButton={false}
              placement={"top"}
              scrollBehavior="inside"
              isDismissable={false}
              additionalFooterChild={
                <Link
                  onClick={() =>
                    previewBannerController.openModal({
                      type: values.type,
                      body: values.body,
                      style_type: values?.style_type,
                      image: values?.image ?? "",
                      video: getYouTubeVideoId(values?.video ?? "") ?? "",
                      images: values?.images ?? [],
                      link: values?.link,
                    })
                  }
                  className="cursor-pointer text-sm text-[#2C6ECB]"
                >
                  Preview banner
                </Link>
              }
              footerClass="flex justify-between"
              successDataCy="submit_banner"
            >
              <Form className="w-full overflow-visible">
                <div className="w-full">
                  <div className={"flex flex-col gap-2 md:col-span-1"}>
                    <div className="">
                      <Select
                        label="Banner type"
                        placeholder="Select banner type"
                        value={
                          isPopUpBanner(values.type)
                            ? CONSUMER_NOTIFICATION_TYPES.POP_UP
                            : CONSUMER_NOTIFICATION_TYPES.ANNOUNCEMENTS
                        }
                        data={[
                          {
                            key: CONSUMER_NOTIFICATION_TYPES.ANNOUNCEMENTS,
                            value: CONSUMER_NOTIFICATION_TYPES.ANNOUNCEMENTS,
                            label: CONSUMER_NOTIFICATION_TYPES.ANNOUNCEMENTS,
                          },
                          {
                            key: CONSUMER_NOTIFICATION_TYPES.POP_UP,
                            value: CONSUMER_NOTIFICATION_TYPES.POP_UP,
                            label: "Pop-up",
                          },
                        ]}
                        onChange={(e) => {
                          const type = getBannerTypeFromInput(e.target.value);
                          void setFieldValue("type", type);
                          if (isPopUpBanner(type)) {
                            void setFieldValue(
                              "style_type",
                              values?.image
                                ? CONSUMER_NOTIFICATION_IMAGE_TYPES.IMAGE
                                : "",
                            );
                          } else {
                            void setFieldValue(
                              "style_type",
                              values?.image
                                ? CONSUMER_NOTIFICATION_IMAGE_TYPES.IMAGE
                                : CONSUMER_NOTIFICATION_IMAGE_TYPES.ICON,
                            );
                          }
                        }}
                        selectedKeys={[
                          isPopUpBanner(values.type)
                            ? CONSUMER_NOTIFICATION_TYPES.POP_UP
                            : CONSUMER_NOTIFICATION_TYPES.ANNOUNCEMENTS,
                        ]}
                        labelClass={touched?.type && errors?.type ? "pb-2" : ""}
                        isDisabled={values.is_editing || isDisabled}
                        errorMessage={
                          errors.type && touched.type ? errors.type : ""
                        }
                        triggerClass="capitalize shadow-none"
                        data-cy={"select_type"}
                      />
                    </div>
                    <div>
                      <div className=" pt-4 relative w-full">
                        <TextArea
                          label="Message"
                          name="body"
                          max={100}
                          placeholder="Enter message body"
                          value={values.body}
                          disabled={isDisabled}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          errorMessage={
                            errors.body && touched.body ? errors.body : ""
                          }
                        />

                        <AiButton
                          title="Generate"
                          onClick={() =>
                            aiGeneratorModalController.openModal("body")
                          }
                          className="ml-3 mb-3 p-2 absolute top-36"
                        />
                      </div>
                    </div>

                    {values.type !==
                      CONSUMER_NOTIFICATION_TYPES.ANNOUNCEMENTS && (
                      <div className="flex flex-col gap-[10px]">
                        <Divider className="my-[5px]" />
                        <span className="text-[20px] font-medium">
                          Display setting
                        </span>
                        <RadioGroup
                          value={displaySetting}
                          onChange={(e) => {
                            const value = e.target.value;
                            setDisplaySetting(value as typeof displaySetting);
                            if (
                              values.type !==
                              CONSUMER_NOTIFICATION_TYPES.ANNOUNCEMENTS
                            ) {
                              void setFieldValue(
                                "type",
                                value === "scheduled"
                                  ? CONSUMER_NOTIFICATION_TYPES[
                                      "Pop-up banner - Scheduled"
                                    ]
                                  : CONSUMER_NOTIFICATION_TYPES[
                                      "Pop-up banner - Display once"
                                    ],
                              );
                            }
                          }}
                          orientation="horizontal"
                        >
                          <Radio
                            value={"scheduled"}
                            key={"scheduled"}
                            classNames={{
                              base: "flex items-center",
                            }}
                          >
                            <p className="text-sm font-normal">
                              Show every time
                            </p>
                          </Radio>
                          <Radio
                            value={"display_once"}
                            key={"display_once"}
                            classNames={{
                              base: "flex items-center",
                            }}
                          >
                            <p className="text-sm font-normal">
                              Show once per customer
                            </p>
                          </Radio>
                        </RadioGroup>
                      </div>
                    )}

                    <>
                      <div className="flex w-full flex-col gap-5 pt-2 md:flex-row">
                        <div className="w-full">
                          <label htmlFor="datePicker" className="text-sm">
                            Start date (Optional)
                          </label>
                          <DatePicker
                            disabled={isDisabled}
                            placeholderText="Expiry date"
                            selected={
                              values.show_at ? new Date(values.show_at) : null
                            }
                            customInput={<CustomDateInput />}
                            onChange={(date) => setFieldValue("show_at", date)}
                            minDate={new Date()}
                            wrapperClassName="w-full"
                          />
                          {touched.show_at && errors.show_at ? (
                            <div className="pt-1 text-xs text-pd-danger-500">
                              {touched.show_at && errors.show_at}
                            </div>
                          ) : null}
                        </div>
                        <div className="w-full">
                          <label htmlFor="datePicker" className="text-sm">
                            End date (Optional)
                          </label>

                          <DatePicker
                            disabled={isDisabled}
                            placeholderText="End date"
                            selected={
                              values.hide_at ? new Date(values.hide_at) : null
                            }
                            customInput={<CustomDateInput />}
                            onChange={(date) => setFieldValue("hide_at", date)}
                            minDate={new Date()}
                            wrapperClassName="w-full"
                          />
                          {touched.hide_at && errors.hide_at ? (
                            <div className="pt-1 text-xs text-pd-danger-500">
                              {touched.hide_at && errors.hide_at}
                            </div>
                          ) : null}
                        </div>
                      </div>
                      <span className="text-sm text-[#6D7175]">
                        If you do not select the start and end date, the banner
                        will be displayed for an indefinite period.
                      </span>
                    </>

                    {displaySetting === "scheduled" && (
                      <div className="py-3">
                        <Checkbox
                          isDisabled={false}
                          isSelected={isScheduledAllWeek}
                          onValueChange={(checked) => {
                            void setFieldValue(
                              "days_of_week",
                              checked ? DAYS_OF_THE_WEEK.map((v, i) => i) : [],
                            );
                            setIsScheduledAllWeek(checked);
                          }}
                          key={"select_all_week"}
                          classNames={{
                            label: "text-sm",
                          }}
                        >
                          Every day of the week
                        </Checkbox>
                        {!isScheduledAllWeek && (
                          <div className="flex flex-wrap items-start gap-5 py-4">
                            {DAYS_OF_THE_WEEK.map((day, index) => {
                              return (
                                <Button
                                  type="button"
                                  isIconOnly
                                  variant="bordered"
                                  color="default"
                                  data-cy={`day_btn_${index}`}
                                  disabled={
                                    !updateBannerPermissions ||
                                    !createBannerPermissions
                                  }
                                  key={index}
                                  className={`flex w-11 items-center justify-center rounded-md border border-pd-gray-300 px-5 py-2 font-normal  ${
                                    values?.days_of_week?.includes(index)
                                      ? "bg-[#F2F7FE] ring-2  ring-[#0171EA]"
                                      : "bg-white"
                                  } `}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (values?.days_of_week?.includes(index)) {
                                      void setFieldValue(
                                        "days_of_week",
                                        values?.days_of_week?.filter(
                                          (i) => i !== index,
                                        ),
                                      );
                                    } else {
                                      void setFieldValue("days_of_week", [
                                        ...(values?.days_of_week ?? []),
                                        index,
                                      ]);
                                    }
                                  }}
                                >
                                  {day[0]}
                                </Button>
                              );
                            })}
                          </div>
                        )}

                        {touched.days_of_week && errors.days_of_week ? (
                          <p className="text-xs text-pd-danger-500">
                            {errors.days_of_week}
                          </p>
                        ) : (
                          ""
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5">
                  <div className="pb-2">
                    <span className="text-[20px] font-semibold">Locations</span>
                    <div>
                      {errors.available_at_location_ids ? (
                        <div className="pt-1 text-xs text-pd-danger-500">
                          {touched.available_at_location_ids &&
                            errors.available_at_location_ids}
                        </div>
                      ) : null}
                    </div>
                  </div>
                  <SearchBar
                    showSearchIcon
                    placeholder="Search store name"
                    handler={setLocationFilter}
                  />

                  <div className="flex flex-col gap-2 py-5">
                    {showAllLocationsOption && locationFilter.length < 1 && (
                      <Checkbox
                        isDisabled={false}
                        isSelected={values.available_at_all_locations}
                        onValueChange={async (checked) => {
                          await setFieldValue(
                            "available_at_all_locations",
                            checked,
                          );
                        }}
                        key={"select_all"}
                        data-cy={"banner_all_location"}
                      >
                        All locations
                      </Checkbox>
                    )}
                    {filteredLocations.map((location, index) => (
                      <Checkbox
                        data-cy={`location_${index}`}
                        isDisabled={values.available_at_all_locations}
                        isSelected={
                          values.available_at_location_ids?.includes(
                            location.location_id,
                          ) || values.available_at_all_locations
                        }
                        onValueChange={async () => {
                          if (
                            values.available_at_location_ids?.includes(
                              location.location_id,
                            )
                          ) {
                            const idx =
                              values.available_at_location_ids?.findIndex(
                                (id) => id === location.location_id,
                              );
                            values.available_at_location_ids.splice(idx, 1);
                            await setFieldValue(
                              "available_at_location_ids",
                              values.available_at_location_ids,
                            );
                          } else {
                            const val = [
                              ...(values.available_at_location_ids ?? []),
                              location.location_id,
                            ];
                            await setFieldValue(
                              "available_at_location_ids",
                              val,
                            );
                          }
                        }}
                        key={location.location_id}
                      >
                        {location.name}
                      </Checkbox>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-[20px] font-semibold">
                    Banner style
                  </span>
                  <RadioGroup
                    value={values.style_type ?? ""}
                    onChange={async (e) => {
                      await setFieldValue("style_type", e.target.value);
                    }}
                  >
                    {isPopUpBanner(values.type) ? (
                      <div className="flex items-center gap-4">
                        <Radio
                          value={""}
                          labelClass="!text-sm text-[#202223] leading-6 mt-1"
                        >
                          Without image
                        </Radio>
                        <Radio
                          value={CONSUMER_NOTIFICATION_IMAGE_TYPES.IMAGE}
                          labelClass="!text-sm text-[#202223] leading-6 mt-1"
                        >
                          With image
                        </Radio>
                        <Radio
                          value={CONSUMER_NOTIFICATION_IMAGE_TYPES.VIDEO}
                          labelClass="!text-sm text-[#202223] leading-6 mt-1"
                        >
                          With video
                        </Radio>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="w-[320px]">
                          <Radio
                            value={CONSUMER_NOTIFICATION_IMAGE_TYPES.ICON}
                            labelClass="!text-sm text-[#202223] leading-6 mt-1"
                          >
                            Icon banner
                          </Radio>
                          <div
                            className={`mt-2 flex h-[102px] w-full max-w-[320px] items-center gap-3 rounded-md border-1 px-2 py-5 ${
                              values.style_type ===
                              CONSUMER_NOTIFICATION_IMAGE_TYPES.ICON
                                ? "border-[#0171EA]"
                                : "border-[#AEB4B9]"
                            }`}
                          >
                            <div>
                              <Skeleton className="flex size-10 rounded-full" />
                            </div>
                            <div className="flex w-full flex-col gap-2">
                              <Skeleton className="h-6 w-full rounded-[32px]" />
                              <Skeleton className="h-2 w-full rounded-[32px]" />
                            </div>
                          </div>
                        </div>
                        <div className="w-[320px]">
                          <Radio
                            value={CONSUMER_NOTIFICATION_IMAGE_TYPES.IMAGE}
                            labelClass="!text-sm text-[#202223] leading-6 mt-1"
                          >
                            Image banner
                          </Radio>
                          <div
                            className={`mt-2 flex h-[102px] w-full max-w-[320px] items-center gap-3 rounded-md border-1 p-2 ${
                              values.style_type ===
                              CONSUMER_NOTIFICATION_IMAGE_TYPES.IMAGE
                                ? "border-[#0171EA]"
                                : "border-[#AEB4B9]"
                            }`}
                          >
                            <div className="flex w-full flex-col gap-2">
                              <Skeleton className="h-5 w-full rounded-[32px]" />
                              <Skeleton className="h-2 w-full rounded-[32px]" />
                              <Skeleton className="mt-3 h-6 w-2/3 rounded-[32px]" />
                            </div>
                            <div>
                              <Skeleton className="flex size-20 rounded-md" />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </RadioGroup>
                </div>
                {values.style_type ===
                  CONSUMER_NOTIFICATION_IMAGE_TYPES.IMAGE && (
                  <div className="mt-5">
                    {isPopUpBanner(values.type) ? (
                      <>
                        {touched.images && errors.images ? (
                          <div className="pb-3 text-xs text-pd-danger-500">
                            {errors.images}
                          </div>
                        ) : null}
                        <div className="flex w-full flex-wrap justify-start gap-4">
                          {values?.images?.map((item, index) => {
                            return (
                              <div
                                key={index}
                                className="flex h-full w-[9.4rem] flex-col gap-4 rounded-[21.73px] bg-cover bg-no-repeat"
                              >
                                <div className="flex h-[8.5rem] flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#BABFC3] bg-white p-1 lg:flex-row">
                                  <Image
                                    style={{
                                      height: "6rem",
                                      objectFit: "cover",
                                    }}
                                    width={80}
                                    height={60}
                                    as={NextImage}
                                    isZoomed
                                    src={item}
                                    alt={`Image`}
                                  />
                                </div>
                                <div className="flex w-full items-center justify-center gap-2">
                                  <div className="flex size-[2.50rem] items-center justify-center rounded-md border border-[#D2D5D8] bg-[#FAFBFB] hover:cursor-pointer">
                                    <Button
                                      variant="light"
                                      color="default"
                                      isIconOnly
                                      onClick={async () => {
                                        if (isDisabled) {
                                          return toast.error(
                                            "You do not have permission to delete images",
                                          );
                                        }
                                        const temp = values.images || [];
                                        temp.splice(index, 1);
                                        await setFieldValue("images", temp);
                                      }}
                                    >
                                      <BiTrash />
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                          {(!values?.images ||
                            (values?.images && values?.images?.length < 4)) && (
                            <div className="flex h-[8.5rem]  w-[10.4rem] flex-col gap-4 ">
                              <FileUploadInput
                                upload={logoUpload}
                                value={values.image}
                                store_id={store?.store_id}
                                handleChange={async (value) => {
                                  const oldImages = values.images || [];
                                  await setFieldValue("images", [
                                    ...oldImages,
                                    value,
                                  ]);
                                }}
                                dimension={IMAGE_DIMENSIONS.IMAGE_BACKGROUND}
                                showCropper
                                type={UPLOAD_TYPES.BANNER_IMAGE}
                              />
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div>
                        <FileUploadInput
                          showChangeImage={true}
                          upload={logoUpload}
                          value={values.image}
                          store_id={store?.store_id}
                          handleChange={async (value) => {
                            await setFieldValue("image", value);
                          }}
                          dimension={IMAGE_DIMENSIONS.IMAGE_BACKGROUND}
                          showCropper
                          type={UPLOAD_TYPES.BANNER_IMAGE}
                        />
                        <div>
                          {touched.image && errors.image ? (
                            <div className="pt-1 text-xs text-pd-danger-500">
                              {errors.image}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {values.style_type ===
                  CONSUMER_NOTIFICATION_IMAGE_TYPES.VIDEO &&
                  isPopUpBanner(values.type) && (
                    <Input
                      id="video"
                      name="video"
                      type="text"
                      label="Youtube Video Embed URL"
                      placeholder="Enter URL"
                      description=""
                      value={values?.video}
                      isDisabled={isDisabled}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      errorMessage={
                        touched?.video && errors?.video ? errors?.video : ""
                      }
                      className="pt-5"
                    />
                  )}

                {values.type === CONSUMER_NOTIFICATION_TYPES.ANNOUNCEMENTS &&
                  !isEdit && (
                    <div className="flex flex-col gap-[10px] pt-5">
                      <span className="text-[20px] font-medium">
                        Button link
                      </span>
                      <div className="grid grid-cols-2 items-center gap-2">
                        <Select
                          label="Link to"
                          placeholder="Select link type"
                          disallowEmptySelection
                          value={selectedLinkType}
                          data={Object.entries(linkTypes).map(([, v]) => ({
                            key: v,
                            value: v,
                            label: v.replaceAll("_", " "),
                          }))}
                          onChange={(e) => {
                            const type = e.target.value;
                            setSelectedLinkType(type);
                            if (type !== linkTypes.NONE) {
                              void setFieldValue("link", {
                                ...values.link,
                                type,
                              });
                            }
                          }}
                          selectedKeys={[selectedLinkType]}
                          labelClass={
                            touched?.type && errors?.type ? "pb-2" : ""
                          }
                          isDisabled={values.is_editing || isDisabled}
                          errorMessage={
                            errors.type && touched.type ? errors.type : ""
                          }
                          triggerClass="capitalize shadow-none"
                          className={
                            selectedLinkType === linkTypes.NONE
                              ? "col-span-2"
                              : ""
                          }
                        />
                        {selectedLinkType === linkTypes.EXTERNAL_URL && (
                          <Input
                            id="link_url"
                            name="link_url"
                            type="text"
                            label="URL"
                            placeholder="Enter URL"
                            description=""
                            value={values?.link?.url}
                            isDisabled={isDisabled}
                            onChange={(
                              e: React.ChangeEvent<HTMLInputElement>,
                            ) => {
                              void setFieldValue("link", {
                                ...values.link,
                                url: e.target.value,
                              });
                            }}
                            onBlur={handleBlur}
                            errorMessage={
                              touched?.link && errors?.link ? errors?.link : ""
                            }
                          />
                        )}
                        {selectedLinkType === linkTypes.ITEM && (
                          <>
                            <SelectPostItem
                              onSelectProduct={(product) => {
                                void setFieldValue("link", {
                                  ...values.link,
                                  url: createPostDeepLink(
                                    selectedLinkType,
                                    product?.product_id,
                                  ),
                                });
                              }}
                              product_id={getDeepLinkId(
                                String(values?.link?.url),
                              )}
                              errorMessage={
                                touched.link && errors.link ? errors.link : null
                              }
                            />
                          </>
                        )}
                        {selectedLinkType === linkTypes.STORE_CREDIT && (
                          <SelectPostStoreCredit
                            onSelect={(plan) => {
                              void setFieldValue("link", {
                                ...values.link,
                                url: createPostDeepLink(
                                  selectedLinkType,
                                  plan?.plan_id,
                                ),
                              });
                            }}
                            plan_id={getDeepLinkId(String(values?.link?.url))}
                            errorMessage={
                              touched.link && errors.link ? errors.link : null
                            }
                          />
                        )}
                        {selectedLinkType === linkTypes.SUBSCRIPTION_PLAN && (
                          <SelectPostSubscriptionPlan
                            onSelect={(plan) => {
                              void setFieldValue("link", {
                                ...values.link,
                                url: createPostDeepLink(
                                  selectedLinkType,
                                  plan?.subscription_plan_id,
                                ),
                              });
                            }}
                            subscription_plan_id={getDeepLinkId(
                              String(values?.link?.url),
                            )}
                            errorMessage={
                              touched.link && errors.link ? errors.link : null
                            }
                          />
                        )}
                        {selectedLinkType === linkTypes.APP_PAGE && (
                          <SelectPostAppPage
                            onSelect={(page) => {
                              void setFieldValue(
                                "link",
                                createPostDeepLink(selectedLinkType, page?.key),
                              );
                            }}
                            page_id={getDeepLinkId(String(values?.link?.url))}
                            errorMessage={
                              touched.link && errors.link ? errors.link : null
                            }
                          />
                        )}
                      </div>

                      {selectedLinkType !== linkTypes.NONE && (
                        <div>
                          <Input
                            id="button_text"
                            name="button_text"
                            type="text"
                            label="Button text"
                            placeholder="Enter URL"
                            description=""
                            value={values?.link?.button_text}
                            isDisabled={isDisabled || !!isEdit}
                            onChange={(
                              e: React.ChangeEvent<HTMLInputElement>,
                            ) => {
                              void setFieldValue("link", {
                                ...values.link,
                                button_text: e.target.value,
                              });
                            }}
                            onBlur={handleBlur}
                            errorMessage={
                              touched?.link && errors?.link ? errors?.link : ""
                            }
                          />
                        </div>
                      )}
                    </div>
                  )}
              </Form>
            </Modal>
            {aiGeneratorModalController.isOpen && (
              <AiModal
                controller={aiGeneratorModalController}
                onPromptChange={(generatedText: string) => {
                  if (aiGeneratorModalController.modalData) {
                    setFieldValue(
                      `${aiGeneratorModalController.modalData}`,
                      generatedText,
                    );
                  }
                }}
              />
            )}
          </>
        )}
      </Formik>
      {previewBannerController?.isOpen && (
        <PreviewBanner controller={previewBannerController} />
      )}
    </div>
  );
};

export default CreateAnnouncement;
