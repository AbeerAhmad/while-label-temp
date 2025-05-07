import { Divider, DropdownItem, Tooltip } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { parseAsString, useQueryState } from "nuqs";
import React, { FC, ReactNode, useEffect, useState } from "react";
import { BiSortAlt2 } from "react-icons/bi";
import { BsFillPersonFill } from "react-icons/bs";

import PageHeader from "@/components/PageHeader";
import { RefreshIcon } from "@/components/svg/RefreshIcon";
import Button from "@/components/v2/Button";
import Chip from "@/components/v2/Chip";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Dropdown from "@/components/v2/Dropdown";
import FilterableSelect from "@/components/v2/FilterableSelect";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import SearchBar from "@/components/v2/SearchBar";
import Select from "@/components/v2/Select";
import Table from "@/components/v2/Table";
import { DEBOUNCE_TIME, LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import { useBlockCustomer } from "@/hooks/mutations/customers/useCustomerMutation";
import {
  useGetCustomerByExternalId,
  useGetCustomerById,
  useGetCustomerLoyalty,
  useGetCustomers,
} from "@/hooks/queries/customers/useCustomersQuery";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useDebounce from "@/hooks/useDebounce";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { Customer, NotificationObject, User } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";
import { formatPhoneNumber } from "@/utils/formatPhoneNumber";

import CreateNotification from "../Notifications/CreateNotification";
import NotificationTemplate from "../Notifications/NotificationTemplate";
import UpdateCustomerModal from "./UpdateCustomerModal";

interface DataType extends Customer {
  name?: string;
  action?: () => void;
}

type customersTableType = {
  key: string;
  name: string;
  email: ReactNode;
  phoneNumber: string;
  subscriptionStatus: ReactNode;
  status: ReactNode;
};

const customersTableColumns = [
  {
    key: "name",
    label: "Name",
  },
  {
    key: "email",
    label: "Email",
  },
  {
    key: "phoneNumber",
    label: "Phone number",
  },
  {
    key: "subscriptionStatus",
    label: "Subscription Status",
  },
  {
    key: "status",
    label: "Status",
  },
  {
    key: "menu",
    label: "",
  },
];

const StatusSelectFilterData = [
  {
    key: "all_customers",
    label: "All customers",
    value: "All customers",
  },
  {
    key: "active",
    label: "Active",
    value: "Active",
  },
  {
    key: "deactivated",
    label: <p className="text-[#D72C0D]">Deactivated</p>,
    value: "Deactivated",
  },
];

const blockInfoSelectData = [
  {
    key: "Fraudulent Activity",
    value: "Fraudulent Activity",
    label: "Fraudulent Activity",
  },
  {
    key: "excessive returns or refunds",
    value: "Excessive Returns or Refunds",
    label: "Excessive Returns or Refunds",
  },
  {
    key: "Non-Payment or Payment Disputes",
    value: "Non-Payment or Payment Disputes",
    label: "Non-Payment or Payment Disputes",
  },
  {
    key: "Suspicious Activity",
    value: "Suspicious Activity",
    label: "Suspicious Activity",
  },
  {
    key: "Other",
    value: "Other",
    label: "Other",
  },
];

const customerSubscriptionFilter = [
  {
    key: "all",
    label: "All customers",
    value: "All customers",
  },
  {
    key: "active",
    label: "Active subscription",
    value: "Active subscription",
  },
  {
    key: "canceled",
    label: "Canceled subscription",
    value: "Canceled subscription",
  },
  {
    key: "non_subscribed",
    label: "No subscription",
    value: "No subscription",
  },
];

const subscriptionFilterColors = {
  active: "bg-[#AEE9D1]",
  canceled: "bg-[#FED3D1]",
  non_subscribed: "bg-[#D72C0D]",
};

const Customers: FC = () => {
  const queryClient = useQueryClient();
  const { data: store } = useGetActiveStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const [customersTableData, setCustomersTableData] = useState<
    customersTableType[]
  >([]);

  const [sortOrder, setSortOrder] = useState({
    orderBy: "desc",
    sortBy: "created_at",
  });

  const [blockInfo, setBlockInfo] = useState("Fraudulent Activity");
  const [selectedReason, setSelectedReason] = useState("Fraudulent Activity");

  const [customerNameFilter, setCustomerNameFilter] = useQueryState(
    "name",
    parseAsString.withDefault(""),
  );

  const [showSearchBar, setShowSearchBar] = useState(
    customerNameFilter ? true : false,
  );

  const [page, setPage] = useState(0);
  const [customerId, setCustomerId] = useState("");

  const [statusFilter, setStatusFilter] = useQueryState(
    "status",
    parseAsString.withDefault("all_customers"),
  );

  const [subscriptionFilter, setSubscriptionFilter] = useQueryState(
    "subscription_status",
    parseAsString.withDefault(""),
  );
  const [defaultSendNotificationValues, setDefaultSendNotificationValues] =
    useState<NotificationObject>({
      title: "",
      body: "",
    });

  const viewCustomersController = useModal<{
    customer: DataType;
  }>();
  const sendNotificationModalController = useModal<{ customer: Customer }>();
  const updateCustomerController = useModal<Customer>();
  const notificationTemplateModalController = useModal();
  const deactivateCustomerController = useModal<{ customer: Customer }>();
  const { hasPermission } = usePermissions(user);
  const updateCustomerPermission = hasPermission("customer:update");

  const skeleton = useSkeleton();
  const debouncedCustomerSearch = useDebounce(
    customerNameFilter,
    DEBOUNCE_TIME,
  );
  const toast = useToast();
  const router = useRouter();

  const { data, isLoading, isError, error, isPlaceholderData, isFetching } =
    useGetCustomers(
      debouncedCustomerSearch,
      sortOrder.orderBy,
      sortOrder.sortBy,
      page,
      statusFilter,
      subscriptionFilter,
    );

  const { data: loyaltyPoints, isFetching: isFetchingLoyalty } =
    useGetCustomerLoyalty(customerId);

  const blockCustomer = useBlockCustomer();
  const {
    data: customerByExternalIdData,
    isFetching: customerByExternalIdFetching,
  } = useGetCustomerByExternalId(
    String(router.query.external_customer_id ?? ""),
  );

  const { data: customerByIdData, isFetching: customerByIdFetching } =
    useGetCustomerById(String(router.query.customer_id ?? customerId));

  useEffect(() => {
    if (data?.customers) {
      const tableData: customersTableType[] = data.customers.map(
        (customer: DataType) => {
          return {
            key: customer.customer_id,
            name: `${customer?.first_name} ${customer?.last_name}`,
            email: <p className="break-words"> {customer?.email || ""}</p>,
            phoneNumber: customer?.phone,
            subscriptionStatus: (
              <div className="flex items-center gap-2">
                {
                  <Chip
                    size="sm"
                    className={`capitalize ${
                      subscriptionFilterColors[
                        customer.subscription_status as keyof typeof subscriptionFilterColors
                      ]
                    }`}
                  >
                    {customer.subscription_status ?? "No subscription"}
                  </Chip>
                }
              </div>
            ),
            status: (
              <Tooltip
                color="foreground"
                isDisabled={!customer.blocked_info}
                content={customer.blocked_info}
                delay={500}
              >
                <div>
                  <Chip
                    className={`${
                      customer.blocked ? "bg-[#FED3D1]" : "bg-[#AEE9D1]"
                    }`}
                    size="sm"
                  >
                    {customer.blocked ? "Deactivated" : "Active"}
                  </Chip>
                </div>
              </Tooltip>
            ),
            menu: (
              <div className="flex items-center justify-end ">
                <Dropdown>
                  <DropdownItem
                    onPress={() => {
                      if (customer?.loyalty_account_id) {
                        setCustomerId(customer.customer_id);
                      }
                      viewCustomersController.openModal({ customer });
                    }}
                  >
                    View customer
                  </DropdownItem>
                  <DropdownItem
                    onPress={() => {
                      updateCustomerController.openModal(customer);
                    }}
                  >
                    Update customer
                  </DropdownItem>
                  <DropdownItem
                    onPress={() => {
                      sendNotificationModalController.openModal({
                        customer: customer,
                      });
                    }}
                    data-cy={"send_push_notifications"}
                  >
                    Send push notification
                  </DropdownItem>
                  <DropdownItem
                    className={` ${
                      customer.blocked ? "text-[#44a17c]" : "text-[#D82C0D]"
                    }`}
                    onPress={() => {
                      deactivateCustomerController.openModal({
                        customer: customer,
                      });
                    }}
                    data-cy={"block_unblock_customer"}
                  >
                    {customer.blocked
                      ? " Activate customer"
                      : " Deactivate account"}
                  </DropdownItem>
                </Dropdown>
              </div>
            ),
          };
        },
      );
      setCustomersTableData(tableData);
    }

    if (router.query?.customer_id && customerByIdData) {
      const customerData = customerByIdData?.customer;
      if (customerData?.loyalty_account_id) {
        setCustomerId(customerData.customer_id);
      }
      viewCustomersController.openModal({
        customer: customerData,
      });
      void router.push(
        {
          query: {},
        },
        undefined,
        { shallow: true },
      );
    }

    if (router.query?.external_customer_id && customerByExternalIdData) {
      const customerData = customerByExternalIdData?.customer;
      if (customerData?.loyalty_account_id) {
        setCustomerId(customerData.customer_id);
      }
      viewCustomersController.openModal({
        customer: customerData,
      });
      void router.push(
        {
          query: {},
        },
        undefined,
        { shallow: true },
      );
    }
  }, [data, customerByExternalIdData, customerByIdData, router.query]);

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <div className="p-4">
      <div className="flex items-center justify-between pb-4">
        <PageHeader content="Customers" />
      </div>
      <div className="rounded-md bg-white">
        <div className="flex w-full flex-1 flex-wrap items-center justify-between gap-3 rounded-t-md border-x border-t border-pd-gray-200 p-2 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
          <div className="flex items-center gap-3">
            <FilterableSelect
              triggerClass="shadow-none bg-[#F2F7FE] text-pd-blue-500 border-none "
              buttonLabel="Select status"
              selectionMode="single"
              showSearchBar={false}
              placement="bottom"
              aria-label="Subscription plan status filter"
              data={StatusSelectFilterData}
              parentSelectedKeys={[statusFilter]}
              onSelectionChange={(keys: string[]) => {
                setPage(0);
                if (keys[0]) {
                  void setStatusFilter(keys[0]);
                } else {
                  void setStatusFilter("all_customers");
                }
              }}
              defaultSelectedKeys={[statusFilter]}
            />
            <Select
              aria-label="subscription_filter"
              disallowEmptySelection
              listboxClass="capitalize"
              popoverProps={{
                classNames: {
                  base: "w-fit",
                },
              }}
              innerWrapperClass="capitalize"
              placeholder="Subscription filter"
              onChange={(e) => {
                setPage(0);
                void setSubscriptionFilter(e.target.value);
              }}
              selectedKeys={[subscriptionFilter]}
              defaultSelectedKeys={["all"]}
              data={customerSubscriptionFilter}
            />
          </div>
          <div className="flex flex-1 items-center gap-2 lg:max-w-fit">
            <SearchBar
              placeholder="Search customer"
              setActionButton={setShowSearchBar}
              actionButton={showSearchBar}
              showActionButton={true}
              className={"w-full min-w-32 sm:min-w-[17rem]"}
              value={customerNameFilter}
              cancelCallback={() => {
                setPage(0);
                void setCustomerNameFilter("");
              }}
              handler={setCustomerNameFilter}
              data-cy={"customer_search_bar"}
            />
            <Tooltip color="foreground" showArrow content="Refresh">
              <div className={`${showSearchBar ? "hidden sm:flex" : ""}`}>
                <Button
                  onClick={() => {
                    void queryClient.invalidateQueries({
                      queryKey: ["customers"],
                    });
                  }}
                  isLoading={isFetching}
                  isDisabled={isFetching}
                  variant="bordered"
                  className="min-w-12 gap-0 rounded-md  px-1 text-black"
                  size="md"
                  color="default"
                  isIconOnly
                >
                  <RefreshIcon />
                </Button>
              </div>
            </Tooltip>

            <Tooltip color="foreground" showArrow={true} content="Sort by name">
              <div className={`${showSearchBar ? "hidden sm:flex" : ""}`}>
                <Button
                  variant="bordered"
                  color="default"
                  size="md"
                  className="min-w-12 gap-0 rounded-md border-1 border-pd-gray-350 px-1 text-black"
                  onClick={() => {
                    void setSortOrder({
                      sortBy: "first_name",
                      orderBy: sortOrder.orderBy === "desc" ? "asc" : "desc",
                    });
                  }}
                >
                  <BiSortAlt2 color="#5C5F62" size={22} />
                </Button>
              </div>
            </Tooltip>
          </div>
        </div>
        {isLoading ? (
          skeleton.list()
        ) : (
          <Table
            className="overflow-x-auto"
            removeWrapper
            columns={customersTableColumns}
            rows={customersTableData}
            showPagination={true}
            baseClass="rounded-none border-x border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
            thClass="!rounded-none bg-[#FAFBFB] border-b border-gray-200 text-black font-medium text-sm sm:py-4 py-6 "
            isLoading={isPlaceholderData}
            tdClass="text-sm py-2  min-w-fit xl:max-w-[2rem]"
            paginationAction={setPage}
            limit={LIMIT}
            total={data?.total_customers}
          />
        )}
      </div>

      <Modal
        onOpen={viewCustomersController.openModal}
        isOpen={viewCustomersController.isOpen}
        onOpenChange={viewCustomersController.onOpenChange}
        onClose={viewCustomersController.closeModal}
        showOpenButton={false}
        scrollBehavior="inside"
        size="md"
        placement="top"
        bodyClass="p-0"
        headerClass="w-full p-0 m-0 bg-[#F0F0F0] rounded-xl"
        title={
          <div className="flex max-h-32 w-full items-center justify-center overflow-y-clip ">
            <BsFillPersonFill className="mt-8" size={200} color="#5C5F62" />
          </div>
        }
        isDismissable={false}
        showSuccessButton={false}
        showModalFooter={false}
        handleSubmit={viewCustomersController.closeModal}
      >
        {customerByExternalIdFetching && customerByIdFetching ? (
          skeleton.rectangular()
        ) : (
          <div className="flex w-full flex-col items-center justify-center gap-2 pt-3">
            <div className="flex flex-col items-center justify-center px-8">
              <div className="flex gap-2 ">
                <h1 className="text-2xl font-medium">
                  {viewCustomersController.modalData?.customer?.first_name}
                  &nbsp;
                  {viewCustomersController.modalData?.customer?.last_name}
                </h1>
              </div>

              <p className="text-pd-gray-550">
                {viewCustomersController.modalData?.customer?.email}
              </p>
              <p className="text-sm text-pd-gray-550">
                {formatPhoneNumber(
                  viewCustomersController.modalData?.customer?.phone,
                )}
              </p>
            </div>
            {viewCustomersController.modalData?.customer
              ?.loyalty_account_id && (
              <>
                <Divider />
                <div className=" flex w-full items-center justify-between p-2 px-5 ">
                  <h4 className="font-medium">Loyalty Point</h4>
                  <p className="font-normal">
                    {isFetchingLoyalty ? "loading..." : loyaltyPoints || "0"}
                  </p>
                </div>
              </>
            )}
            <Divider />
            <div className="flex w-full flex-col gap-2 px-5">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Customer Id</h3>
                <p className="text-sm">
                  {viewCustomersController.modalData?.customer?.customer_id}
                </p>
              </div>
              <div className="flex items-center justify-between">
                <h3 className="font-medium">External Customer Id</h3>
                <p className="text-sm">
                  {
                    viewCustomersController.modalData?.customer
                      ?.external_customer_id
                  }
                </p>
              </div>
            </div>

            <Divider />
            <div className="flex w-full items-center justify-center gap-2 py-4">
              <Button
                onClick={() => {
                  if (viewCustomersController.modalData?.customer) {
                    sendNotificationModalController.openModal({
                      customer: viewCustomersController.modalData?.customer,
                    });
                  }
                }}
              >
                Send a push notification
              </Button>

              <Button
                color={
                  viewCustomersController.modalData?.customer?.blocked
                    ? "success"
                    : "danger"
                }
                className={` ${
                  viewCustomersController.modalData?.customer?.blocked
                    ? "bg-[#44a17c] text-white"
                    : ""
                }`}
                onClick={() => {
                  deactivateCustomerController.openModal({
                    customer: viewCustomersController.modalData?.customer,
                  });
                }}
              >
                {viewCustomersController.modalData?.customer?.blocked
                  ? " Activate customer"
                  : " Deactivate account"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
      {updateCustomerController.isOpen && (
        <UpdateCustomerModal controller={updateCustomerController} />
      )}
      <CreateNotification
        selectedTemplate={defaultSendNotificationValues}
        sendToCustomer
        customer={sendNotificationModalController?.modalData?.customer}
        onChooseTemplate={() => {
          notificationTemplateModalController.openModal();
        }}
        sendNotificationModalController={sendNotificationModalController}
        store={store}
      />
      <NotificationTemplate
        onSubmit={(title: string, body: string) => {
          setDefaultSendNotificationValues({ title, body });
          notificationTemplateModalController.closeModal();
        }}
        notificationTemplateModalController={
          notificationTemplateModalController
        }
        onBackPress={() => {
          notificationTemplateModalController.closeModal();
        }}
      />

      <ConfirmationModal
        isDisabled={!updateCustomerPermission}
        isOpen={deactivateCustomerController.isOpen}
        isDismissable={false}
        onOpenChange={deactivateCustomerController.onOpenChange}
        onClose={deactivateCustomerController.closeModal}
        title={`${
          deactivateCustomerController?.modalData?.customer?.blocked
            ? "Activate"
            : "Deactivate"
        } ${
          (deactivateCustomerController.modalData?.customer?.first_name ?? "") +
          " " +
          (deactivateCustomerController?.modalData?.customer?.last_name ?? "")
        } account?`}
        confirmButtonCyLabel="block_unblock_customer_success_button"
        successButtonLoader={blockCustomer.isPending}
        size="3xl"
        handleSubmit={() => {
          const customer = deactivateCustomerController.modalData?.customer;
          if (customer) {
            const payload = {
              customerId: customer?.customer_id,
              blocked: !customer.blocked,
              blocked_info: !customer.blocked ? blockInfo : null,
            };

            blockCustomer.mutate(payload, {
              onSuccess: (data) => {
                toast.success(
                  `Customer account ${
                    data.customer.blocked ? "deactivated" : "activated"
                  }`,
                );
                deactivateCustomerController.closeModal();
                viewCustomersController.closeModal();
              },
            });
          }
        }}
      >
        <div>
          <p className="py-2">
            {`Are you sure you want to ${
              deactivateCustomerController?.modalData?.customer?.blocked
                ? "activate"
                : "deactivate"
            } this customer's account? ${
              deactivateCustomerController?.modalData?.customer?.blocked
                ? "Doing so grant them unrestricted access to your app."
                : ""
            }`}
          </p>
          {!deactivateCustomerController.modalData?.customer?.blocked && (
            <div className="flex flex-col items-center gap-2">
              <Select
                id="reason"
                name="reason"
                label="Reason"
                placeholder="Select"
                disallowEmptySelection
                data={blockInfoSelectData}
                onChange={(e) => {
                  setSelectedReason(e.target.value);
                  if (e.target.value !== "Other") {
                    setBlockInfo(e.target.value);
                  }
                }}
                value={selectedReason}
                selectedKeys={[selectedReason]}
                defaultSelectedKeys={["Fraudulent Activity"]}
              />
              {selectedReason === "Other" && (
                <Input
                  type="text"
                  name={`reason`}
                  id={`reason`}
                  label={"Reason"}
                  placeholder="Please specify reason"
                  maxLength={50}
                  showCharCountIndicator
                  value={blockInfo}
                  onValueChange={(value) => setBlockInfo(value)}
                />
              )}
            </div>
          )}
        </div>
      </ConfirmationModal>
    </div>
  );
};

export default Customers;
