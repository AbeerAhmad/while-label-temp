import { ArcElement, Chart, Legend, Tooltip as ChartTooltip } from "chart.js";
import React, { FC } from "react";
import { Doughnut } from "react-chartjs-2";

import PercentageChangeIndicator from "@/components/PercentageChangeIndicator";
import { OrderAnalyticsResponse } from "@/types";

const ReviewsReport: FC<{
  data?: OrderAnalyticsResponse["reviews"];
  interval?: string;
}> = ({ data, interval }) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  Chart.register(ArcElement, ChartTooltip, Legend);

  if (!data || !data) {
    return null;
  }

  return (
    <div>
      <div>
        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-3">
          {Number(data?.total_report?.average_ranking) > 0 && (
            <div className="col-span-1 flex h-full items-center justify-center rounded-lg border p-5 text-center">
              <div className="text-center">
                <div className="text-[28px] font-medium">
                  <span>{data.total_report.average_ranking}</span>
                  <span className="text-[#6D7175]">/4.0</span>
                </div>
                <p className="mb-3">Review score</p>
                {Number.isFinite(+data?.total_report.percentage_change) &&
                  +data?.total_report.percentage_change !== 0 && (
                    <PercentageChangeIndicator
                      percentageChange={data?.total_report.percentage_change}
                      interval={interval}
                    />
                  )}
              </div>
            </div>
          )}
          {/* <span>
            {data?.by_rank.reduce((prev, curr) => +prev + +curr.tag_count, 0)}
          </span> */}
          {data?.by_rank?.filter(Boolean).length > 0 && (
            <div className="relative">
              <div>
                <div className="relative rounded-lg border p-5">
                  <Doughnut
                    data={{
                      labels: (data.by_rank ?? []).map(
                        (rank) =>
                          `${rank.rank} point${
                            +rank.rank > 1 ? "s" : ""
                          } rating`,
                      ),
                      datasets: [
                        {
                          data: (data?.by_rank ?? []).map(
                            (rank) => rank.tag_count,
                          ),
                          label: "Review Breakdown",
                          backgroundColor: [
                            "rgba(69, 73, 135, 1)",
                            "rgba(255, 153, 152, 1)",
                            "rgba(255, 207, 150, 1)",
                            "rgba(230, 237, 255, 1)",
                          ],
                        },
                      ],
                    }}
                    options={{
                      cutout: "70%",
                      plugins: {
                        tooltip: {
                          enabled: true,
                          position: "nearest",
                          callbacks: {
                            title: () => {
                              return "";
                            },
                            label: () => {
                              return "Review Breakdown";
                            },
                            footer: (tooltipItems) => {
                              let sum = 0;

                              tooltipItems.forEach(function (tooltipItem) {
                                sum += tooltipItem.parsed;
                              });
                              return `Total reviews: ${sum}`;
                            },
                          },
                        },
                        legend: {
                          position: "bottom",
                          labels: {
                            usePointStyle: true,
                            pointStyle: "circle",
                          },
                        },
                      },
                    }}
                  />
                  <div className="absolute right-0 top-[30%] w-full text-center md:top-[40%]">
                    <p className="text-[#6D7175]">Total Reviews</p>
                    <p className="text-2xl font-semibold">
                      {data.by_rank.reduce(
                        (prev, curr) => +prev + +curr.tag_count,
                        0,
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {Object.entries(data.tags_breakdown).length > 0 && (
            <div className="relative">
              <div>
                <div className="relative rounded-lg border p-5">
                  <Doughnut
                    data={{
                      labels: Object.values(data.tags_breakdown).map(
                        (tag) => `${tag.name}`,
                      ),
                      datasets: [
                        {
                          data: Object.values(data.tags_breakdown).map(
                            (tag) => tag.count,
                          ),
                          label: "Total reviews",
                          backgroundColor: [
                            "rgba(1, 113, 234, 1)",
                            "rgba(156, 190, 103, 1)",
                            "rgba(234, 100, 67, 1)",
                            "rgba(255, 232, 137, 1)",
                          ],
                        },
                      ],
                    }}
                    options={{
                      cutout: "70%",
                      plugins: {
                        tooltip: {
                          enabled: true,
                          position: "nearest",
                          callbacks: {
                            title: () => {
                              return "";
                            },
                            label: () => {
                              return "Review Breakdown";
                            },
                            footer: (tooltipItems) => {
                              let sum = 0;

                              tooltipItems.forEach(function (tooltipItem) {
                                sum += tooltipItem.parsed;
                              });
                              return `Total reviews: ${sum}`;
                            },
                          },
                        },
                        legend: {
                          position: "bottom",
                          labels: {
                            usePointStyle: true,
                            pointStyle: "circle",
                          },
                        },
                      },
                    }}
                  />
                  <div className="absolute right-0 top-[30%] w-full text-center md:top-[40%]">
                    <p className="text-[#6D7175]">Total Reviews</p>
                    <p className="text-2xl font-semibold">
                      {data.by_rank.reduce(
                        (prev, curr) => +prev + +curr.tag_count,
                        0,
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {!data?.total_report?.average_ranking &&
          !data?.by_rank?.filter(Boolean).length &&
          !Object.entries(data.tags_breakdown).length && (
            <div className="w-full text-center">
              <span className="text-[#8C9196]">
                No data to show at the moment.
              </span>
            </div>
          )}
      </div>
    </div>
  );
};

export default ReviewsReport;
