import { Button, Tooltip } from "@nextui-org/react";
import { format, formatDistanceToNow, sub } from "date-fns";
import React, { FC, useEffect, useMemo, useState } from "react";

import { RefreshIcon } from "@/components/svg/RefreshIcon";
import Accordion from "@/components/v2/Accordion";
import FilterableSelect from "@/components/v2/FilterableSelect";
import Select from "@/components/v2/Select";
import {
  EXPORT_TYPES,
  intervalSelectData,
  previousPeriodIntervalData,
} from "@/config/constants";
import {
  useGetCustomersAnalytics,
  useGetOrdersAnalytics,
  useGetReferralsAnalytics,
  useGetSubscriptionsAnalytics,
} from "@/hooks/queries/analytics/useGetAnalytics";
import { useGetExportData } from "@/hooks/queries/exports/useGetExportData";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useSkeleton from "@/hooks/v2/useSkeleton";
import { exportCSVData } from "@/utils/csvExport";

import CustomerAnalytics from "./CustomerReports";
import OrderAnalytics from "./OrderReports";
import ReferralsReport from "./ReferralsReport";
import ReviewsReport from "./ReviewsReport";
import StoreCreditOrderAnalytics from "./StoreCreditOrdersReport";
import SubscriptionsAnalytics from "./SubscriptionsReport";

