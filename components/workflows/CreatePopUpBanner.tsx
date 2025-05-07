import { Image, Tab, Tabs } from "@nextui-org/react";
import { FormikProps } from "formik";
import NextImage from "next/image";
import React, { FC, useState } from "react";
import { BiTrash } from "react-icons/bi";

import CustomDateInput from "@/components/CustomDateInput";
import Button from "@/components/v2/Button";
import Checkbox from "@/components/v2/Checkbox";
import DatePicker from "@/components/v2/DatePicker";
import FileUploadInput from "@/components/v2/FileUploadInput";
import Input from "@/components/v2/Input";
import Radio from "@/components/v2/Radio";
import RadioGroup from "@/components/v2/RadioGroup";
import SearchBar from "@/components/v2/SearchBar";
import TextArea from "@/components/v2/TextArea";
import {
  CONSUMER_NOTIFICATION_IMAGE_TYPES,
  CONSUMER_NOTIFICATION_TYPES,
  DAYS_OF_THE_WEEK,
  DEBOUNCE_TIME,
  IMAGE_DIMENSIONS,
  MAX_IMAGE_SIZE,
  UPLOAD_TYPES,
} from "@/config/constants";
import sessionConfig from "@/config/session";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import useDebounce from "@/hooks/useDebounce";
import useFileUpload from "@/hooks/useFileUpload";
import { useFilteredLocations } from "@/hooks/useFilteredLocations";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { getFromLocalStorage } from "@/utils";

type Props = {
  formik: FormikProps<{
    body: string;
    type: string;
    show_at: null | Date;
    hide_at: null | Date;
    is_editing: false;
    available_at_all_locations: boolean;
    available_at_location_ids: string[] | null;
    days_of_week: number[];
    style_type: string;
    image: string;
    video: string;
    images: string[];
  }>;
  onSkipChange: (skip: boolean) => void;
  skipped: boolean;
};

const CreateBanner: FC<Props> = ({ formik, onSkipChange, skipped }) => {
  const { values, errors, touched, setFieldValue, handleChange, handleBlur } =
    formik;

  const toast = useToast();
  const [locationFilter, setLocationFilter] = useState<string>("");
  const debouncedLocationSearch = useDebounce(locationFilter, DEBOUNCE_TIME);

  const user = getFromLocalStorage<User>(sessionConfig.user);
  const storeId = getFromLocalStorage<string>(
    sessionConfig.activeStore,
  ) as string;

  const { hasPermission } = usePermissions(user);
  const createBannerPermissions = hasPermission("banner:create");

  const isDisabled = !createBannerPermissions;

  const { data } = useGetLocations(debouncedLocationSearch);
  const filteredLocations = useFilteredLocations(data?.locations);
  const showAllLocationsOption =
    filteredLocations.length === (data?.locations.length || 1);

  const logoUpload = useFileUpload({
    mimeTypes: ["image/jpeg", "image/png", "image/jpg"],
    maxSize: MAX_IMAGE_SIZE,
    maxDimension: IMAGE_DIMENSIONS.IMAGE_BACKGROUND,
  });

  return (
    <div>
      <div className="gao-2 flex w-full justify-between py-2">
        <h4>Would you like to schedule a pop-up banner?</h4>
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
        <>
          <div className="w-full">
            <div className={"flex flex-col gap-2 md:col-span-1"}>
              <div>
                <TextArea
                  label="Message"
                  name="body"
                  max={100}
                  placeholder="Enter message body"
                  value={values.body}
                  disabled={isDisabled}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={errors.body && touched.body ? errors.body : ""}
                />
              </div>
              {values.type ===
                CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Scheduled"] && (
                <div className="py-3">
                  <h2 className="text-xl font-medium">Days</h2>
                  <div className="flex flex-wrap items-start gap-5 py-4">
                    {DAYS_OF_THE_WEEK.map((day, index) => {
                      return (
                        <Button
                          type="button"
                          isIconOnly
                          variant="bordered"
                          color="default"
                          data-cy={`day_btn_${index}`}
                          disabled={!createBannerPermissions}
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

                  {touched.days_of_week && errors.days_of_week ? (
                    <p className="text-xs text-pd-danger-500">
                      {errors.days_of_week}
                    </p>
                  ) : (
                    ""
                  )}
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
                  If you do not select the start and end date, the pop-up banner
                  will be set for an indefinite period.
                </span>
              </>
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
                    await setFieldValue("available_at_all_locations", checked);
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
                      const idx = values.available_at_location_ids?.findIndex(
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
                      await setFieldValue("available_at_location_ids", val);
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
            <span className="text-[20px] font-semibold">Banner style</span>
            <RadioGroup
              value={values.style_type ?? ""}
              onChange={async (e) => {
                await setFieldValue("style_type", e.target.value);
              }}
            >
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
            </RadioGroup>
          </div>
          {values.style_type === CONSUMER_NOTIFICATION_IMAGE_TYPES.IMAGE && (
            <div className="mt-5">
              <div>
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
                            style={{ height: "6rem", objectFit: "cover" }}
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
                        store_id={storeId}
                        handleChange={async (value) => {
                          const oldImages = values.images || [];
                          await setFieldValue("images", [...oldImages, value]);
                        }}
                        dimension={IMAGE_DIMENSIONS.IMAGE_BACKGROUND}
                        showCropper
                        type={UPLOAD_TYPES.BANNER_IMAGE}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {values.style_type === CONSUMER_NOTIFICATION_IMAGE_TYPES.VIDEO && (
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
        </>
      )}
    </div>
  );
};
export default CreateBanner;
