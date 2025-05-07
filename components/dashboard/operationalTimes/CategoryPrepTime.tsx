import { Divider, Link } from "@nextui-org/react";
import type { FC, ReactNode } from "react";
import React, { useEffect, useState } from "react";
import * as Yup from "yup";

import InfoBanner from "@/components/InfoBanner";
import Accordion from "@/components/v2/Accordion";
import ChooseCategory from "@/components/v2/ChooseCategory";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import SelectLocations from "@/components/v2/SelectLocations";
import Table from "@/components/v2/Table";
import {
  useCreateCategoryPrepTime,
  useDeleteCategoryPrepTime,
} from "@/hooks/mutations/prepTime/usePrepTimeMutations";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import { useGetCategoryPrepTimes } from "@/hooks/queries/prepTime/usePrepTimesQuery";
import { useGetCurrentUser } from "@/hooks/queries/user/useCurrentUser";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { PageLayout } from "@/types";
import { CategoryPreparationTimeType } from "@/types/PreparationTime";
import { getErrorMessage } from "@/utils";
import { CategoryPrepTimeSchema } from "@/validations/prepTime";

type categoryPrepTimeTableType = {
  locations: string;
  prepTime: string;
  category: string;
  actionBtn: ReactNode;
  key: string;
};

const categoryPrepTimeTableColumns = [
  {
    key: "category",
    label: "Category",
  },
  {
    key: "locations",
    label: "Locations",
  },
  {
    key: "prepTime",
    label: "Prep time",
  },
  {
    key: "actionBtn",
    label: "",
  },
];

