import { Divider, Link, Tooltip } from "@nextui-org/react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import React, { FC, useState } from "react";
import { SlArrowDown, SlArrowRight } from "react-icons/sl";

import { LOYALTY_EVENT_TYPES } from "@/config/constants";
import {
  useGetOrderDeliveryStatus,
  useGetOrderDetails,
} from "@/hooks/queries/orders/useOrdersQuery";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { Customer, Location, Order } from "@/types";
import { ModalHook } from "@/types/UseModal";
import { centsToDollars, getErrorMessage } from "@/utils";

import Modal from "../../v2/Modal";
type CustomerOrderType = Order & Customer;

const OrdersDetails: FC<{
  orderInfoModalController: ModalHook<{ order: CustomerOrderType }>;
  externalOrderId: string;
  locationsData: { locations: Location[]; total: number } | undefined;
}> = ({ orderInfoModalController, externalOrderId, locationsData }) => {
  const toast = useToast();
  const skeleton = useSkeleton();
  const {
    data,
    isLoading: orderDetailLoader,
    isFetching: fetchingOrderDetails,
    isError,
    error,
  } = useGetOrderDetails(externalOrderId);

  const { data: deliveryStatus, isPlaceholderData } = useGetOrderDeliveryStatus(
    externalOrderId,
    orderInfoModalController.modalData?.order?.fulfillment_type,
  );

  const [discountBreakdownOpen, setDiscountBreakdownOpen] = useState(false);
  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <Modal
      onOpen={orderInfoModalController.openModal}
      isOpen={orderInfoModalController.isOpen}
      onOpenChange={orderInfoModalController.onOpenChange}
      onClose={orderInfoModalController.closeModal}
      showOpenButton={false}
      scrollBehavior="inside"
      placement="top"
      bodyClass="p-0"
      headerClass="w-full p-0 bg-[#F0F0F0] rounded-xl"
      title={
        <div className="flex w-full items-center justify-center">
          <Image
            src={"/svg/order-details-bag.svg"}
            alt="bag"
            width={250}
            height={100}
          />
        </div>
      }
      successButtonLabel="Done"
      handleSubmit={orderInfoModalController.closeModal}
    >
      <div className="">
        <div className="flex w-full flex-col items-center justify-center px-4 pb-2">
          <div className="flex w-full flex-col items-center justify-center py-4">
            <span className=" text-2xl font-medium">
              {`${String(
                orderInfoModalController.modalData?.order.first_name,
              )} ${String(
                orderInfoModalController.modalData?.order.last_name,
              )}` || ""}
            </span>
            <h1 className="text-sm text-pd-gray-550">
              {orderInfoModalController.modalData?.order?.email}
            </h1>
            <h1 className="text-sm text-pd-gray-550">
              {orderInfoModalController.modalData?.order?.phone}
            </h1>
          </div>

          <Divider />
        </div>
        <div className="flex flex-col gap-3 px-4">
          <div className="flex justify-between">
            <h1>Date</h1>
            <p>
              {new Date(
                String(orderInfoModalController.modalData?.order.created_at),
              ).toLocaleDateString() || ""}
            </p>
          </div>
          <div className="flex justify-between">
            <h1>Location</h1>
            <p>
              {locationsData?.locations.find(
                (location: Location) =>
                  location.external_location_id ===
                  orderInfoModalController.modalData?.order
                    .external_location_id,
              )?.name ?? "Not Found"}
            </p>
          </div>
          <div className="flex justify-between pb-4">
            <h1>Type</h1>
            <div className="flex flex-col items-end gap-1">
              <p>
                {String(
                  orderInfoModalController.modalData?.order.fulfillment_type,
                )}
              </p>
              {!isPlaceholderData &&
                !!deliveryStatus &&
                deliveryStatus?.tracking_url && (
                  <Link
                    href={deliveryStatus.tracking_url}
                    target="_blank"
                    className="cursor-pointer text-sm text-[#2C6ECB]"
                  >
                    See delivery details
                  </Link>
                )}
            </div>
          </div>
          {orderInfoModalController.modalData?.order.notes && (
            <div className="flex justify-between pb-4">
              <h1>Note</h1>
              <p className="w-4/5 text-right">
                {String(orderInfoModalController.modalData?.order.notes)}
              </p>
            </div>
          )}
        </div>
        {orderDetailLoader || fetchingOrderDetails ? (
          skeleton.list()
        ) : (
          <>
            <div className="flex flex-col gap-3 px-4 pb-4">
              <div className="flex justify-between ">
                <h1>Payment</h1>
                {data?.order?.tenders ? (
                  <div className="flex flex-col items-end text-sm">
                    {data?.order.tenders.length > 1 && <p>Split payment:</p>}
                    {data?.order.tenders.map((tender) => {
                      return (
                        <p key={tender.id} className="text-pd-gray-550">
                          {tender.type === "CARD"
                            ? `Card *${tender.cardDetails?.card?.last4 ?? ""}`
                            : "Credit"}
                          : {centsToDollars(Number(tender.amountMoney?.amount))}
                        </p>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-end text-sm">
                    <p className="text-pd-gray-550">
                      {data?.order?.tenders?.[0].type === "CARD"
                        ? `Card *${
                            data?.order.tenders[0].cardDetails?.card?.last4 ??
                            ""
                          }`
                        : "Credit"}
                      :{" "}
                      {centsToDollars(
                        Number(
                          data?.order?.tenders?.[0]?.amountMoney?.amount ?? 0,
                        ),
                      )}
                    </p>
                  </div>
                )}
              </div>
              {data?.loyaltyEvents && data?.loyaltyEvents.length > 0 ? (
                data.loyaltyEvents.map((event) => {
                  if (Object.values(LOYALTY_EVENT_TYPES).includes(event.type)) {
                    const isEventAccumulatePoints =
                      event.type === LOYALTY_EVENT_TYPES.ACCUMULATE_POINTS;
                    return (
                      <div key={event.id} className="flex justify-between ">
                        <h1>
                          Points {isEventAccumulatePoints ? "earned" : "used"}
                        </h1>
                        <p
                          className={`${
                            isEventAccumulatePoints
                              ? "text-[#44a17c]"
                              : "text-[#D72C0D]"
                          }`}
                        >
                          {isEventAccumulatePoints
                            ? `+${event.accumulatePoints?.points ?? 0}`
                            : event.createReward?.points}
                        </p>
                      </div>
                    );
                  }
                })
              ) : (
                <div className="flex justify-between ">
                  <h1>Points earned</h1>
                  <p>None</p>
                </div>
              )}
            </div>

            <Divider />
            <div className="flex w-full items-center justify-center pt-3 text-lg font-medium">
              <h1>Order details</h1>
            </div>

            <div className="w-full px-4 pt-4">
              <div className="flex flex-col gap-3">
                {data?.order?.lineItems?.map((item, i) => (
                  <div key={i.toString()} className="flex flex-col gap-2">
                    <div className="flex justify-between">
                      <Tooltip
                        content={item?.note}
                        isDisabled={!item?.note}
                        color="foreground"
                      >
                        <span className="text-base">
                          {item.name} x{item.quantity}
                        </span>
                      </Tooltip>

                      <span>
                        {centsToDollars(
                          Number(item.grossSalesMoney?.amount || 0),
                        )}
                      </span>
                    </div>

                    <div>
                      <span className="text-[11px]">Variation</span>
                      <p className="text-[10px] text-pd-gray-300">
                        {item.variationName}
                      </p>
                    </div>
                  </div>
                ))}
                <hr />
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between">
                    <span className="text-[#6D7175]">Subtotal</span>
                    <span>
                      {centsToDollars(
                        Number(
                          data?.order?.lineItems
                            ?.map((item) =>
                              Number(item.grossSalesMoney?.amount || 0),
                            )
                            .reduce((prev, curr) => {
                              if (curr && prev) {
                                curr += prev;
                              }
                              return curr;
                            }),
                        ),
                      )}
                    </span>
                  </div>
                  {orderInfoModalController.modalData?.order
                    .tip_amount_in_cents ? (
                    <div className="flex justify-between">
                      <span className="text-[#6D7175]">Tips</span>
                      <span>
                        {" "}
                        {centsToDollars(
                          Number(
                            orderInfoModalController.modalData?.order
                              .tip_amount_in_cents,
                          ),
                        )}
                      </span>
                    </div>
                  ) : (
                    ""
                  )}

                  <div className="flex justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-normal text-[#6D7175]">
                        Discount
                      </span>
                      <motion.div
                        onClick={() =>
                          setDiscountBreakdownOpen(!discountBreakdownOpen)
                        }
                        animate={{ rotate: discountBreakdownOpen ? -90 : 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                      >
                        {discountBreakdownOpen ? (
                          <SlArrowRight size={13} color={"#5C5F62"} />
                        ) : (
                          <SlArrowDown size={13} color={"#5C5F62"} />
                        )}
                      </motion.div>
                    </div>
                    <span className="text-base font-normal">
                      {Number(
                        orderInfoModalController.modalData?.order
                          .discount_amount_in_cents,
                      ) > 0
                        ? "-"
                        : ""}{" "}
                      {centsToDollars(
                        Number(
                          orderInfoModalController.modalData?.order
                            .discount_amount_in_cents,
                        ),
                      )}
                    </span>
                  </div>
                  <AnimatePresence initial={false}>
                    {discountBreakdownOpen && (
                      <motion.section
                        initial="collapsed"
                        animate="open"
                        exit="collapsed"
                        variants={{
                          open: { opacity: 1, height: "auto" },
                          collapsed: { opacity: 0, height: 0 },
                        }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                      >
                        {data?.order?.discounts?.map(
                          ({ name, appliedMoney } = {}, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-2 overflow-hidden"
                            >
                              <span className="text-sm text-[#6D7175]">
                                {name}:
                              </span>
                              <span className="text-sm text-[#6D7175]">
                                {centsToDollars(Number(appliedMoney?.amount))}
                              </span>
                            </div>
                          ),
                        )}
                      </motion.section>
                    )}
                  </AnimatePresence>
                  {orderInfoModalController.modalData?.order
                    .fulfillment_type === "delivery" && (
                    <div className="flex justify-between">
                      <span className="text-[#6D7175]">Delivery fees</span>
                      <span>
                        {" "}
                        {centsToDollars(
                          Number(
                            orderInfoModalController.modalData?.order
                              .delivery_fee_in_cents,
                          ),
                        )}
                      </span>
                    </div>
                  )}
                  {orderInfoModalController.modalData?.order
                    .service_fee_in_cents ? (
                    <div className="flex justify-between">
                      <span className="text-[#6D7175]">Fees</span>
                      <span>
                        {" "}
                        {centsToDollars(
                          Number(
                            orderInfoModalController.modalData?.order
                              .service_fee_in_cents,
                          ),
                        )}
                      </span>
                    </div>
                  ) : (
                    ""
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#6D7175]">Tax</span>
                    <span>
                      {" "}
                      {centsToDollars(
                        Number(Number(data?.order?.totalTaxMoney?.amount)),
                      )}
                    </span>
                  </div>
                </div>
                <Divider />
                <div className="flex justify-between py-2 font-medium">
                  <span>Total</span>
                  <span>
                    {centsToDollars(
                      Number(
                        orderInfoModalController.modalData?.order
                          .total_amount_in_cents,
                      ),
                    )}
                  </span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      <Divider />
    </Modal>
  );
};

export default OrdersDetails;
