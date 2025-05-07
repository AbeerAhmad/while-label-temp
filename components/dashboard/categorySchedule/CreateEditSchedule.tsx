import { Divider } from "@nextui-org/react";
import { format, parse } from "date-fns";
import { Form, Formik, FormikHelpers } from "formik";
import React, { FC, Fragment, useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";

import CategoryTimeScheduleForm from "@/components/forms/CategoryTimeScheduleForm";
import ChooseCategory from "@/components/v2/ChooseCategory";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import SelectLocations from "@/components/v2/SelectLocations";
import TextArea from "@/components/v2/TextArea";
import { DAYS_OF_THE_WEEK } from "@/config/constants";
import sessionConfig from "@/config/session";
import {
  useCreateCategorySchedule,
  useEditCategorySchedule,
} from "@/hooks/mutations/categorySchedules/useCategorySchedules";
import useGetCategories from "@/hooks/queries/categories/useGetCategories";
import { useGetAllCategorySchedules } from "@/hooks/queries/categorySchedules/useCategorySchedulesQuery";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import {
  ClientCategoryHours,
  CreateCategoryScheduleType,
} from "@/types/CategorySchedule";
import { ModalHook } from "@/types/UseModal";
import { clearUndefinedAndNull, getFromLocalStorage } from "@/utils";
import { groupCategoryScheduleByCategory } from "@/utils/categorySchedule";
import { convertTime12to24 } from "@/utils/timeMask/timeFormatter";
import { CategoryTimeScheduleInitialState } from "@/utils/timeMask/timeInitialState";
import { categoryScheduleSchema } from "@/validations";
import AiButton from "@/components/AiButton";
import useModal from "@/hooks/v2/useModal";
import AiModal from "@/components/AiModal";
const initialScheduleData: CreateCategoryScheduleType = {
  category_id: "",
  name: "",
  description: "",
  all_locations: false,
  location_ids: [],
  timesSchedule: CategoryTimeScheduleInitialState,
};

const CreateEditSchedule: FC<{
  controller: ModalHook<{ schedule?: CreateCategoryScheduleType }>;
}> = ({ controller }) => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const createCategorySchedule = useCreateCategorySchedule();
  const editCategorySchedule = useEditCategorySchedule();
  const [disabledLocations, setDisabledLocations] = useState<string[]>([]);
  const { hasPermission, canUserMutate } = usePermissions(user);
  const { data: categoryScheduleList } = useGetAllCategorySchedules();
  const toast = useToast();
  const editScheduleData = controller?.modalData?.schedule || null;
  const createCategorySchedulePermissions = hasPermission(
    "categorySchedules:create",
  );
  const { data: categoriesList } = useGetCategories({
    searchQuery: "",
  });

  const [initialCategoryScheduleData, setInitialCategorySchedule] =
    useState<CreateCategoryScheduleType>(initialScheduleData);
  const modifyPayload = (arr: ClientCategoryHours[]) => {
    const payload = arr.map((item) => {
      return {
        day: item.dateIndex,
        ...(item?.all_day
          ? {
              all_day: item?.all_day,
            }
          : {
              start_time:
                convertTime12to24(
                  `${String(item?.start_time)} ${String(
                    item?.start_time_period,
                  )}`,
                ) ?? "",
              end_time:
                convertTime12to24(
                  `${String(item?.end_time)} ${String(item?.end_time_period)}`,
                ) ?? "",
            }),

        show: item?.show,
      };
    });
    return payload;
  };
  const { data: locationList } = useGetLocations();
  const upsertCategorySchedule = (
    values: typeof initialCategoryScheduleData,
    helpers: FormikHelpers<typeof initialCategoryScheduleData>,
  ) => {
    if (!createCategorySchedulePermissions) {
      controller.closeModal();
      toast.error("Insufficient permission to schedule a category");
      return;
    }

    if (!canUserMutate(values.location_ids ?? [], values.all_locations)) {
      return toast.error("Insufficient location permission scope ");
    }
    if (
      values?.timesSchedule &&
      values?.timesSchedule.some((hour) => hour.error)
    ) {
      toast.error("Validation error, your data has invalid times.");
      return;
    }

    const allLocationExist =
      values?.location_ids?.length === locationList?.total;
    const payload = clearUndefinedAndNull<CreateCategoryScheduleType>({
      category_id: values?.category_id,
      name: values?.name,
      description: values?.description,
      days_of_week: modifyPayload(
        values?.timesSchedule as ClientCategoryHours[],
      ),
      all_locations: allLocationExist,
      ...(!allLocationExist && {
        location_ids: values?.location_ids,
      }),
      ...(editScheduleData && {
        ids: editScheduleData?.ids || [],
      }),
    });
    if (editScheduleData) {
      editCategorySchedule.mutate(payload, {
        onSuccess: () => {
          controller.closeModal();
          helpers.resetForm();
        },
        onSettled: () => {
          helpers.setSubmitting(false);
        },
      });
      return;
    }
    createCategorySchedule.mutate(payload, {
      onSuccess: () => {
        controller.closeModal();
        helpers.resetForm();
      },
      onSettled: () => {
        helpers.setSubmitting(false);
      },
    });
  };
  const getTimeInFormat = (time: string, timeFormat = "h:mm") => {
    return format(parse(String(time), "HH:mm", new Date()), timeFormat);
  };
  const aiGeneratorModalController = useModal();
  useEffect(() => {
    if (editScheduleData) {
      const timeSchedule = editScheduleData?.days_of_week?.map(
        (scheduleTime) => {
          const start_time = scheduleTime?.start_time
            ? getTimeInFormat(scheduleTime?.start_time)
            : "12:00";
          const end_time = scheduleTime?.end_time
            ? getTimeInFormat(scheduleTime?.end_time)
            : "11:59";
          const start_time_period = scheduleTime?.start_time
            ? getTimeInFormat(scheduleTime?.start_time, "a")
            : "AM";
          const end_time_period = scheduleTime?.end_time
            ? getTimeInFormat(scheduleTime?.end_time, "a")
            : "PM";
          return {
            id: uuidv4(),
            day: DAYS_OF_THE_WEEK[scheduleTime?.day],
            dateIndex: scheduleTime?.day,
            start_time,
            end_time,
            start_time_period,
            end_time_period,
            touched: false,
            error: null,
            show: scheduleTime?.show || false,
            all_day: scheduleTime?.all_day || false,
          };
        },
      );
      setInitialCategorySchedule({
        ...editScheduleData,
        location_ids: editScheduleData?.all_locations
          ? locationList?.locations?.map((location) => location?.location_id) ||
            []
          : editScheduleData?.location_ids,
        timesSchedule: timeSchedule ?? [],
      });
    }
  }, [editScheduleData]);

  return (
    <>
      <Formik
        initialValues={initialCategoryScheduleData}
        validationSchema={categoryScheduleSchema}
        onSubmit={upsertCategorySchedule}
        enableReinitialize={true}
        validateOnChange={true}
      >
        {({
          values,
          setFieldValue,
          handleChange,
          handleBlur,
          touched,
          isSubmitting,
          errors,
          handleSubmit,
        }) => (
          <Fragment>
            <Modal
              onOpen={controller.openModal}
              isOpen={controller.isOpen}
              onOpenChange={controller.onOpenChange}
              onClose={controller.closeModal}
              size="full"
              title={editScheduleData ? "Edit a schedule" : "Create a schedule"}
              bodyClass={"overflow-y-auto"}
              showOpenButton={false}
              successButtonLoader={
                createCategorySchedule?.isPending ||
                editCategorySchedule?.isPending
              }
              isDisabled={isSubmitting || !createCategorySchedulePermissions}
              handleSubmit={handleSubmit}
              successButtonLabel={editScheduleData ? "Update" : "Save"}
            >
              <div className="mt-7 flex items-center justify-center">
                <div className=" w-full lg:w-[924px]">
                  <Form>
                    <div className="flex w-full flex-col gap-2">
                      <div className=" pb-2 pt-6 flex flex-col items-center gap-4 md:flex-row">
                        <Input
                          id="name"
                          name="name"
                          type="text"
                          label="Schedule name"
                          placeholder="Enter schedule name"
                          description="This is an internal name"
                          value={values?.name}
                          isDisabled={!createCategorySchedulePermissions}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          errorMessage={
                            touched?.name && errors?.name ? errors?.name : ""
                          }
                          endContent={
                            <AiButton
                              onClick={() =>
                                aiGeneratorModalController.openModal("name")
                              }
                              className="max-w-fit p-0 min-w-12 min-h-4 h-8"
                            />
                          }
                        />
                      </div>
                      <div className=" pt-4 relative w-full">
                        <TextArea
                          id="description"
                          label="Description"
                          name="description"
                          placeholder="Enter description"
                          isDisabled={!createCategorySchedulePermissions}
                          value={values?.description}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          errorMessage={
                            touched?.description && errors?.description
                              ? errors?.description
                              : ""
                          }
                        />
                        <AiButton
                          title="Generate"
                          onClick={() =>
                            aiGeneratorModalController.openModal("description")
                          } // Pass 'body' or any name here
                          className="ml-3 mb-3 p-2 absolute top-36"
                        />
                      </div>
                      <Divider className="mt-5" />
                      <div className="flex gap-5">
                        <ChooseCategory
                          error={
                            touched?.category_id && errors?.category_id
                              ? errors?.category_id
                              : ""
                          }
                          selectedCategory={String(values?.category_id)}
                          onSelect={async (category_id) => {
                            if (category_id === editScheduleData?.category_id) {
                              const location_ids =
                                editScheduleData?.all_locations
                                  ? locationList?.locations?.map(
                                      (location) => location?.location_id,
                                    ) || []
                                  : editScheduleData?.location_ids;
                              await setFieldValue("location_ids", location_ids);
                              await setFieldValue("category_id", category_id);
                              return null;
                            }
                            const category = categoriesList?.categories?.find(
                              (item) => item?.category_id === category_id,
                            );
                            const groupList = groupCategoryScheduleByCategory(
                              categoryScheduleList ?? [],
                            );
                            const requireGroup = groupList?.find(
                              ([name]) =>
                                name === `Category: ${String(category?.name)}`,
                            ) || ["", []];
                            if (requireGroup[1]?.length) {
                              const requireEntry = requireGroup[1].find(
                                (item) => item?.category_id === category_id,
                              );
                              if (requireEntry?.all_locations) {
                                setDisabledLocations(
                                  locationList?.locations?.map(
                                    (location) => location?.location_id,
                                  ) ?? [],
                                );
                              } else {
                                setDisabledLocations(
                                  requireEntry?.location_ids ?? [],
                                );
                              }
                            } else {
                              setDisabledLocations([]);
                            }
                            await setFieldValue("location_ids", []);
                            await setFieldValue("category_id", category_id);
                          }}
                        />
                        <SelectLocations
                          error={
                            touched?.location_ids && errors?.location_ids
                              ? errors?.location_ids
                              : ""
                          }
                          allDisabled={!values?.category_id}
                          disabledIds={disabledLocations}
                          selectedLocations={values?.location_ids ?? []}
                          onSelect={async (locationIds) => {
                            await setFieldValue("location_ids", locationIds);
                          }}
                        />
                      </div>
                      <Divider className="mt-5" />
                      <div>
                        <h3 className="my-4 font-medium">
                          Day/Time/Availability
                        </h3>
                        <div>
                          <CategoryTimeScheduleForm
                            timesSchedule={
                              values?.timesSchedule as ClientCategoryHours[]
                            }
                            setTimesSchedule={async (data) => {
                              await setFieldValue("timesSchedule", data);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </Form>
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

export default CreateEditSchedule;
