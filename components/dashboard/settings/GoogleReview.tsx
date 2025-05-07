import { Divider, Tooltip } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import { Form, Formik } from "formik";
import React, { FC, ReactElement, useEffect, useState } from "react";
import * as Yup from "yup";

import FeatureToggle from "@/components/FeatureToggle";
import { RefreshIcon } from "@/components/svg/RefreshIcon";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import SearchBar from "@/components/v2/SearchBar";
import Table from "@/components/v2/Table";
import { FEATURE_FLAGS } from "@/config/constants";
import { useUpdateLocationGoogleReviewLinks } from "@/hooks/mutations/locations/useLocationMutation";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useFilteredLocations } from "@/hooks/useFilteredLocations";
import useModal from "@/hooks/v2/useModal";
import useSkeleton from "@/hooks/v2/useSkeleton";
import { LocationGoogleReviewPayload } from "@/types/Location";

import sessionConfig from "../../../config/session";
import usePermissions from "../../../hooks/v2/usePermissions";
import useToast from "../../../hooks/v2/useToast";
import { User } from "../../../types";
import { getFromLocalStorage } from "../../../utils";
import Accordion from "../../v2/Accordion";
import Button from "../../v2/Button";

type LocationTableType = {
  key: string;
  name: string;
  reviewLink: string;
};
type LocationFormType = {
  locationData: LocationTableType[];
};
export const LocationFormSchema = Yup.object().shape({
  locationData: Yup.array().of(
    Yup.object().shape({
      reviewLink: Yup.string().url("Invalid URL format"),
    }),
  ),
});

const LIMIT = 100;