const Analytics: FC = () => {
  const { data: { locations } = { locations: [] } } = useGetLocations("");
  const { data: store } = useGetActiveStore();
  const isReferralFeatureEnabled = store?.features_flag?.referrals;
  const [selectedLocationsFilter, setSelectedLocationsFilter] = useState<
    string[]
  >(locations?.map((location) => location?.external_location_id));
  const [selectedInterval, setSelectedInterval] = useState(
    intervalSelectData[1].key,
  );

  const [exportType, setExportType] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const { data: exportedData, isPending } = useGetExportData(
    exportType,
    selectedInterval,
    selectedLocationsFilter,
  );

  const {
    isPending: orderAnalyticsPending,
    isLoading: orderAnalyticsLoading,
    data: ordersAnalyticsData,
    dataUpdatedAt,
    refetch: refetchOrdersAnalytics,
  } = useGetOrdersAnalytics({
    interval: selectedInterval,
    locations_ids: selectedLocationsFilter,
  });

  const {
    data: customerAnalyticsData,
    isPending: customerAnalyticsPending,
    isLoading: customerAnalyticsLoading,
    refetch: refetchCustomersAnalytics,
  } = useGetCustomersAnalytics({
    interval: selectedInterval,
  });

  const {
    data: referralsAnalyticsData,
    isPending: referralsAnalyticsPending,
    isLoading: referralsAnalyticsLoading,
    refetch: refetchReferralsAnalytics,
  } = useGetReferralsAnalytics({
    interval: selectedInterval,
    enabled: isReferralFeatureEnabled,
  });

  const {
    data: subscriptionsAnalyticsData,
    isPending: subscriptionsAnalyticsPending,
    isLoading: subscriptionsAnalyticsLoading,
    refetch: refetchSubscriptionsAnalytics,
  } = useGetSubscriptionsAnalytics({
    interval: selectedInterval,
  });

  const skeleton = useSkeleton();

  const locationsFilterData =
    locations?.map((location) => {
      return {
        label: location.name,
        value: location.name,
        key: location.external_location_id,
      };
    }) ?? [];

  useEffect(() => {
    const hasExportedData =
      (!isPending && !!exportedData) ||
      (exportType === EXPORT_TYPES.SUBSCRIPTIONS &&
        !!subscriptionsAnalyticsData?.breakdown_by_plans);

    if (isExporting && hasExportedData) {
      exportCSVData(
        exportType,
        exportedData!,
        locations,
        subscriptionsAnalyticsData?.breakdown_by_plans,
      );

      setIsExporting(false);
      setExportType("");
    }
  }, [
    isPending,
    isExporting,
    exportedData,
    exportType,
    subscriptionsAnalyticsData,
  ]);

  const handleExportCSV = (type: string) => {
    setIsExporting(true);
    setExportType(type);
  };

  const isLoading = useMemo(
    () =>
      orderAnalyticsLoading &&
      customerAnalyticsLoading &&
      referralsAnalyticsLoading &&
      subscriptionsAnalyticsLoading,
    [
      orderAnalyticsLoading,
      customerAnalyticsLoading,
      referralsAnalyticsLoading,
      subscriptionsAnalyticsLoading,
    ],
  );

  const isRefetching = useMemo(
    () =>
      orderAnalyticsPending &&
      customerAnalyticsPending &&
      referralsAnalyticsPending &&
      subscriptionsAnalyticsPending,
    [
      orderAnalyticsPending,
      customerAnalyticsPending,
      referralsAnalyticsPending,
      subscriptionsAnalyticsPending,
    ],
  );

  const isNotFetching = useMemo(
    () =>
      !orderAnalyticsPending &&
      !customerAnalyticsPending &&
      !referralsAnalyticsPending &&
      !subscriptionsAnalyticsPending,
    [
      orderAnalyticsPending,
      customerAnalyticsPending,
      referralsAnalyticsPending,
      subscriptionsAnalyticsPending,
    ],
  );

  if (isLoading) {
    return skeleton.list();
  }
  return (
    <div className="flex flex-col gap-5 px-8 pb-8 pt-4">
      <div className="">
        <span className="text-lg font-semibold">Overview</span>
      </div>

      <div className="my-5 w-full">
        <div className="flex w-full flex-wrap  items-center gap-2">
          <div className="flex w-full max-w-96 gap-2 rounded-lg border border-[#BABFC3] md:max-w-[34rem] ">
            <div className="flex items-center border-r border-[#BABFC3]">
              <Select
                style={{
                  borderWidth: 0,
                  borderRadius: 0,
                  borderColor: "#BABFC3",
                  backgroundColor: "transparent",
                }}
                data={intervalSelectData}
                className="min-w-36"
                onChange={(e) => setSelectedInterval(e.target.value)}
                value={selectedInterval}
                disallowEmptySelection
                selectedKeys={[selectedInterval]}
              />
            </div>

            <div className="flex w-full max-w-56 items-center text-ellipsis border-r-0 border-r-[#BABFC3] pr-2 text-center text-sm text-[#6D7175] sm:pl-0 md:border-r">
              compared to the previous period
            </div>

            <div className="hidden w-fit items-center pr-2 text-center text-sm text-[#202223] md:flex">
              {format(new Date(), "MM/dd/yy")} -{" "}
              {format(
                sub(new Date(), {
                  days: previousPeriodIntervalData.find(
                    (p) => p.key === selectedInterval,
                  )?.value,
                }),
                "MM/dd/yy",
              )}
            </div>
          </div>

          <div className="">
            <FilterableSelect
              useSelectStyle
              buttonLabel="Locations"
              aria-label="Locations types"
              parentSelectedKeys={selectedLocationsFilter}
              data={locationsFilterData}
              showSearchBar={false}
              onSelectionChange={(keys: string[]) => {
                setSelectedLocationsFilter(keys);
              }}
              selectAllOption="All Locations"
              selectionMode="multiple"
              style={{
                borderWidth: 0,
                borderRadius: 0,
                borderColor: "#BABFC3",
                backgroundColor: "transparent",
              }}
            />
          </div>

          {isNotFetching && dataUpdatedAt > 0 && (
            <div className="flex items-center gap-2">
              <Tooltip color="foreground" showArrow content="Refresh">
                <div>
                  <Button
                    onClick={async () => {
                      await Promise.all([
                        refetchOrdersAnalytics(),
                        refetchSubscriptionsAnalytics(),
                        refetchCustomersAnalytics(),
                        isReferralFeatureEnabled && refetchReferralsAnalytics(),
                      ]);
                    }}
                    isLoading={isRefetching}
                    isDisabled={isRefetching}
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
              <div className="flex rounded-full bg-[#E4E5E7] px-2 py-[2px]">
                <span className="whitespace-nowrap text-center text-xs text-[#6D7175]">
                  last updated{" "}
                  {formatDistanceToNow(dataUpdatedAt, { addSuffix: true })}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
      <Accordion
        className="!rounded-none !border-none !bg-white shadow-sm md:!rounded-xl"
        titleClass="!p-0 font-medium"
        title={
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-lg">Orders</h1>
            <Button
              variant="flat"
              color="primary"
              isLoading={isExporting && exportType === EXPORT_TYPES.ORDERS}
              isDisabled={
                ordersAnalyticsData?.regular_checkout_orders?.count === 0
              }
              className=" bg-transparent text-sm font-normal"
              onClick={() => {
                handleExportCSV(EXPORT_TYPES.ORDERS);
              }}
            >
              Export as CSV
            </Button>
          </div>
        }
      >
        <OrderAnalytics
          data={ordersAnalyticsData}
          interval={
            intervalSelectData
              .find((val) => val.key === selectedInterval)
              ?.label.toLowerCase() ?? ""
          }
        />
      </Accordion>

      <Accordion
        className="!rounded-none !border-none !bg-white shadow-sm md:!rounded-xl"
        titleClass="!p-0 font-medium"
        title={
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-lg">Customers</h1>
            <Button
              variant="flat"
              color="primary"
              isLoading={isExporting && exportType === EXPORT_TYPES.CUSTOMERS}
              isDisabled={
                customerAnalyticsData?.new_customers_report?.count === 0
              }
              className=" bg-transparent text-sm font-normal"
              onClick={() => {
                handleExportCSV(EXPORT_TYPES.CUSTOMERS);
              }}
            >
              Export as CSV
            </Button>
          </div>
        }
      >
        <CustomerAnalytics
          data={customerAnalyticsData}
          interval={
            intervalSelectData
              .find((val) => val.key === selectedInterval)
              ?.label.toLowerCase() ?? ""
          }
        />
      </Accordion>

      <Accordion
        className="!rounded-none !border-none !bg-white shadow-sm md:!rounded-xl"
        titleClass="!p-0 font-medium"
        title={
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-lg">Subscriptions</h1>
            <Button
              variant="flat"
              color="primary"
              isLoading={
                isExporting && exportType === EXPORT_TYPES.SUBSCRIPTIONS
              }
              isDisabled={
                subscriptionsAnalyticsData?.breakdown_by_plans?.length === 0
              }
              className=" bg-transparent text-sm font-normal"
              onClick={() => {
                handleExportCSV(EXPORT_TYPES.SUBSCRIPTIONS);
              }}
            >
              Export as CSV
            </Button>
          </div>
        }
      >
        <SubscriptionsAnalytics
          data={subscriptionsAnalyticsData}
          interval={
            intervalSelectData
              .find((val) => val.key === selectedInterval)
              ?.label.toLowerCase() ?? ""
          }
        />
      </Accordion>

      <Accordion
        className="!rounded-none !border-none !bg-white shadow-sm md:!rounded-xl"
        titleClass="!p-0 font-medium"
        title={
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-lg">Store credit</h1>
            <Button
              variant="flat"
              color="primary"
              isLoading={
                isExporting && exportType === EXPORT_TYPES.STORE_CREDIT
              }
              isDisabled={ordersAnalyticsData?.store_credit_orders?.count === 0}
              className=" bg-transparent text-sm font-normal"
              onClick={() => {
                handleExportCSV(EXPORT_TYPES.STORE_CREDIT);
              }}
            >
              Export as CSV
            </Button>
          </div>
        }
      >
        <StoreCreditOrderAnalytics
          data={ordersAnalyticsData}
          interval={
            intervalSelectData
              .find((val) => val.key === selectedInterval)
              ?.label.toLowerCase() ?? ""
          }
        />
      </Accordion>

      <Accordion
        className="!rounded-none !border-none !bg-white shadow-sm md:!rounded-xl"
        titleClass="!p-0 font-medium"
        title={
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-lg">Reviews</h1>
            <Button
              variant="flat"
              color="primary"
              isLoading={isExporting && exportType === EXPORT_TYPES.REVIEWS}
              isDisabled={
                ordersAnalyticsData?.reviews?.total_report?.count === 0
              }
              className=" bg-transparent text-sm font-normal"
              onClick={() => {
                handleExportCSV(EXPORT_TYPES.REVIEWS);
              }}
            >
              Export as CSV
            </Button>
          </div>
        }
      >
        <ReviewsReport
          data={ordersAnalyticsData?.reviews}
          interval={
            intervalSelectData
              .find((val) => val.key === selectedInterval)
              ?.label.toLowerCase() ?? ""
          }
        />
      </Accordion>
      {isReferralFeatureEnabled && (
        <Accordion
          className="!rounded-none !border-none !bg-white shadow-sm md:!rounded-xl"
          titleClass="!p-0 font-medium"
          title={
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-lg">Referrals</h1>
              <Button
                variant="flat"
                color="primary"
                isLoading={isExporting && exportType === EXPORT_TYPES.REFERRALS}
                isDisabled={
                  customerAnalyticsData?.new_customers_report?.count === 0
                }
                className=" bg-transparent text-sm font-normal"
                onClick={() => {
                  handleExportCSV(EXPORT_TYPES.REFERRALS);
                }}
              >
                Export as CSV
              </Button>
            </div>
          }
        >
          <ReferralsReport
            data={referralsAnalyticsData}
            interval={
              intervalSelectData
                .find((val) => val.key === selectedInterval)
                ?.label.toLowerCase() ?? ""
            }
          />
        </Accordion>
      )}
    </div>
  );
};

export default Analytics;
