import { Divider, Link, Tab } from "@nextui-org/react";
import { Formik, FormikHelpers } from "formik";
import { useRouter } from "next/router";
import React, { FC, Fragment, useEffect, useState } from "react";

import AccordionTitle from "@/components/AdvanceStudio/components/AccordionTitle";
import Accordion from "@/components/v2/Accordion";
import Checkbox from "@/components/v2/Checkbox";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Input from "@/components/v2/Input";
import Spinner from "@/components/v2/Spinner";
import Switch from "@/components/v2/Switch";
import Tabs from "@/components/v2/Tabs";
import TextArea from "@/components/v2/TextArea";
import sessionConfig from "@/config/session";
import { useUpdateLocation } from "@/hooks/mutations/locations/useLocationMutation";
import useGetLocationById from "@/hooks/queries/locations/useGetLocationById";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { Store, User } from "@/types";
import { ClientLocationHours } from "@/types/Location";
import { getErrorMessage, getFromLocalStorage } from "@/utils";
import { convertTime12to24 } from "@/utils/timeMask/timeFormatter";
import { timeScheduleInitialState } from "@/utils/timeMask/timeInitialState";

import DeliveryLocations from "../../DeliveryLocations";
import Card from "../../v2/Card";
import InfoBanner from "../../v2/InfoBanner";
import LocationHeader from "./LocationHeader";
import LocationInformation from "./LocationInformation";
import PickupLocations from "./PickupLocations";
import AiButton from "@/components/AiButton";
import AiModal from "@/components/AiModal";