const GoogleReview: FC = (): ReactElement => {
  const { data: store } = useGetActiveStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const toast = useToast();
  const [page, setPage] = useState(0);
  const { hasPermission } = usePermissions(user);
  const updateLocationsPermissions = hasPermission("locations:update");
  const queryClient = useQueryClient();
  const skeleton = useSkeleton();
  const infoModalController = useModal();
  const { data, isLoading, isPlaceholderData, isFetching } = useGetLocations(
    "",
    [],
    "desc",
    "active",
    page,
    LIMIT,
  );
  const locations = useFilteredLocations(data?.locations);
  const updateLocations = useUpdateLocationGoogleReviewLinks();
  const initialData: LocationFormType = {
    locationData: [],
  };
  const [initialValues, setInitialValues] =
    useState<LocationFormType>(initialData);

  useEffect(() => {
    if (store && locations) {
      setInitialValues({
        locationData: locations?.map((item) => ({
          reviewLink: item?.google_review_link,
          name: item?.name,
          key: item?.location_id,
        })),
      });
    }
  }, [store, data]);

  const handleSubmit = (values: LocationFormType) => {
    const locationData = values.locationData;
    const payload: LocationGoogleReviewPayload[] = locationData.map((item) => {
      return {
        google_review_link: item.reviewLink,
        location_id: item.key,
      };
    });
    updateLocations.mutate(
      { locations: payload },
      {
        onSuccess: () => {
          toast.success("Google review links updated successfully");
        },
      },
    );
  };

  const LocationTableColumns = [
    {
      key: "name",
      label: "Location name",
    },
    {
      key: "link",
      label: "Link",
    },
  ];
  const filterBySearch = (location: LocationTableType) => {
    return location.name.toLowerCase().includes(searchQuery.toLowerCase());
  };
  return (
    <div className="bg-white pb-4 md:p-4">
      <div className="flex flex-row items-center py-4 pl-13 shadow-sm  md:pl-0 md:pt-0 md:shadow-none">
        <h3 className="text-xl font-medium ">
          Google Review{" "}
          <span
            onClick={infoModalController.openModal}
            className="text-sm text-[#1F5199] hover:cursor-pointer"
            role="presentation"
          >
            Need help?
          </span>
        </h3>
      </div>
      <div className="mb-[50px] flex flex-col gap-5">
        <Formik
          initialValues={initialValues}
          onSubmit={handleSubmit}
          validateOnChange={true}
          validationSchema={LocationFormSchema}
          enableReinitialize
        >
          {({ values, errors, handleChange, dirty, isSubmitting }) => (
            <Accordion
              showOpenAccordion={true}
              contentClass="p-0"
              baseClass="!py-1"
              title={"Location Review"}
              triggerClass="items-start"
            >
              <Divider />
              <Form>
                <div className="p-5">
                  <FeatureToggle
                    displayFeatureName="google review"
                    featureFlag={FEATURE_FLAGS["Google Review Link"]}
                    permissionKey="featureFlag:update"
                  />
                  {!!store?.features_flag?.google_review && (
                    <div className="rounded-md bg-white pt-2">
                      <div className="flex w-full flex-1 flex-wrap items-center justify-end gap-2 rounded-t-md border-x border-t border-pd-gray-200 p-2 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
                        <div className={showSearchBar ? "flex-1" : ""}>
                          <SearchBar
                            placeholder="Search locations"
                            className="w-full min-w-fit"
                            buttonClass="w-[12rem] !min-w-full"
                            setActionButton={(value: boolean) => {
                              setShowSearchBar(value);
                              setSearchQuery("");
                            }}
                            actionButton={showSearchBar}
                            showActionButton={true}
                            handler={setSearchQuery}
                          />
                        </div>
                        <Tooltip color="foreground" showArrow content="Refresh">
                          <div
                            className={`${
                              showSearchBar ? "hidden sm:flex" : ""
                            }`}
                          >
                            <Button
                              onClick={() => {
                                void queryClient.invalidateQueries({
                                  queryKey: ["locations"],
                                });
                              }}
                              isLoading={isFetching}
                              isDisabled={isFetching}
                              variant="bordered"
                              color="default"
                              isIconOnly
                            >
                              <RefreshIcon />
                            </Button>
                          </div>
                        </Tooltip>
                      </div>
                      {isLoading ? (
                        skeleton.list()
                      ) : (
                        <Table
                          className="overflow-x-auto"
                          removeWrapper
                          baseClass="rounded-none border-x border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
                          thClass="!rounded-none bg-[#FAFBFB] border-b border-gray-200 text-black font-medium text-sm sm:py-4 py-6 "
                          columns={LocationTableColumns}
                          rows={values.locationData
                            .filter(filterBySearch)
                            .map((location, index) => ({
                              ...location,
                              link: (
                                <Input
                                  name={`locationData[${index}].reviewLink`}
                                  id={`locationData[${index}].reviewLink`}
                                  label=""
                                  placeholder="#"
                                  value={location.reviewLink}
                                  onChange={handleChange}
                                  errorMessage={
                                    errors["locationData"] &&
                                    errors["locationData"][index] &&
                                    (
                                      errors[
                                        "locationData"
                                      ] as LocationTableType[]
                                    )[index]?.reviewLink
                                      ? String(
                                          (
                                            errors[
                                              "locationData"
                                            ] as LocationTableType[]
                                          )[index]?.reviewLink,
                                        )
                                      : ""
                                  }
                                />
                              ),
                            }))}
                          showPagination={true}
                          isLoading={isPlaceholderData}
                          paginationAction={setPage}
                          limit={LIMIT}
                          total={data?.total}
                        />
                      )}
                    </div>
                  )}
                </div>
                <Divider />
                <div className="flex justify-end p-5">
                  <Button
                    isLoading={updateLocations.isPending}
                    isDisabled={
                      isSubmitting || !dirty || !updateLocationsPermissions
                    }
                    type="submit"
                  >
                    Save
                  </Button>
                </div>
              </Form>
            </Accordion>
          )}
        </Formik>
        <Modal
          onClose={infoModalController.closeModal}
          isOpen={infoModalController.isOpen}
          onOpen={infoModalController.openModal}
          onOpenChange={infoModalController.onOpenChange}
          placement="top"
          title="Google Review Tutorial URL"
          size="3xl"
          showOpenButton={false}
          showModalFooter={false}
        >
          <div className="flex flex-col gap-2 py-3">
            <iframe
              width="100%"
              height="400"
              src={`https://www.youtube.com/embed/QfvDXSOohn0`}
              title="How to add Google Maps review to your mobile app"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            ></iframe>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default GoogleReview;
