import React, { FC } from "react";

import PercentageChangeIndicator from "@/components/PercentageChangeIndicator";
import Table from "@/components/v2/Table";
import { SubscriptionsAnalyticsResponse } from "@/types/Analytics";
import { centsToDollars } from "@/utils";

const SubscriptionsAnalytics: FC<{
  data?: SubscriptionsAnalyticsResponse;
  interval: string;
}> = ({ data, interval }) => {
  const columns = [
    {
      key: "index",
      label: "S/N",
    },
    {
      key: "plan_name",
      label: "Plan",
    },
    {
      key: "active_subscribers",
      label: "Active Subscribers",
    },
    {
      key: "total_orders",
      label: "Order Count",
    },
    {
      key: "revenue_earned",
      label: "Revenue Earned",
    },
    {
      key: "discount_given",
      label: "Discount Given",
    },
  ];

  if (!data) {
    return null;
  }

  return (
    <div>
      <div className="flex flex-col gap-5">
        <div className="grid grid-flow-row-dense grid-cols-1 gap-4 rounded-lg border border-[#E1E3E5] p-5 md:grid-cols-4">
          <div className="flex flex-col gap-3 border-b pb-5 md:border-b-0 md:border-r md:pb-0">
            <div className="flex flex-col  flex-wrap justify-between px-5 md:flex-row md:pl-0 md:pr-[38px]">
              <div className="mb-3 flex max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:hidden">
                <img
                  src="/svg/refresh-2.svg"
                  height={44}
                  width={44}
                  alt="refresh"
                />
              </div>
              <div className="flex flex-col">
                {data?.active_subscriptions?.count ? (
                  <span className="text-[28px] font-semibold">
                    {data?.active_subscriptions.count}
                  </span>
                ) : (
                  <span className="text-[#8C9196]">
                    No data to show at the moment.
                  </span>
                )}
                <span className="text-[16px] text-[#202223]">
                  Active Subscriptions
                </span>
              </div>
              <div className="hidden max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:flex">
                <img
                  src="/svg/refresh-2.svg"
                  height={44}
                  width={44}
                  alt="refresh"
                />
              </div>
            </div>
            {Number.isFinite(+data?.active_subscriptions?.percentage_change) &&
              +data?.active_subscriptions?.percentage_change !== 0 && (
                <div className="pl-[38px] md:pl-0">
                  <PercentageChangeIndicator
                    percentageChange={
                      data?.active_subscriptions?.percentage_change
                    }
                    interval={interval}
                  />
                </div>
              )}
          </div>

          <div className="flex flex-col gap-3 border-b p-5 md:border-b-0 md:border-r md:px-[38px] md:py-0">
            <div className="flex flex-col flex-wrap justify-between md:flex-row">
              <div className="mb-3 flex max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:hidden">
                <img
                  src="/svg/hashtag.svg"
                  height={44}
                  width={44}
                  alt="hashtag"
                />
              </div>
              <div className="flex flex-col">
                {data?.subscriptions_revenue?.count ? (
                  <span className="text-[28px] font-semibold">
                    {data?.subscriptions_revenue.count}
                  </span>
                ) : (
                  <span className="text-[#8C9196]">
                    No data to show at the moment.
                  </span>
                )}
                <span className="text-[16px] text-[#202223]">Order count</span>
              </div>
              <div className="hidden max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:flex">
                <img
                  src="/svg/hashtag.svg"
                  height={44}
                  width={44}
                  alt="hashtag"
                />
              </div>
            </div>
            {Number.isFinite(+data?.subscriptions_revenue?.percentage_change) &&
              +data?.subscriptions_revenue?.percentage_change !== 0 &&
              data?.subscriptions_revenue?.count && (
                <PercentageChangeIndicator
                  percentageChange={
                    data?.subscriptions_revenue?.percentage_change
                  }
                  interval={interval}
                />
              )}
          </div>

          <div className="flex flex-col gap-3 border-b p-5 md:border-b-0 md:border-r md:px-[38px] md:py-0">
            <div className="flex flex-col flex-wrap justify-between md:flex-row">
              <div className="mb-3 flex max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:hidden">
                <img
                  src="/svg/money-recive-blue.svg"
                  height={44}
                  width={44}
                  alt="money-recive"
                />
              </div>
              <div className="flex flex-col">
                {data?.subscription_purchase_revenue?.total_revenue ? (
                  <span className="text-[28px] font-semibold">
                    {data?.subscription_purchase_revenue.total_revenue}
                  </span>
                ) : (
                  <span className="text-[#8C9196]">
                    No data to show at the moment.
                  </span>
                )}
                <span className="text-[16px] text-[#202223]">
                  Total Revenue Earned
                </span>
              </div>
              <div className="hidden max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:flex">
                <img
                  src="/svg/money-recive-blue.svg"
                  height={44}
                  width={44}
                  alt="money-recive"
                />
              </div>
            </div>
            {Number.isFinite(
              +data?.subscription_purchase_revenue?.percentage_change,
            ) &&
              +data?.subscription_purchase_revenue?.percentage_change !== 0 && (
                <PercentageChangeIndicator
                  percentageChange={
                    data?.subscription_purchase_revenue?.percentage_change
                  }
                  interval={interval}
                />
              )}
          </div>

          <div className="flex flex-col gap-3 border-b p-5 md:border-b-0 md:px-[38px] md:py-0">
            <div className="flex flex-col flex-wrap justify-between md:flex-row">
              <div className="mb-3 flex max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:hidden">
                <img
                  src="/svg/money-send-red.svg"
                  height={44}
                  width={44}
                  alt="money-send"
                />
              </div>
              <div className="flex flex-col">
                {data?.subscriptions_revenue?.total_discount ? (
                  <span className="text-[28px] font-semibold">
                    {data?.subscriptions_revenue.total_discount}
                  </span>
                ) : (
                  <span className="text-[#8C9196]">
                    No data to show at the moment.
                  </span>
                )}
                <span className="text-[16px] text-[#202223]">
                  Total Discount Given
                </span>
              </div>
              <div className="hidden max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:flex">
                <img
                  src="/svg/money-send-red.svg"
                  height={44}
                  width={44}
                  alt="money-send"
                />
              </div>
            </div>
            {Number.isFinite(+data?.subscriptions_revenue?.percentage_change) &&
              +data?.subscriptions_revenue?.percentage_change !== 0 && (
                <PercentageChangeIndicator
                  percentageChange={
                    data?.subscriptions_revenue?.percentage_change
                  }
                  interval={interval}
                />
              )}
          </div>
        </div>

        <div className="rounded-lg border border-[#E1E3E5] p-5">
          <div className="mb-[10px] w-full text-center">
            <span className="text-center text-[16px] text-[#6D7175]">
              Breakdown by Plans
            </span>
          </div>

          {data.breakdown_by_plans.length > 0 ? (
            <Table
              baseClass=""
              className="max-h-[402px] overflow-auto"
              removeWrapper
              columns={columns}
              rows={
                data.breakdown_by_plans.map((record, index) => ({
                  key: index.toString(),
                  index: index + 1,
                  revenue_earned: centsToDollars(
                    record.revenue_earned_in_cents,
                  ),
                  discount_given: centsToDollars(
                    record.discount_given_in_cents,
                  ),
                  ...record,
                })) ?? []
              }
              total={5}
              limit={5}
              showPagination={false}
            />
          ) : (
            <div className="w-full text-center">
              <span className="text-[#8C9196]">
                No data to show at the moment.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubscriptionsAnalytics;
