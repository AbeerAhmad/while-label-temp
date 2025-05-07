import { Divider, DropdownItem, Tooltip } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import React, { FC, ReactNode, useEffect, useState } from "react";

import { FEATURE_FLAGS, LIMIT } from "@/config/constants";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import useGetOrderReview from "@/hooks/queries/orderReview/useGetOrderReview";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Location, NotificationObject, Order, Review } from "@/types";
import { SquareOrderLineItem } from "@/types/Order";
import { centsToDollars, getErrorMessage } from "@/utils";

import FeatureToggle from "../FeatureToggle";
import { RefreshIcon } from "../svg/RefreshIcon";
import Button from "../v2/Button";
import Chip from "../v2/Chip";
import ConfirmationModal from "../v2/ConfirmationModal";
import Dropdown from "../v2/Dropdown";
import FilterableSelect from "../v2/FilterableSelect";
import Modal from "../v2/Modal";
import Spinner from "../v2/Spinner";
import Table from "../v2/Table";
import CreateNotification from "./Notifications/CreateNotification";
import NotificationTemplate from "./Notifications/NotificationTemplate";

type DataType = Review &
  Order & {
    first_name: string;
    last_name: string;
    email: string | null;
    phone: string;
    order_created_at: string;
  };

type reviewsTableType = {
  key: string;
  customer: string;
  rating: ReactNode;
  comment: string;
  tags: ReactNode;
  location: string;
  time: string;
  menu: ReactNode;
};

const orderReviewsTableColumns = [
  {
    key: "customer",
    label: "Customer",
  },
  {
    key: "rating",
    label: "Rating",
  },
  {
    key: "comment",
    label: "Comment",
  },
  {
    key: "tags",
    label: "Tags",
  },
  {
    key: "location",
    label: "Location",
  },
  {
    key: "time",
    label: "Time",
  },
  {
    key: "menu",
    label: "",
  },
];

const ratingFilters = [4, 3, 2, 1].map((item) => {
  return {
    label: (
      <div className="flex items-center gap-2">
        <div className="size-6">
          <Image
            src={`/svg/rank-${item}.svg`}
            alt="emoji"
            width={25}
            height={25}
          />
        </div>
        <p>{`${item} point${item > 1 ? "s" : ""}`} </p>
      </div>
    ),
    value: `${item} point${item > 1 ? "s" : ""}`,
    key: `${item}`,
  };
});