const CategoryPrepTime: FC & PageLayout = () => {
  const { data: user = null } = useGetCurrentUser();
  const toast = useToast();
  const { data, isLoading, isError, error, isPlaceholderData } =
    useGetCategoryPrepTimes();
  const categoryPrepTimes = data || [];
  const { hasPermission, canUserMutate } = usePermissions(user);
  const updateOperationalTimesPermissions = hasPermission(
    "operationalTimes:update",
  );
  const categoryPrepTimeModal = useModal();
  const deleteCategoryPrepTimeController =
    useModal<CategoryPreparationTimeType>();

  const [categoryPrepTime, setCategoryPrepTime] = useState<number>(0);
  const [categoryPrepTimeTableData, setCategoryPrepTimeTableData] = useState<
    categoryPrepTimeTableType[]
  >([]);
  const createCategoryPrepTime = useCreateCategoryPrepTime();
  const deleteCategoryPrepTime = useDeleteCategoryPrepTime();
  const { data: locationList } = useGetLocations();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [disabledLocations, setDisabledLocations] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);

  const skeleton = useSkeleton();
  const loading =
    createCategoryPrepTime?.isPending || deleteCategoryPrepTime?.isPending;
  if (isError) {
    toast.error(getErrorMessage(error));
  }

  useEffect(() => {
    if (categoryPrepTimes) {
      const data = categoryPrepTimes.map(
        (prepTime: CategoryPreparationTimeType, index: number) => {
          const category = prepTime?.category_name ?? "";
          const locations = prepTime.all_locations
            ? "All locations"
            : prepTime?.location_ids?.length
              ? `${prepTime?.location_ids?.length} location${
                  prepTime?.location_ids?.length > 1 ? "s" : ""
                }`
              : "";

          const prepTimeValue =
            prepTime.preptime_in_minutes === 0
              ? "ASAP"
              : `${prepTime.preptime_in_minutes} mins`;
          const actionBtn = (
            <Link
              onClick={() => {
                deleteCategoryPrepTimeController.openModal(prepTime);
              }}
              isDisabled={!updateOperationalTimesPermissions}
              className={`cursor-pointer text-sm text-[#D82C0D]`}
              data-cy={`delete_category_preptime_${index}`}
            >
              Delete
            </Link>
          );
          return {
            category,
            locations,
            prepTime: prepTimeValue ?? "",
            actionBtn,
            key: prepTime.preptime_id ?? "",
          };
        },
      );

      setCategoryPrepTimeTableData(data);
    }
  }, [data, updateOperationalTimesPermissions]);

  const resetPrepTimeStates = () => {
    setSelectedCategories([]);
    setSelectedLocations([]);
    setCategoryPrepTime(0);
  };

  const handlePrepTimeSubmit = async () => {
    const isAllLocationSelected =
      locationList?.locations?.length === selectedLocations?.length;

    if (!canUserMutate(selectedLocations ?? [], isAllLocationSelected)) {
      return toast.error("Insufficient location permission scope ");
    }
    try {
      const payload = selectedCategories?.map((catId) => {
        return {
          category_id: catId,
          ...(!isAllLocationSelected && {
            location_ids: selectedLocations,
          }),
          all_locations: isAllLocationSelected,
          preptime_in_minutes: categoryPrepTime,
        };
      });
      await CategoryPrepTimeSchema.validate(payload);
      createCategoryPrepTime.mutate(payload, {
        onSuccess: () => {
          resetPrepTimeStates();
          categoryPrepTimeModal.closeModal();
        },
      });
    } catch (error) {
      if (error instanceof Yup.ValidationError) {
        toast.error(error.errors[0]);
      } else {
        toast.error(getErrorMessage(error));
      }
    }
  };
  const handleDeletePrepTime = () => {
    if (!updateOperationalTimesPermissions) {
      return toast.error(
        "Insufficient permission to delete the category prep time.",
      );
    }
    if (
      !canUserMutate(
        deleteCategoryPrepTimeController.modalData?.location_ids ?? [],
        deleteCategoryPrepTimeController.modalData?.all_locations,
      )
    ) {
      return toast.error("Insufficient location permission scope ");
    }

    if (deleteCategoryPrepTimeController.modalData) {
      deleteCategoryPrepTime.mutate(
        String(deleteCategoryPrepTimeController.modalData.preptime_id),
        {
          onSuccess: () => {
            deleteCategoryPrepTimeController.closeModal();
          },
        },
      );
    }
  };
  return (
    <>
      <div className=" pt-2  md:pt-0">
        {isLoading ? (
          skeleton.list()
        ) : (
          <Accordion className="bg-white" title={"Category Prep time"}>
            <div className="pt-2">
              <InfoBanner
                title="When the busy mode is deactivated, the system will automatically opt for the category preparation time."
                message="If multiple preparation times are available, priority will be given to the category prep time rather than the store prep time. When the busy mode is activated, it will take precedence over the category prep time."
                className="bg-[#EBF9FC] py-4 text-sm font-normal"
                innerClass="px-4"
                iconColor={"#2C6ECB"}
                filled={true}
              />
            </div>
            <div className="py-4">
              {categoryPrepTimeTableData.length > 0 && (
                <Table
                  removeWrapper
                  className="overflow-x-auto"
                  columns={categoryPrepTimeTableColumns}
                  rows={categoryPrepTimeTableData}
                  isLoading={isLoading || isPlaceholderData}
                />
              )}
            </div>

            <Modal
              isDismissable={false}
              handleSubmit={handlePrepTimeSubmit}
              placement="top"
              title="Add category prep time"
              size="3xl"
              openButtonLabel="Add prep time"
              successButtonLoader={loading}
              onClose={() => {
                resetPrepTimeStates();
                categoryPrepTimeModal?.closeModal();
              }}
              successButtonLabel={
                categoryPrepTimeModal?.modalData?.isEdit ? "Update" : "Save"
              }
              isDisabled={!updateOperationalTimesPermissions || loading}
              isOpenButtonDisabled={
                !updateOperationalTimesPermissions || loading
              }
              scrollBehavior="inside"
              isOpen={categoryPrepTimeModal?.isOpen}
              onOpen={categoryPrepTimeModal?.openModal}
              onOpenChange={categoryPrepTimeModal?.onOpenChange}
              successDataCy="submit_category_preptime"
              openButtonCyLabel="trigger_create_category_modal"
            >
              <div>
                <div className="flex flex-col gap-4 pb-4">
                  <h2 className="text-xl font-medium">Prep time</h2>
                  <div className="text-md flex items-center gap-2">
                    <p className="pr-2">
                      {selectedLocations?.length ===
                      locationList?.locations?.length
                        ? "Set prep time for all locations to"
                        : "Set prep time to"}
                    </p>
                    <div className="max-w-20">
                      <Input
                        inputWrapperClass={"!px-0"}
                        inputClass="text-center"
                        name="category_preptime"
                        step={5}
                        min={0}
                        type="number"
                        disabled={!updateOperationalTimesPermissions}
                        value={`${categoryPrepTime}`}
                        onValueChange={(value) =>
                          setCategoryPrepTime(Number(value))
                        }
                      />
                    </div>
                    <p>mins</p>
                  </div>
                </div>
                <Divider />

                <div className="flex gap-5">
                  <ChooseCategory
                    title="Categories"
                    error={""}
                    multiple={
                      categoryPrepTimeModal?.modalData?.isEdit ? false : true
                    }
                    selectedCategory={selectedCategories}
                    onSelect={(value) => {
                      const ids = locationList?.locations?.map(
                        (location) => location?.location_id,
                      );
                      const result = (value as string[])?.flatMap((catId) =>
                        (
                          categoryPrepTimes?.filter(
                            (item) => item?.category_id === catId,
                          ) || []
                        )
                          ?.map((cat) =>
                            cat?.all_locations ? ids : cat.location_ids,
                          )
                          .flatMap((item) => item || []),
                      );
                      setDisabledLocations(result || []);
                      setSelectedCategories(value as string[]);
                    }}
                    categoryDataCy={"preptimeCategory"}
                  />
                  <SelectLocations
                    error={""}
                    disabledIds={disabledLocations}
                    allDisabled={selectedCategories?.length === 0}
                    selectedLocations={selectedLocations}
                    onSelect={(value) => {
                      setSelectedLocations(value);
                    }}
                    locationDataCy={"preptimeLocation"}
                  />
                </div>
              </div>
            </Modal>
          </Accordion>
        )}
      </div>
      <ConfirmationModal
        title="Delete category prep time?"
        onOpen={deleteCategoryPrepTimeController.openModal}
        isOpen={deleteCategoryPrepTimeController.isOpen}
        onOpenChange={deleteCategoryPrepTimeController.onOpenChange}
        onClose={deleteCategoryPrepTimeController.closeModal}
        handleSubmit={handleDeletePrepTime}
        successButtonLoader={loading}
        confirmButtonCyLabel="confirm_delete_category_preptime"
      >
        <h1 className="py-4">
          Are you sure you want to delete this category prep time?
        </h1>
      </ConfirmationModal>
    </>
  );
};

export default CategoryPrepTime;
