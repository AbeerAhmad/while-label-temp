import Link from "next/link";
import React, { FC } from "react";

import PercentageChangeIndicator from "@/components/PercentageChangeIndicator";
import Table from "@/components/v2/Table";
import { OrderAnalyticsResponse } from "@/types";
import { centsToDollars, isNullOrEmpty } from "@/utils";

const StoreCreditOrderAnalytics: FC<{
  data?: OrderAnalyticsResponse;
  interval: string;
}> = ({ data, interval }) => {
  const columns = [
    {
      key: "index",
      label: "S/N",
    },
    {
      key: "customer",
      label: "Customer",
    },
    {
      key: "amount",
      label: "Amount",
    },
  ];

  if (!data || !data.store_credit_orders) {
    return null;
  }

  return (
    <div>
      <div className="flex flex-col gap-5">
        <div className="grid grid-flow-row-dense grid-cols-1 gap-4 rounded-lg border border-[#E1E3E5] p-5 md:grid-cols-2">
          <div className="flex flex-col gap-3 border-b pb-5 md:border-b-0 md:border-r md:pb-0">
            <div className="flex flex-col  flex-wrap justify-between px-5 md:flex-row md:pl-0 md:pr-[38px]">
              <div className="mb-3 flex max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:hidden">
                <img
                  src="/svg/money-recive-green.svg"
                  height={44}
                  width={44}
                  alt="money"
                />
              </div>
              <div className="flex flex-col">
                {!isNullOrEmpty(data?.store_credit_orders?.total_spent) ? (
                  <span className="text-[28px] font-semibold">
                    {data?.store_credit_orders.total_spent}
                  </span>
                ) : (
                  <span className="text-[#8C9196]">
                    No data to show at the moment.
                  </span>
                )}
                <span className="text-[16px] text-[#202223]">
                  Total revenue earned
                </span>
              </div>
              <div className="hidden max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:flex">
                <img
                  src="/svg/money-recive-green.svg"
                  height={44}
                  width={44}
                  alt="money"
                />
              </div>
            </div>
            {Number.isFinite(
              +data?.store_credit_orders?.discount_percentage_change,
            ) &&
              +data?.store_credit_orders?.discount_percentage_change !== 0 && (
                <div className="pl-[38px] md:pl-0">
                  <PercentageChangeIndicator
                    percentageChange={
                      data?.store_credit_orders.discount_percentage_change
                    }
                    interval={interval}
                  />
                </div>
              )}
          </div>

          <div className="flex flex-col gap-3 border-b p-5 md:border-b-0 md:px-[38px] md:py-0">
            <div className="flex flex-col flex-wrap justify-between md:flex-row">
              <div className="mb-3 flex max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:hidden">
                <img
                  src="/svg/money-send-yellow.svg"
                  height={44}
                  width={44}
                  alt="money-send"
                />
              </div>
              <div className="flex flex-col">
                {!isNullOrEmpty(data?.store_credit_orders?.avg_discount) ? (
                  <span className="text-[28px] font-semibold">
                    {data?.store_credit_orders.avg_discount}
                  </span>
                ) : (
                  <span className="text-[#8C9196]">
                    No data to show at the moment.
                  </span>
                )}
                <span className="text-[16px] text-[#202223]">
                  Avg. discount given
                </span>
              </div>
              <div className="hidden max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:flex">
                <img
                  src="/svg/money-send-yellow.svg"
                  height={44}
                  width={44}
                  alt="money-send"
                />
              </div>
            </div>
            {Number.isFinite(
              +data?.store_credit_orders?.discount_percentage_change,
            ) &&
              +data?.store_credit_orders?.discount_percentage_change !== 0 && (
                <PercentageChangeIndicator
                  percentageChange={
                    data?.store_credit_orders.discount_percentage_change
                  }
                  interval={interval}
                />
              )}
          </div>
        </div>

        <div className="rounded-lg border border-[#E1E3E5] p-5">
          <div className="mb-[10px] w-full text-center">
            <span className="text-center text-[16px] text-[#6D7175]">
              Top spenders
            </span>
          </div>

          {data.store_credit_orders.top_spenders.length > 0 ? (
            <Table
              baseClass=""
              className="overflow-x-auto"
              removeWrapper
              columns={columns}
              rows={
                data.store_credit_orders.top_spenders.map(
                  (customer, index) => ({
                    key: index.toString(),
                    index: index + 1,
                    customer: (
                      <Link
                        className="cursor-pointer text-sm text-[#2E72D2]"
                        target="_blank"
                        href={
                          customer?.customer_id
                            ? `/dashboard/customers?customer_id=${customer.customer_id}`
                            : "#"
                        }
                      >
                        {customer?.first_name || customer?.last_name
                          ? `${customer.first_name ?? ""} ${
                              customer.last_name ?? ""
                            }`
                          : "No name"}
                      </Link>
                    ),
                    amount: centsToDollars(customer.total_spent),
                  }),
                ) ?? []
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

export default StoreCreditOrderAnalytics;
