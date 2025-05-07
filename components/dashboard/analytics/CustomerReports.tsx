import { Link } from "@nextui-org/react";
import React, { FC } from "react";

import PercentageChangeIndicator from "@/components/PercentageChangeIndicator";
import Table from "@/components/v2/Table";
import { CustomerAnalyticsResponse } from "@/types/Analytics";
import { centsToDollars } from "@/utils";

const CustomerAnalytics: FC<{
  data?: CustomerAnalyticsResponse;
  interval: string;
}> = ({ data, interval }) => {
  if (!data) {
    return null;
  }

  const columns = [
    {
      key: "index",
      label: "Rank",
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

  return (
    <div>
      <div className="flex flex-col gap-5">
        <div className="grid grid-flow-row-dense grid-cols-1 gap-4 rounded-lg border border-[#E1E3E5] p-5 md:grid-cols-2">
          <div className="flex flex-col gap-3 border-b border-r-0 pb-5 md:border-b-0 md:border-r md:pb-0">
            <div className="flex flex-col flex-wrap justify-between px-5 md:flex-row md:px-[38px]">
              <div className="mb-3 flex max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:hidden">
                <img src="/svg/profile-tick.svg" alt="money" />
              </div>
              <div className="flex flex-col">
                {+data?.new_customers_report?.count > 0 ? (
                  <span className="text-[28px] font-semibold">
                    {data?.new_customers_report?.count}
                  </span>
                ) : (
                  <span className="text-[#8C9196]">
                    No data to show at the moment.
                  </span>
                )}
                <span className="text-[16px] text-[#202223]">
                  New customers
                </span>
              </div>
              <div className="hidden max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:flex">
                <img src="/svg/profile-tick.svg" alt="money" />
              </div>
            </div>

            {Number.isFinite(+data?.new_customers_report?.percentage_change) &&
              +data?.new_customers_report?.percentage_change !== 0 && (
                <div className="pl-5 md:pl-0">
                  <PercentageChangeIndicator
                    percentageChange={
                      data?.new_customers_report.percentage_change
                    }
                    interval={interval}
                  />
                </div>
              )}
          </div>

          <div className="flex flex-col gap-[5px]">
            <div className="flex flex-col gap-3 px-5 pt-5 md:pr-0 md:pt-0">
              <div className="flex flex-col flex-wrap justify-between md:flex-row">
                <div className="mb-3 flex max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:hidden">
                  <img src="/svg/profile-2user.svg" alt="money" />
                </div>
                <div className="flex flex-col">
                  {+data?.total_customers_report?.count > 0 ? (
                    <span className="text-[28px] font-semibold">
                      {data?.total_customers_report?.count}
                    </span>
                  ) : (
                    <span className="text-[#8C9196]">
                      No customers at the moment.
                    </span>
                  )}
                  <span className="text-[16px] text-[#202223]">
                    Total customers
                  </span>
                </div>
                <div className="hidden max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:flex">
                  <img src="/svg/profile-2user.svg" alt="money" />
                </div>
              </div>
              {Number.isFinite(
                data?.total_customers_report?.percentage_change,
              ) &&
                data?.total_customers_report?.percentage_change !== 0 && (
                  <PercentageChangeIndicator
                    percentageChange={
                      data?.total_customers_report.percentage_change
                    }
                    interval={interval}
                  />
                )}
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-[#E1E3E5] p-5">
          <div className="mb-[10px] w-full text-center">
            <span className="text-center text-[16px] text-[#6D7175]">
              Top customers
            </span>
          </div>

          {data?.top_customers?.length > 0 ? (
            <Table
              baseClass=""
              className="overflow-x-auto"
              removeWrapper
              columns={columns}
              rows={
                data?.top_customers?.map((customer, index) => ({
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

export default CustomerAnalytics;
