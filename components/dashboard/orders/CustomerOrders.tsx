import { Divider, Link } from "@nextui-org/react";
import Image from "next/image";
import React, { FC, ReactNode } from "react";

import Modal from "@/components/v2/Modal";
import Table from "@/components/v2/Table";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import { useGetOrdersByCustomerId } from "@/hooks/queries/orders/useOrdersQuery";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { Customer, Location, Order } from "@/types";
import { ModalHook } from "@/types/UseModal";
import { centsToDollars, getErrorMessage } from "@/utils";

type CustomerOrderType = Order & Customer;

type CustomerOrdersTableType = {
  key: string;
  date: string;
  location: string;
  amount: string;
  type: string;
  menu: ReactNode;
};

const customerOrdersTableColumns = [
  {
    key: "date",
    label: "Date",
  },
  {
    key: "location",
    label: "Location",
  },
  {
    key: "amount",
    label: "Amount",
  },
  {
    key: "type",
    label: "Type",
  },
  {
    key: "menu",
    label: "",
  },
];

const CustomerOrders: FC<{
  customerId: string;
  orderInfoModalController: ModalHook<{ order: CustomerOrderType }>;
  customerOrdersController: ModalHook<{ order: CustomerOrderType }>;
  setExternalOrderId: (val: string) => void;
}> = ({
  customerId,
  orderInfoModalController,
  customerOrdersController,
  setExternalOrderId,
}) => {
  const toast = useToast();
  const skeleton = useSkeleton();

  const { data: locationsData } = useGetLocations();
  const {
    data: customerOrders,
    isLoading: loadingCustomerOrders,
    isFetching: fetchingCustomerOrders,
    isPlaceholderData: customerPreviousData,
    isError,
    error,
  } = useGetOrdersByCustomerId(customerId);

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <Modal
      onOpen={customerOrdersController.openModal}
      isOpen={customerOrdersController.isOpen}
      onOpenChange={customerOrdersController.onOpenChange}
      onClose={async () => {
        try {
          const customerId =
            customerOrdersController.modalData?.order.customer_id;
          const URL = `${window.location.href}?customer_id=${customerId}`;
          await navigator.clipboard.writeText(URL);
          toast.success("URL copied!");
        } catch (error) {
          toast.error(getErrorMessage(error));
        }
      }}
      showOpenButton={false}
      scrollBehavior="inside"
      placement="top"
      bodyClass="p-0"
      headerClass="w-full p-0 bg-[#F0F0F0] rounded-xl"
      title={
        <div className="flex w-full flex-col items-center justify-center">
          <Image
            src={"/svg/order-details-bag.svg"}
            alt="bag"
            width={250}
            height={100}
          />
          <div className="flex w-full flex-col items-center justify-center bg-white px-4 ">
            <div className="flex w-full flex-col items-center justify-center py-4">
              <span className=" text-2xl font-medium">
                {`${String(
                  customerOrdersController.modalData?.order.first_name,
                )} ${String(
                  customerOrdersController.modalData?.order.last_name,
                )}` || ""}
              </span>
              <h1 className="text-sm text-pd-gray-550">
                {customerOrdersController.modalData?.order?.email}
              </h1>
              <h1 className="text-sm text-pd-gray-550">
                {customerOrdersController.modalData?.order?.phone}
              </h1>
            </div>
          </div>
        </div>
      }
      size="4xl"
      closeButtonLabel="Copy URL for Customer Orders"
      successButtonLabel="Done"
      handleSubmit={customerOrdersController.closeModal}
    >
      <div className="">
        {loadingCustomerOrders || fetchingCustomerOrders ? (
          skeleton.list()
        ) : (
          <div className="w-full px-4 pt-4">
            <Table
              className="overflow-x-auto"
              removeWrapper
              baseClass="rounded-none border-x md:border-none border-pd-gray-200 md:shadow-none shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
              thClass="!rounded-none md:bg-white bg-[#FAFBFB] border-b border-gray-200 md:border-none text-black font-medium text-sm sm:py-4 py-6 "
              columns={customerOrdersTableColumns}
              rows={
                customerOrders?.orders.map((order) => {
                  return {
                    key: `${order.order_id}-${order.customer_id}`,
                    date:
                      new Date(String(order.created_at)).toLocaleString() || "",
                    location:
                      locationsData?.locations.find(
                        (location: Location) =>
                          location.external_location_id ===
                          order.external_location_id,
                      )?.name ?? "Not Found",
                    amount: centsToDollars(order.total_amount_in_cents),
                    type: order.fulfillment_type,
                    menu: (
                      <Link
                        onClick={() => {
                          orderInfoModalController.openModal({
                            order: order,
                          });
                          setExternalOrderId(order.external_order_id);
                        }}
                        className="cursor-pointer text-sm text-[#2C6ECB]"
                      >
                        View details
                      </Link>
                    ),
                  };
                }) as CustomerOrdersTableType[]
              }
              isLoading={customerPreviousData}
            />
          </div>
        )}
      </div>
      <Divider />
    </Modal>
  );
};

export default CustomerOrders;
