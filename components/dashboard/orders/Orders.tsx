import { DropdownItem, Tooltip } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/router";
import {
  parseAsInteger,
  parseAsIsoDateTime,
  parseAsString,
  useQueryState,
} from "nuqs";
import React, { FC, ReactNode, useEffect, useState } from "react";
import { BiSortAlt2 } from "react-icons/bi";
import { MdKeyboardBackspace } from "react-icons/md";

import Title from "@/components/PageHeader";
import { RefreshIcon } from "@/components/svg/RefreshIcon";
import Button from "@/components/v2/Button";
import Chip from "@/components/v2/Chip";
import DateRangePicker from "@/components/v2/DateRangePicker";
import Dropdown from "@/components/v2/Dropdown";
import FilterableSelect from "@/components/v2/FilterableSelect";
import SearchBar from "@/components/v2/SearchBar";
import Select from "@/components/v2/Select";
import Table from "@/components/v2/Table";
import {
  DEBOUNCE_TIME,
  LIMIT,
  ORDER_FULFILLMENT_TYPES,
  QUERY_PARAMS,
  RISK_LEVELS,
} from "@/config/constants";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import { useGetAllOrders } from "@/hooks/queries/orders/useOrdersQuery";
import useDebounce from "@/hooks/useDebounce";
import { useMediaQuery } from "@/hooks/v2/useMediaQuery";
import useModal from "@/hooks/v2/useModal";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Customer, Location, Order, Store } from "@/types";
import { OrderRiskLevel } from "@/types/Order";
import { centsToDollars, getErrorMessage } from "@/utils";
import { areDatesEqual, getDateRangeOption } from "@/utils/dateRangePicker";

import CustomerOrders from "./CustomerOrders";
import OrdersDetails from "./OrderDetails";

interface DataType extends Order, Customer {
  name?: string;
}

type CustomerOrderType = Order & Customer;

type ordersTableType = {
  key: string;
  customer: string;
  date: string;
  location: string;
  amount: string;
  type: string;
  risk_level: ReactNode;
  menu: ReactNode;
};

