import { Divider } from "@nextui-org/react";
import Image from "next/image";
import React, { FC, useEffect, useState } from "react";

import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useSkeleton from "@/hooks/v2/useSkeleton";

import { ORDER_PLACEMENT_TiTLE_DESCS } from "../../config/constants";
import sessionConfig from "../../config/session";
import useModal from "../../hooks/v2/useModal";
import usePermissions from "../../hooks/v2/usePermissions";
import useToast from "../../hooks/v2/useToast";
import { PageLayout, User } from "../../types";
import { getFromLocalStorage } from "../../utils";
import Accordion from "../v2/Accordion";
import Button from "../v2/Button";
import Chip from "../v2/Chip";
import ConfirmationModal from "../v2/ConfirmationModal";
import Modal from "../v2/Modal";
import Radio from "../v2/Radio";
import RadioGroup from "../v2/RadioGroup";

type SelectedValue = "same_day_order" | "future_order" | "immediate_order";

const OrderPlacement: FC & PageLayout = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const [selected, setSelected] = useState<SelectedValue>();
  const [sameDayOrder, setSameDayOrder] = useState<{
    active: boolean;
  }>({ active: false });
  const [immediateOrder, setImmediateOrder] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);
  const [isAccordionOpen, setIsAccordionOpen] = useState(true);

  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const previewModalController = useModal();
  const confirmationModalController = useModal();
  const toast = useToast();
  const { hasPermission } = usePermissions(user);
  const skeleton = useSkeleton();
  const updateOrderPlacementPermissions = hasPermission(
    "orderPlacement:update",
  );

  useEffect(() => {
    // Check for the asap_orders first since it has precedence over the same day order in case both are true for legacy data
    if (store?.asap_orders) {
      setSelected("immediate_order");
    } else if (store?.same_day_order?.active) {
      setSelected("same_day_order");
    } else {
      setSelected("future_order");
    }
    if (store?.same_day_order) {
      setSameDayOrder({
        active: store?.same_day_order.active,
      });
    }

    if (store?.asap_orders) {
      setImmediateOrder(store.asap_orders);
    }
  }, [store]);

  const updateStoreSubmit = () => {
    setLoading(true);
    updateStore.mutate(
      {
        same_day_order: {
          active: sameDayOrder.active,
        },
        asap_orders: immediateOrder,
      },
      {
        onSuccess: () => {
          toast.success("Order placement updated");
        },
        onSettled: () => {
          confirmationModalController.closeModal();
          setLoading(false);
        },
      },
    );
  };

  const handleChange = (value: string) => {
    switch (value) {
      case "future_order":
        setImmediateOrder(false);
        setSameDayOrder({ ...sameDayOrder, active: false });
        break;
      case "same_day_order":
        setImmediateOrder(false);
        setSameDayOrder({ ...sameDayOrder, active: true });
        break;
      case "immediate_order":
        setImmediateOrder(true);
        setSameDayOrder({ ...sameDayOrder, active: false });
        break;
      default:
        setImmediateOrder(false);
        setSameDayOrder({ ...sameDayOrder, active: false });
        break;
    }
    setSelected(value as SelectedValue);
  };

  return (
    <div className="p-4">
      <div className="flex items-center gap-4 ">
        <h3 className="py-2 text-xl font-medium">Order placement</h3>
      </div>
      <RadioGroup
        value={selected}
        isReadOnly={!updateOrderPlacementPermissions}
        onValueChange={handleChange}
        className="mt-2"
      >
        <div className="w-full">
          {selected ? (
            <div className="w-full rounded-xl border-2 border-pd-gray-225 bg-white px-8 py-5">
              <div className=" px-4">
                <div className="flex items-center justify-between pb-4">
                  <Radio
                    value={"future_order"}
                    description={
                      <div>
                        <p>
                          Customers have the option to choose a specific date
                          and time in the future when placing an order.
                        </p>
                        <button
                          onClick={() =>
                            previewModalController.openModal({
                              imageUrl: "/future-order.png",
                              value: "future_order",
                              top: "top-[5rem]",
                            })
                          }
                          className="pt-3 text-sm text-[#2C6ECB] hover:cursor-pointer"
                        >
                          Preview this setting
                        </button>
                      </div>
                    }
                  >
                    Allow future orders (RECOMMENDED)
                  </Radio>
                </div>
                <Divider />
              </div>

              <div className="flex flex-col gap-4">
                <Accordion
                  textValue="Advanced settings"
                  variant="light"
                  contentClass="px-4"
                  titleClass="text-sm font-medium"
                  className="!border-none"
                  onSelectionChange={() => {
                    setIsAccordionOpen(!isAccordionOpen);
                  }}
                  title={
                    <div className="flex items-center gap-4">
                      <h1>Advanced settings</h1>
                      {(immediateOrder || sameDayOrder.active) &&
                      !isAccordionOpen ? (
                        <Chip size="sm">1 Selected</Chip>
                      ) : undefined}
                    </div>
                  }
                >
                  <div className="flex flex-col gap-2 pb-4">
                    <Radio
                      value={"immediate_order"}
                      description={
                        <div>
                          <p>
                            Customers do not have the option to choose a
                            specific date and time in the future. All orders are
                            processed immediately, with the fulfillment time
                            factoring in the preparation time.
                          </p>
                          <button
                            onClick={() =>
                              previewModalController.openModal({
                                imageUrl: "/immediate-order.png",
                                value: "immediate_order",
                                top: "top-[3rem]",
                              })
                            }
                            className="pt-3 text-sm text-[#2C6ECB] hover:cursor-pointer"
                          >
                            Preview this setting
                          </button>
                        </div>
                      }
                    >
                      Immediate orders only
                    </Radio>
                  </div>
                  <Divider />
                  <div className="flex flex-col gap-2 pt-4">
                    <Radio
                      value={"same_day_order"}
                      description={
                        <div>
                          <p>
                            Customers can only place an order on the current day
                            and are not permitted to schedule orders for future
                            dates.
                          </p>
                          <button
                            onClick={() =>
                              previewModalController.openModal({
                                imageUrl: "/same-day-order.png",
                                value: "same_day_order",
                                top: "top-[7.5rem]",
                              })
                            }
                            className="pt-3 text-sm text-[#2C6ECB] hover:cursor-pointer"
                          >
                            Preview this setting
                          </button>
                        </div>
                      }
                    >
                      Same-day orders only
                    </Radio>
                  </div>
                </Accordion>
              </div>
              <div className="flex w-full items-center justify-end">
                <Button
                  isLoading={loading}
                  isDisabled={loading || !updateOrderPlacementPermissions}
                  onClick={() => confirmationModalController.openModal()}
                >
                  Save
                </Button>
              </div>
            </div>
          ) : (
            skeleton.list()
          )}
        </div>
      </RadioGroup>

      <Modal
        onOpen={previewModalController.openModal}
        isOpen={previewModalController.isOpen}
        onOpenChange={previewModalController.onOpenChange}
        onClose={previewModalController.closeModal}
        size="full"
        showDivider={false}
        showSuccessButton={false}
        showOpenButton={false}
      >
        <div className="flex w-full items-start justify-center">
          <div className=" h-[550px] max-w-fit md:ml-40 md:h-full">
            <Image
              width={800}
              height={600}
              src={previewModalController.modalData?.imageUrl}
              className=" size-full"
              alt="banner"
            />
          </div>
          <div className="pt-[15vh]">
            <div
              className={`absolute inset-x-0 ${String(
                previewModalController?.modalData?.top,
              )}  m-auto max-h-8 max-w-[13.5rem] rounded-lg border-1 border-pd-gray-300  md:static md:max-h-full md:max-w-80`}
            >
              <div className="bg-[#E4E5E7] px-4 py-1 text-sm font-medium md:text-base">
                <h1>
                  {String(
                    ORDER_PLACEMENT_TiTLE_DESCS[
                      previewModalController.modalData
                        ?.value as keyof typeof ORDER_PLACEMENT_TiTLE_DESCS
                    ]?.title,
                  )}
                </h1>
              </div>
              <div className="bg-white px-4 py-2">
                <p className="  text-[0.65rem] text-[#6D7175]  md:text-base">
                  {String(
                    ORDER_PLACEMENT_TiTLE_DESCS[
                      previewModalController.modalData
                        ?.value as keyof typeof ORDER_PLACEMENT_TiTLE_DESCS
                    ]?.description,
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmationModal
        isOpen={confirmationModalController.isOpen}
        onOpenChange={confirmationModalController.onOpenChange}
        onClose={confirmationModalController.closeModal}
        title="Update order placement"
        successButtonLoader={loading}
        handleSubmit={updateStoreSubmit}
      >
        <h1 className="py-4 text-sm">
          Are you sure you want to save this setting?
        </h1>
      </ConfirmationModal>
    </div>
  );
};

export default OrderPlacement;
