import { Link } from "@nextui-org/react";
import React, { FC } from "react";

import PercentageChangeIndicator from "@/components/PercentageChangeIndicator";
import Table from "@/components/v2/Table";
import { ReferralsAnalyticsResponse } from "@/types/Analytics";

const ReferralsReport: FC<{
  data?: ReferralsAnalyticsResponse;
  interval?: string;
}> = ({ data, interval }) => {
  if (!data || !data) {
    return null;
  }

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
      key: "referrals",
      label: "Referrals",
    },
  ];

  return (
    <div>
      <div>
        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-3">
          {Number(data.count) > 0 && (
            <div className="col-span-1 flex h-full items-center justify-center rounded-lg border p-5">
              <div className="text-center">
                <div className="text-[28px] font-medium">
                  <span>{data.count}</span>
                </div>
                <p className="mb-3">Total Referrals</p>
                {Number.isFinite(+data?.percentage_change) &&
                  +data?.percentage_change !== 0 && (
                    <PercentageChangeIndicator
                      percentageChange={data.percentage_change}
                      interval={interval}
                    />
                  )}
              </div>
            </div>
          )}

          {data?.top_referrers && Number(data?.top_referrers?.length) > 0 && (
            <div className="col-span-2 rounded-lg border">
              <Table
                baseClass=""
                className="overflow-x-auto"
                removeWrapper
                columns={columns}
                rows={
                  data.top_referrers.map((customer, index) => ({
                    key: index.toString(),
                    index: index + 1,
                    customer: (
                      <Link
                        className="cursor-pointer text-sm text-[#2E72D2]"
                        target="_blank"
                        href={
                          customer?.referrer_id
                            ? `/dashboard/customers?external_customer_id=${customer.referrer_id}`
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
                    referrals: customer.total_referrals,
                  })) ?? []
                }
                total={5}
                limit={5}
                showPagination={false}
              />
            </div>
          )}

          {!data?.top_referrers?.length && !data.count && (
            <div className="col-span-full">
              <div className="w-full text-center">
                <span className="text-[#8C9196]">
                  No data to show at the moment.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReferralsReport;