const LocationsDetail: FC<{ store: Store | null | undefined }> = ({
  store,
}) => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  const [pickupHours, setPickupHours] = useState<ClientLocationHours[]>(
    timeScheduleInitialState,
  );
  const [deliveryHours, setDeliveryHours] = useState<ClientLocationHours[]>(
    timeScheduleInitialState,
  );

  const [initialState, setInitialState] = useState({
    applyDeliveryHours: false,
    applyPickupHours: false,
    togglePickup: false,
    toggleDelivery: false,
    sameHours: false,
    locationName: "",
    phone: "",
    pickup: {
      heading: "",
      body: "",
    },
    delivery: {
      heading: "",
      body: "",
    },
  });

  const squarePickupHoursEnabled =
    store?.sync_settings.use_pos_business_hours_for_pickup;
  const squareDeliveryHoursEnabled =
    store?.sync_settings.use_pos_business_hours_for_delivery;

  const router = useRouter();
  const updateLocationModal = useModal();
  const toast = useToast();
  const { hasPermission, canUserMutate } = usePermissions(user);

  const updateLocationDetailsPermissions = hasPermission(
    "locationDetails:update",
  );

  const canMutateAllLocations = canUserMutate([], true);

  const { locationId } = router.query;
  type DataType = {
    label: string;
    value: any;
  };

  const {
    data: location,
    isLoading,
    isError,
    error,
  } = useGetLocationById(locationId as string);
  const updateLocationDetails = useUpdateLocation();
  const aiGeneratorModalController = useModal<DataType>();
  const modifyPayload = (arr: ClientLocationHours[]) => {
    const payload = arr
      .filter((workingHour) => workingHour.start_time && workingHour.end_time)
      .map((item) => {
        return {
          day: item.dateIndex,
          start_time: convertTime12to24(
            `${item.start_time} ${item.start_time_period}`,
          ),
          end_time: convertTime12to24(
            `${item.end_time} ${item.end_time_period}`,
          ),
        };
      });
    return payload;
  };

  const hasError = () => {
    return (
      pickupHours.some((hour) => hour.error) ||
      deliveryHours.some((hour) => hour.error)
    );
  };

  const updateLocation = (
    values: typeof initialState,
    helpers: FormikHelpers<typeof initialState>,
  ) => {
    if (!updateLocationDetailsPermissions) {
      toast.error("Insufficient permission to update a location details");
      return;
    }

    if (!canUserMutate([String(locationId)], false)) {
      return toast.error("Insufficient location permission scope ");
    }

    if (hasError()) {
      updateLocationModal.closeModal();
      toast.error("Validation error, your data has invalid times.");
      return;
    }
    if (values.locationName.length > 100) {
      toast.error("Location name must be less than 100 characters.");
      return;
    }

    updateLocationDetails.mutate(
      {
        pickup: values.togglePickup,
        delivery: values.toggleDelivery,
        pickup_hours: modifyPayload(pickupHours),
        delivery_hours: values.sameHours
          ? modifyPayload(pickupHours)
          : modifyPayload(deliveryHours),
        business_name: values.locationName,
        active: location?.active,
        use_same_pickup_hours: values.applyPickupHours,
        use_same_delivery_hours: values.applyDeliveryHours,
        locationId: String(locationId),
        phone: values.phone,
        fulfillment_instructions: {
          pickup: values.pickup,
          delivery: values.delivery,
        },
      },
      {
        onSuccess: () => {
          helpers.resetForm({ values });
          toast.success("Location settings updated");
          updateLocationModal.closeModal();
        },
      },
    );
  };

  useEffect(() => {
    if (location) {
      const instruction = location?.fulfillment_instructions;
      setInitialState({
        applyDeliveryHours: false,
        applyPickupHours: false,
        togglePickup: location.pickup,
        toggleDelivery: location.delivery,
        sameHours: false,
        locationName: location.business_name,
        phone: location.phone,
        pickup: {
          heading: instruction?.pickup?.heading || "",
          body: instruction?.pickup?.body || "",
        },
        delivery: {
          heading: instruction?.delivery?.heading || "",
          body: instruction?.delivery?.body || "",
        },
      });
    }
  }, [location]);

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[50dvh] w-full flex-col items-center justify-center">
        <Spinner loading size="lg" />
      </div>
    );
  }

  return (
    <Fragment>
      <Formik
        initialValues={initialState}
        onSubmit={updateLocation}
        validateOnChange
        enableReinitialize
      >
        {({
          values,
          handleSubmit,
          setFieldValue,
          setValues,
          handleChange,
          handleBlur,
        }) => (
          <div className="flex flex-col gap-6 p-4">
            <LocationHeader
              buttonAction={updateLocationModal.openModal}
              disabled={!updateLocationDetailsPermissions}
              name={location?.name}
            />
            <div>
              <LocationInformation
                location={location ?? null}
                locationName={values.locationName}
                phone={values.phone}
                setLocationName={(value) => {
                  void setFieldValue("locationName", value);
                }}
                setLocationPhone={(value) => {
                  void setFieldValue("phone", value);
                }}
              />
            </div>

            <div>
              <Card
                bodyClass="p-0 h-full"
                headerClass="p-4 text-2xl  font-medium"
                cardHeader={"Business hours"}
                footerClass="p-0"
              >
                <Divider />
                <div className="px-4 py-3">
                  <Tabs baseClass="w-full" tabClass="max-w-fit py-6 text-base">
                    <Tab title="Pickup" key={"Pickup"}>
                      <div className="flex flex-col gap-4 py-2">
                        {!squarePickupHoursEnabled && canMutateAllLocations && (
                          <div>
                            <Checkbox
                              isDisabled={
                                !updateLocationDetailsPermissions ||
                                squarePickupHoursEnabled
                              }
                              isSelected={values.applyPickupHours}
                              onValueChange={(value) => {
                                void setFieldValue("applyPickupHours", value);
                              }}
                            >
                              <h1 className="text-sm">
                                Apply this configuration to all other locations
                                (Pickup only)
                              </h1>
                            </Checkbox>
                            <p className="pl-7 text-sm text-pd-gray-550">
                              This setup will override the new business hours
                              arrangement implemented for all other locations
                              (Pickup only).
                            </p>
                          </div>
                        )}
                        <Divider />
                        <div className="flex w-full items-center justify-between">
                          <h1 className="text-sm text-[#202223]">
                            Enable pickup for this location on your app.
                          </h1>
                          <Switch
                            isSelected={values.togglePickup}
                            onValueChange={(value) =>
                              void setFieldValue("togglePickup", value)
                            }
                            isDisabled={!location?.active}
                          />
                        </div>
                        {!values.togglePickup || squarePickupHoursEnabled ? (
                          <InfoBanner
                            filled
                            message={
                              !values.togglePickup ? (
                                "To adjust your business hours for this location, enable pickup."
                              ) : (
                                <p>
                                  You currently have Square&apos;s business
                                  hours set for pickup.{" "}
                                  <Link
                                    href={"/dashboard/business-hours"}
                                    className=" text-sm underline"
                                  >
                                    Change this setting
                                  </Link>{" "}
                                  to tailor your pickup business hours
                                  specifically for this location.
                                </p>
                              )
                            }
                          />
                        ) : null}
                        {values.togglePickup && (
                          <PickupLocations
                            times={location?.pickup_hours}
                            pickupEnabled={values.togglePickup}
                            setPickupHours={setPickupHours}
                            disableInput={
                              !updateLocationDetailsPermissions ||
                              squarePickupHoursEnabled ||
                              !location?.active
                            }
                          />
                        )}
                      </div>
                    </Tab>
                    <Tab title="Delivery" key={"Delivery"}>
                      <div className="flex flex-col gap-4 py-2">
                        {!squareDeliveryHoursEnabled &&
                          canMutateAllLocations && (
                            <div>
                              <Checkbox
                                isDisabled={
                                  !updateLocationDetailsPermissions ||
                                  squareDeliveryHoursEnabled ||
                                  !location?.active
                                }
                                isSelected={values.applyDeliveryHours}
                                onValueChange={(value) => {
                                  void setFieldValue(
                                    "applyDeliveryHours",
                                    value,
                                  );
                                }}
                              >
                                <h1 className="text-sm">
                                  Apply this configuration to all other
                                  locations (Delivery only)
                                </h1>
                              </Checkbox>
                              <p className="pl-7 text-sm text-pd-gray-550">
                                This setup will override the new business hours
                                arrangement implemented for all other locations
                                (Delivery only).
                              </p>
                            </div>
                          )}
                        <Divider />
                        <div className="flex w-full items-center justify-between">
                          <h1 className="text-sm text-[#202223]">
                            Enable delivery for this location on your app.
                          </h1>
                          <Switch
                            isSelected={values.toggleDelivery}
                            onValueChange={(value) =>
                              void setFieldValue("toggleDelivery", value)
                            }
                            isDisabled={!location?.active}
                          />
                        </div>
                        {!values.toggleDelivery ||
                        squareDeliveryHoursEnabled ? (
                          <InfoBanner
                            filled
                            message={
                              !values.toggleDelivery ? (
                                "To adjust your business hours for this location, enable delivery."
                              ) : (
                                <h3>
                                  You currently have Square&apos;s business
                                  hours set for delivery.{" "}
                                  <Link
                                    href={"/dashboard/business-hours"}
                                    className=" text-sm underline"
                                  >
                                    Change this setting
                                  </Link>{" "}
                                  to tailor your delivery business hours
                                  specifically for this location.
                                </h3>
                              )
                            }
                          />
                        ) : null}
                        {values.toggleDelivery && (
                          <DeliveryLocations
                            times={location?.delivery_hours}
                            deliveryEnabled={values.toggleDelivery}
                            setDeliveryHours={setDeliveryHours}
                            sameHours={values.sameHours}
                            setSameHours={(value) =>
                              setFieldValue("sameHours", value)
                            }
                            disableInput={
                              !updateLocationDetailsPermissions ||
                              squareDeliveryHoursEnabled ||
                              !location?.active
                            }
                          />
                        )}
                      </div>
                    </Tab>
                  </Tabs>
                </div>
              </Card>
            </div>
            <Accordion
              showOpenAccordion={false}
              contentClass="px-0"
              textValue="Instructions"
              baseClass="!py-1"
              onSelectionChange={() => {
                setIsAccordionOpen(!isAccordionOpen);
              }}
              title={
                <AccordionTitle
                  title="Fulfillment instruction"
                  isAccordionOpen={isAccordionOpen}
                  handleReset={() => {
                    const instruction = location?.fulfillment_instructions;
                    void setValues({
                      ...values,
                      pickup: {
                        heading: instruction?.pickup?.heading || "",
                        body: instruction?.pickup?.body || "",
                      },
                      delivery: {
                        heading: instruction?.pickup?.heading || "",
                        body: instruction?.pickup?.body || "",
                      },
                    });
                    toast.success("Reset successful. Save your changes");
                  }}
                />
              }
            >
              <Divider className="m-auto w-[90%]" />
              <div className="mt-4 flex flex-col gap-2 px-4">
                <Tabs baseClass="w-full pt-2">
                  <Tab title="Pickup" key={"Pickup"}>
                    <div className="flex flex-col gap-2">
                      <div className=" pb-2 pt-6 flex flex-col items-center gap-4 md:flex-row">
                        <Input
                          data-cy="pickup_heading"
                          type="text"
                          name={`pickup.heading`}
                          id={`pickup.heading`}
                          label="Heading"
                          placeholder="Pick up in store"
                          isDisabled={!updateLocationDetailsPermissions}
                          value={String(values?.pickup?.heading)}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          showCharCountIndicator
                          maxLength={40}
                          endContent={
                            <AiButton
                              onClick={() =>
                                aiGeneratorModalController.openModal({
                                  label: "pickup",
                                  value: "heading",
                                })
                              } // Pass 'body' or any name here
                              className="max-w-fit p-0 min-w-12 min-h-4 h-8"
                            />
                          }
                        />
                      </div>
                      <div className=" pt-4 relative w-full">
                        <TextArea
                          data-cy="pickup_body"
                          type="text"
                          name={`pickup.body`}
                          id={`pickup.body`}
                          label="Body"
                          placeholder="Head to the counter in-store and ask the barista for your order. State your name for proper identification."
                          isDisabled={!updateLocationDetailsPermissions}
                          value={String(values?.pickup?.body)}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        <AiButton
                          title="Generate"
                          onClick={() =>
                            aiGeneratorModalController.openModal({
                              label: "pickup",
                              value: "body",
                            })
                          } // Pass 'body' or any name here
                          className="ml-3 mb-3 p-2 absolute top-36"
                        />
                      </div>
                    </div>
                  </Tab>
                  <Tab title="Delivery" key={"Delivery"} data-cy="delivery_tab">
                    <div className="flex flex-col gap-2">
                      <div className=" pb-2 pt-6 flex flex-col items-center gap-4 md:flex-row">
                        <Input
                          data-cy="delivery_heading"
                          type="text"
                          name={`delivery.heading`}
                          id={`delivery.heading`}
                          label="Heading"
                          placeholder="Order on it's way"
                          isDisabled={!updateLocationDetailsPermissions}
                          value={String(values?.delivery?.heading)}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          showCharCountIndicator
                          maxLength={40}
                          endContent={
                            <AiButton
                              onClick={() =>
                                aiGeneratorModalController.openModal({
                                  label: "delivery",
                                  value: "heading",
                                })
                              } // Pass 'body' or any name here
                              className="max-w-fit p-0 min-w-12 min-h-4 h-8"
                            />
                          }
                        />
                      </div>
                      <div className=" pt-4 relative w-full">
                        <TextArea
                          data-cy="delivery_body"
                          type="text"
                          name={`delivery.body`}
                          id={`delivery.body`}
                          label="Body"
                          placeholder="Kindly ensure that you are available at the provided delivery address."
                          isDisabled={!updateLocationDetailsPermissions}
                          value={String(values?.delivery?.body)}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        <AiButton
                          title="Generate"
                          onClick={() =>
                            aiGeneratorModalController.openModal({
                              label: "delivery",
                              value: "body",
                            })
                          } // Pass 'body' or any name here
                          className="ml-3 mb-3 p-2 absolute top-36"
                        />
                      </div>
                    </div>
                  </Tab>
                </Tabs>
              </div>
            </Accordion>
            {aiGeneratorModalController.isOpen && (
              <AiModal
                controller={aiGeneratorModalController}
                onPromptChange={(generatedText: string) => {
                  setFieldValue(
                    `${aiGeneratorModalController.modalData.label}.${aiGeneratorModalController.modalData.value}`,
                    generatedText,
                  );
                }}
              />
            )}
            <ConfirmationModal
              isDisabled={!updateLocationDetailsPermissions}
              isOpen={updateLocationModal.isOpen}
              onOpenChange={updateLocationModal.onOpenChange}
              onClose={updateLocationModal.closeModal}
              title="Update hours for this location?"
              successButtonLoader={updateLocationDetails.isPending}
              handleSubmit={handleSubmit}
            >
              <h1 className="py-4">
                Are you sure you want to update hours for this location?
              </h1>
            </ConfirmationModal>
          </div>
        )}
      </Formik>
    </Fragment>
  );
};

export default LocationsDetail;