const ordersTableColumns = [
  {
    key: "customer",
    label: "Customer",
  },
  {
    key: "date",
    label: "Date/Time",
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
    key: "risk_level",
    label: "Risk level",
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

const OrdersData: FC<{ store: Store; isAdmin?: boolean }> = ({
  store,
  isAdmin = true,
}) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderIdParam = searchParams.get("order_id");
  const matches = useMediaQuery("(max-width: 456px)");

  const [customerId, setCustomerId] = useState<string>("");
  const [externalOrderId, setExternalOrderId] = useState<string>("");

  const orderInfoModalController = useModal<{ order: CustomerOrderType }>();
  const customerOrdersController = useModal<{ order: CustomerOrderType }>();
  const toast = useToast();
  const skeleton = useSkeleton();

  const [ordersTableData, setOrdersTableData] = useState<ordersTableType[]>([]);

  const [orderBy, setOrderBy] = useQueryState(
    QUERY_PARAMS.orderBy,
    parseAsString.withDefault("desc"),
  );
  const [page, setPage] = useQueryState(
    QUERY_PARAMS.offset,
    parseAsInteger.withDefault(0),
  );
  const [customerNameFilter, setCustomerNameFilter] = useQueryState(
    QUERY_PARAMS.name,
    parseAsString.withDefault(""),
  );
  const [selectedLocationFilter, setLocationFilter] = useQueryState(
    QUERY_PARAMS.location,
    parseAsString.withDefault("All locations"),
  );

  const [fulfillmentType, setFulfillmentType] = useQueryState(
    "fulfillment_type",
    parseAsString.withDefault("all"),
  );

  const [startDate, setStartDate] = useQueryState(
    QUERY_PARAMS.startDate,
    parseAsIsoDateTime,
  );
  const [endDate, setEndDate] = useQueryState(
    QUERY_PARAMS.endDate,
    parseAsIsoDateTime,
  );

  const [riskFilter, setRiskFilter] = useQueryState("risk", parseAsInteger);

  const debouncedCustomerSearch = useDebounce(
    customerNameFilter,
    DEBOUNCE_TIME,
  );
  const [showSearchBar, setShowSearchBar] = useState(
    customerNameFilter ? true : false,
  );

  const {
    data: ordersData,
    isLoading,
    isPlaceholderData,
    isError,
    error,
    isFetching,
  } = useGetAllOrders(
    orderBy,
    "created_at",
    page,
    debouncedCustomerSearch,
    selectedLocationFilter,
    startDate,
    endDate,
    riskFilter as OrderRiskLevel,
    fulfillmentType,
  );
  const { data: locationsData } = useGetLocations();

  const getOrderById = async (orderId: string) => {
    try {
      const { data } = await serverApi.get(
        `/stores/${String(store?.store_id)}/orders/${orderId}`,
      );

      if (data) {
        orderInfoModalController.openModal({ order: data });
        setExternalOrderId(data?.external_order_id as string);
      }
    } catch (error: any) {
      toast.error(getErrorMessage(error));
    }
  };

  useEffect(() => {
    if (orderIdParam && store) {
      void getOrderById(orderIdParam);
    }
  }, [store]);

  useEffect(() => {
    if (ordersData && locationsData) {
      const tableData: ordersTableType[] = ordersData?.orders?.map(
        (order: DataType) => {
          const riskLevel = RISK_LEVELS[order?.risk_level];
          return {
            key: order.order_id,
            customer: `${order.first_name} ${order.last_name}`,
            date: new Date(String(order.created_at)).toLocaleString() || "",
            location:
              locationsData.locations.find(
                (location: Location) =>
                  location.external_location_id === order.external_location_id,
              )?.name ?? "Not Found",
            risk_level: (
              <Tooltip
                showArrow
                delay={1000}
                placement="left"
                className="max-w-72 break-words"
                color="foreground"
                key={order.order_id}
                content={riskLevel.detail ?? ""}
              >
                <div className="cursor-context-menu">
                  <Chip className={riskLevel?.bgColor}>{riskLevel?.text}</Chip>
                </div>
              </Tooltip>
            ),
            amount: centsToDollars(order.total_amount_in_cents),
            type: order.fulfillment_type,
            menu: (
              <Dropdown>
                <DropdownItem
                  onPress={() => {
                    setExternalOrderId(order.external_order_id);
                    orderInfoModalController.openModal({ order: order });
                  }}
                >
                  View order details
                </DropdownItem>
                <DropdownItem
                  onPress={() => {
                    setCustomerId(order.customer_id);
                    customerOrdersController.openModal({ order: order });
                  }}
                >
                  View customer orders
                </DropdownItem>
              </Dropdown>
            ),
          };
        },
      );
      setOrdersTableData(tableData);
    }
  }, [ordersData, locationsData]);

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <div className="p-4">
      <div className="flex items-center justify-between pb-4">
        <div className="flex w-full items-center gap-2">
          {isAdmin && (
            <MdKeyboardBackspace
              className="rounded-full border p-1 hover:cursor-pointer"
              size={30}
              onClick={() => router.push("/admin/stores")}
            />
          )}
          <Title content="Orders" />
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <Image
              src={store?.logo_url || ""}
              width={38}
              height={38}
              alt="Logo"
            />
            <span className="text-[27px] font-bold">{store?.name}</span>
          </div>
        )}
      </div>
      <div className="rounded-md bg-white pt-2">
        <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-t-md border-x border-t border-pd-gray-200 p-2 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
          <div
            className={`flex flex-1 items-center gap-2 ${
              matches ? "flex-wrap" : ""
            }`}
          >
            <div className="">
              <FilterableSelect
                triggerClass="shadow-none bg-[#F2F7FE] text-pd-blue-500 border-none "
                buttonLabel="Select Location"
                selectionMode="single"
                aria-label="order location"
                data={[
                  {
                    key: "All locations",
                    label: "All locations",
                    value: "All locations",
                  },
                  ...(locationsData?.locations
                    ? locationsData.locations.map((location) => {
                        return {
                          key: location.external_location_id,
                          label: location.name,
                          value: location.name,
                        };
                      })
                    : []),
                ]}
                onSelectionChange={(keys: string[]) => {
                  void setPage(0);
                  void setLocationFilter(keys[0]);
                }}
                defaultSelectedKeys={[selectedLocationFilter]}
              />
            </div>
            <div className="">
              <FilterableSelect
                triggerClass="shadow-none bg-[#F2F7FE] text-pd-blue-500 border-none "
                buttonLabel="Select Risk"
                selectionMode="single"
                aria-label="order risk"
                selectAllOption="All Risk"
                data={[
                  ...Object.entries(RISK_LEVELS).map(([key, level]) => ({
                    key: key,
                    label: level.text,
                    value: level.text,
                  })),
                ]}
                onSelectionChange={(keys: string[]) => {
                  void setPage(0);
                  if (keys.length === 1) {
                    void setRiskFilter(parseInt(keys[0]) as OrderRiskLevel);
                  } else {
                    void setRiskFilter(null);
                  }
                }}
                defaultSelectedKeys={
                  riskFilter ? [`${riskFilter}`] : ["0", "1", "2", "3"]
                }
                showSearchBar={false}
              />
            </div>
            <div className=" w-28 sm:w-32">
              <DateRangePicker
                startDate={startDate}
                endDate={endDate}
                initialSelectedRange={getDateRangeOption(startDate, endDate)}
                setStartDate={(date) => {
                  void setPage(0);
                  if (!areDatesEqual(date, startDate)) {
                    void setPage(0);
                  }
                  void setStartDate(date);
                }}
                setEndDate={(date) => {
                  void setPage(0);
                  if (!areDatesEqual(date, endDate)) {
                    void setPage(0);
                  }
                  void setEndDate(date);
                }}
              />
            </div>
            <div className="w-full max-w-32">
              <Select
                disallowEmptySelection
                innerWrapperClass="capitalize"
                listboxClass="capitalize"
                data={[
                  {
                    key: "all",
                    label: "All types",
                    value: "all",
                  },
                  ...Object.values(ORDER_FULFILLMENT_TYPES).map((value) => ({
                    key: value,
                    label: value,
                    value: value,
                  })),
                ]}
                selectedKeys={[fulfillmentType]}
                defaultSelectedKeys={["all"]}
                onChange={(e) => {
                  void setPage(0);
                  void setFulfillmentType(e.target.value);
                }}
              />
            </div>
          </div>
          <div className="flex flex-1 items-center gap-2 xl:max-w-fit">
            <SearchBar
              placeholder="Search customer"
              setActionButton={setShowSearchBar}
              actionButton={showSearchBar}
              value={customerNameFilter}
              className="w-full min-w-32"
              cancelCallback={() => {
                void setPage(0);
                void setCustomerNameFilter("");
              }}
              showActionButton={true}
              handler={setCustomerNameFilter}
            />

            <Tooltip color="foreground" showArrow content="Refresh">
              <div className={`${showSearchBar ? "hidden sm:flex" : ""}`}>
                <Button
                  onClick={() => {
                    void queryClient.invalidateQueries({
                      queryKey: ["orders"],
                    });
                  }}
                  isLoading={isFetching}
                  isDisabled={isFetching}
                  variant="bordered"
                  color="default"
                  size="md"
                  className="min-w-12 gap-0 rounded-md  px-1 text-black"
                  isIconOnly
                >
                  <RefreshIcon />
                </Button>
              </div>
            </Tooltip>
            <div className={`${showSearchBar ? "hidden sm:flex" : ""}`}>
              <Button
                variant="bordered"
                color="default"
                size="md"
                className="min-w-12 gap-0 rounded-md border-1 border-pd-gray-350 px-1 text-black"
                onClick={() => {
                  if (orderBy === "desc") {
                    void setOrderBy("asc");
                  } else {
                    void setOrderBy("desc");
                  }
                }}
              >
                <BiSortAlt2 color="#5C5F62" size={22} />
              </Button>
            </div>
          </div>
        </div>

        {isLoading ? (
          skeleton.list()
        ) : (
          <Table
            className="overflow-x-auto"
            removeWrapper
            baseClass="rounded-none border-x border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
            thClass="!rounded-none bg-[#FAFBFB] border-b border-gray-200 text-black font-medium text-sm sm:py-4 py-6 "
            columns={ordersTableColumns}
            rows={ordersTableData}
            showPagination={true}
            isLoading={isPlaceholderData || isLoading}
            paginationAction={setPage}
            limit={LIMIT}
            total={ordersData?.total_orders}
          />
        )}
        <OrdersDetails
          orderInfoModalController={orderInfoModalController}
          externalOrderId={externalOrderId}
          locationsData={locationsData}
        />
        <CustomerOrders
          customerId={customerId}
          orderInfoModalController={orderInfoModalController}
          customerOrdersController={customerOrdersController}
          setExternalOrderId={setExternalOrderId}
        />
      </div>
    </div>
  );
};

export default OrdersData;