const OrderReviews: FC = () => {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();

  const orderIdParam = searchParams.get("order_id");

  const [reviewsTableData, setReviewsTableData] = useState<reviewsTableType[]>(
    [],
  );
  const [selectedReviewFilter, setSelectedReviewFilter] = useState<string[]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [orderDetails, setOrderDetails] = useState<SquareOrderLineItem>();
  const [orderDetailLoader, setOrderDetailLoader] = useState(false);
  const [defaultSendNotificationValues, setDefaultSendNotificationValues] =
    useState<NotificationObject>({
      title: "",
      body: "",
    });
  const [page, setPage] = useState(0);
  const { data: store, isLoading } = useGetActiveStore();
  const {
    data: orderReviews,
    isLoading: loadingReviews,
    isError,
    error,
    isPlaceholderData,
    isFetching,
  } = useGetOrderReview(selectedReviewFilter, page);
  const { data: locationList } = useGetLocations();
  const locations = locationList?.locations || [];
  const reviews = orderReviews?.reviews;
  const totalReviews = orderReviews?.total_reviews;
  const updateStore = useUpdateStore();
  const skeleton = useSkeleton();
  const toast = useToast();
  const orderInfoModalController = useModal<{ order: DataType }>();
  const updateFeaturesController = useModal();
  const sendNotificationModalController = useModal<{ order: DataType }>();
  const notificationTemplateModalController = useModal();

  const getOrder = async (orderId: string) => {
    try {
      setLoading(true);
      const { data } = await serverApi.get(
        `/stores/${String(store?.store_id)}/orders/${orderId}`,
      );
      if (data) {
        orderInfoModalController.openModal({ order: data });
        void getOrderDetails(String(data?.external_order_id));
      }
    } catch (error: any) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const getOrderDetails = async (external_order_id: string) => {
    try {
      setOrderDetailLoader(true);
      const { data } = await serverApi.get(
        `/stores/${String(
          store?.store_id,
        )}/orders/${external_order_id}/external`,
        {},
      );
      if (data?.order && data?.order?.lineItems) {
        setOrderDetails(data.order.lineItems as SquareOrderLineItem);
      }
    } catch (error: any) {
      toast.error(getErrorMessage(error));
    } finally {
      setOrderDetailLoader(false);
    }
  };

  const updateStoreReviewsFeaturesFlag = (flag: boolean) => {
    setLoading(true);
    updateStore.mutate(
      {
        features_flag: {
          reviews: flag,
        },
      },
      {
        onSuccess: () => {
          toast.success("update successful");
          updateFeaturesController.closeModal();
        },
        onSettled: () => {
          setLoading(false);
        },
      },
    );
  };

  const getCustomer = () => {
    const data = orderInfoModalController.modalData?.order;
    if (data) {
      return {
        first_name: data.first_name,
        last_name: data.last_name,
        customer_id: data.customer_id,
        email: data.email || "",
        phone: data.phone,
      };
    }
  };

  useEffect(() => {
    if (orderIdParam) {
      void getOrder(orderIdParam);
    }
  }, []);

  useEffect(() => {
    if (reviews) {
      setReviewsTableData(
        reviews.map((review: DataType) => {
          return {
            key: review.review_id,
            customer: `${review.first_name} ${review.last_name}`,
            rating: (
              <div className="flex items-center gap-2">
                <div className="size-6">
                  <Image
                    src={`/svg/rank-${review.rank}.svg`}
                    alt="emoji"
                    width={25}
                    height={25}
                  />
                </div>
                <p>{`${review.rank}`} </p>
              </div>
            ),
            comment: review.comment,
            tags: (
              <div className="flex w-32 flex-wrap gap-2 sm:w-48">
                {review.tags.map((tag: string, index: number) => {
                  return (
                    <Chip className="rounded-md capitalize" key={index}>
                      {tag}
                    </Chip>
                  );
                })}
              </div>
            ),
            location:
              locations.find(
                (location: Location) =>
                  location.external_location_id === review.external_location_id,
              )?.name ?? "Not Found",
            time: `${formatDistanceToNow(new Date(review.created_at), {
              includeSeconds: true,
            })} ago`,
            menu: (
              <Dropdown>
                <DropdownItem
                  onPress={() => {
                    orderInfoModalController.openModal({ order: review });
                    void getOrderDetails(review?.external_order_id);
                  }}
                >
                  View Order
                </DropdownItem>
              </Dropdown>
            ),
          };
        }),
      );
    }
  }, [reviews]);

  const setFilter = (value: string[] | null) => {
    if (Array.isArray(value)) {
      setPage(0);
      setSelectedReviewFilter(value);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50dvh] w-full flex-col items-center justify-center">
        <Spinner loading size="lg" />
      </div>
    );
  }

  if (isError) {
    toast.error(getErrorMessage(error));
    return null;
  }

  return (
    <div className="w-full p-4">
      <div className="flex items-center gap-4 ">
        <h3 className="pb-2 text-xl font-medium">Order review</h3>
      </div>

      <FeatureToggle
        displayFeatureName="reviews"
        featureFlag={FEATURE_FLAGS["Order Reviews"]}
        permissionKey="featureFlag:update"
      />

      <div className="py-4">
        {loadingReviews ? (
          skeleton.list()
        ) : (
          <div className="rounded-md border-x border-pd-gray-200 bg-white shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
            <div className="flex flex-col items-start justify-between gap-2 p-2 md:flex-row md:items-center md:gap-0">
              <div className="mb-1 mr-1 min-w-48 sm:mb-0">
                <FilterableSelect
                  selectionMode="multiple"
                  useSelectStyle
                  buttonLabel="All ratings"
                  aria-label="order location"
                  data={ratingFilters}
                  showSearchBar={false}
                  selectAllOption="All ratings"
                  onSelectionChange={setFilter}
                />
              </div>

              <Tooltip color="foreground" showArrow content="Refresh">
                <div>
                  <Button
                    onClick={() => {
                      void queryClient.invalidateQueries({
                        queryKey: ["orderReview"],
                      });
                    }}
                    isLoading={isFetching}
                    isDisabled={isFetching}
                    variant="bordered"
                    color="default"
                    className="min-w-12 gap-0 rounded-md  px-1 text-black"
                    size="md"
                    isIconOnly
                  >
                    <RefreshIcon />
                  </Button>
                </div>
              </Tooltip>
            </div>
            <Table
              baseClass=""
              className="overflow-x-auto"
              removeWrapper
              columns={orderReviewsTableColumns}
              rows={reviewsTableData}
              total={totalReviews}
              limit={LIMIT}
              isLoading={isPlaceholderData}
              paginationAction={setPage}
              showPagination={true}
            />
          </div>
        )}
      </div>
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
        successButtonLabel="Send a push notification"
        handleSubmit={() => {
          sendNotificationModalController.openModal();
        }}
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
                {orderInfoModalController.modalData?.order?.email ?? ""}
              </h1>
              <h1 className="text-sm text-pd-gray-550">
                {orderInfoModalController.modalData?.order?.phone ?? ""}
              </h1>
            </div>

            <Divider />
          </div>
          <div className="flex flex-col gap-3 px-4">
            <div className="flex justify-between">
              <h2 className="font-medium">Order date</h2>
              <span>
                {new Date(
                  String(orderInfoModalController.modalData?.order?.created_at),
                ).toLocaleDateString() || ""}
              </span>
            </div>
            <div className="flex justify-between">
              <h2 className="font-medium">Review date</h2>
              <span>
                {new Date(
                  String(orderInfoModalController.modalData?.order?.created_at),
                ).toLocaleDateString() || ""}
              </span>
            </div>
            <div className="flex justify-between">
              <h2 className="font-medium">Location</h2>
              <span>
                {locations.find(
                  (location: Location) =>
                    location.external_location_id ===
                    orderInfoModalController.modalData?.order
                      .external_location_id,
                )?.name ?? "Not Found"}
              </span>
            </div>
            <div className="flex justify-between pb-4">
              <h2 className="font-medium">Type</h2>
              <span>
                {String(
                  orderInfoModalController.modalData?.order.fulfillment_type,
                )}
              </span>
            </div>
          </div>
          <Divider />
          <div className="flex w-full items-center justify-center pt-3 text-lg font-medium">
            <h1>Order details</h1>
          </div>
          {orderDetailLoader ? (
            skeleton.list()
          ) : (
            <div className="w-full px-4 pt-4">
              <div className="flex flex-col gap-3">
                {orderDetails?.map((item, i) => (
                  <div key={i.toString()} className="flex flex-col gap-2">
                    <div className="flex justify-between">
                      <span className="text-base">
                        {item.name} x{item.quantity}
                      </span>
                      <span>
                        {centsToDollars(
                          Number(item.grossSalesMoney?.amount || 0) +
                            Number(item.totalTaxMoney?.amount || 0),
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
                          orderDetails
                            ?.map(
                              (item) =>
                                Number(item.grossSalesMoney?.amount || 0) +
                                Number(item.totalTaxMoney?.amount || 0),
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
                    <span className="text-[#6D7175]">Discount</span>
                    <span>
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
                  {orderInfoModalController.modalData?.order
                    .fulfillment_type === "delivery" && (
                    <div className="flex justify-between">
                      <span className="text-[#6D7175]">Fees</span>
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
          )}
        </div>
        <Divider />
      </Modal>
      <CreateNotification
        selectedTemplate={defaultSendNotificationValues}
        sendToCustomer
        customer={getCustomer()}
        onChooseTemplate={() => {
          sendNotificationModalController.closeModal();
          notificationTemplateModalController.openModal();
        }}
        sendNotificationModalController={sendNotificationModalController}
        store={store}
      />
      <NotificationTemplate
        onSubmit={(title: string, body: string) => {
          sendNotificationModalController.openModal();
          setDefaultSendNotificationValues({ title, body });
          notificationTemplateModalController.closeModal();
        }}
        notificationTemplateModalController={
          notificationTemplateModalController
        }
        onBackPress={() => {
          sendNotificationModalController.openModal();
          notificationTemplateModalController.closeModal();
        }}
      />
      <ConfirmationModal
        isOpen={updateFeaturesController.isOpen}
        onClose={updateFeaturesController.closeModal}
        onOpenChange={updateFeaturesController.onOpenChange}
        title={
          updateFeaturesController?.modalData?.isEnabled
            ? "Enable reviews for your app?"
            : "Disable reviews for your app?"
        }
        successButtonLoader={loading}
        handleSubmit={() => {
          const flag: boolean = updateFeaturesController.modalData?.isEnabled;
          updateStoreReviewsFeaturesFlag(flag);
        }}
      >
        <h1 className="py-4 text-sm">
          {updateFeaturesController?.modalData?.isEnabled
            ? "Are you sure you want to enable reviews for your app?"
            : "Are you sure you want to disable reviews for your app?"}
        </h1>
      </ConfirmationModal>
    </div>
  );
};

export default OrderReviews;
