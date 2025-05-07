import { Link } from "@nextui-org/react";
import Image from "next/image";
import { useRouter } from "next/router";
import { parseAsInteger, useQueryState } from "nuqs";
import React, { FC, ReactNode, useEffect, useState } from "react";
import { BiSortAlt2 } from "react-icons/bi";

import Button from "@/components/v2/Button";
import Chip from "@/components/v2/Chip";
import DateRangePicker from "@/components/v2/DateRangePicker";
import FilterableSelect from "@/components/v2/FilterableSelect";
import Table from "@/components/v2/Table";
import { LIMIT, RISK_LEVELS } from "@/config/constants";
import { useGetStoreCreditTransactions } from "@/hooks/queries/storeCredit/useStoreCreditQuery";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { OrderCustomerType, OrderRiskLevel } from "@/types/Order";
import { centsToDollars, getErrorMessage } from "@/utils";

type StoreCreditTransactionsTableType = {
  key: string;
  customer: string;
  date: string;
  amount: string;
  risk_level: ReactNode;
};

const storeCreditTransactionsTableColumns = [
  {
    key: "customer",
    label: "Customer",
  },
  {
    key: "date",
    label: "Date/Time",
  },
  {
    key: "amount",
    label: "Amount",
  },
  {
    key: "risk_level",
    label: "Risk level",
  },
];

const StoreCreditTransactions: FC = () => {
  const skeleton = useSkeleton();

  const [orderBy, setOrderBy] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(0);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [riskFilter, setRiskFilter] = useQueryState("risk", parseAsInteger);

  const { data, isLoading, isPlaceholderData, isError, error } =
    useGetStoreCreditTransactions(
      page,
      orderBy,
      startDate,
      endDate,
      riskFilter as OrderRiskLevel,
    );

  const [
    storeCreditTransactionsTableData,
    setStoreCreditTransactionsTableData,
  ] = useState<StoreCreditTransactionsTableType[]>([]);

  const router = useRouter();
  const toast = useToast();

  useEffect(() => {
    if (data && data?.orders) {
      const tableData: StoreCreditTransactionsTableType[] = data?.orders?.map(
        (order: OrderCustomerType) => {
          const riskLevel = RISK_LEVELS[order?.risk_level];
          return {
            key: order.order_id,
            customer: `${order.first_name} ${order.last_name}`,
            date: new Date(String(order.created_at)).toLocaleString() || "",

            risk_level: (
              <Chip className={riskLevel?.bgColor}>{riskLevel?.text}</Chip>
            ),
            amount: centsToDollars(order.total_amount_in_cents),
          };
        },
      );
      setStoreCreditTransactionsTableData(tableData);
    }
  }, [data]);

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <div className="w-full p-4">
      <div className="mt-2 flex items-center gap-4 border border-[#E1E3E5] bg-white">
        <Link
          className=" flex h-full cursor-pointer items-center gap-3 py-4 pl-3"
          onClick={() => router.push(`/dashboard/store-credit`)}
        >
          <div>
            <Image
              width={25}
              height={25}
              src={"/svg/back-button-exit.svg"}
              alt="exit"
            />
          </div>
          <h1 className="text-black">Back</h1>
        </Link>
        <h3 className=" border-l border-[#E1E3E5] py-4 pl-4 text-2xl font-medium">
          Store credit transactions
        </h3>
      </div>

      <div className="rounded-md bg-white py-4">
        <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-t-md border-x border-t border-pd-gray-200 p-2 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
          <div className="flex flex-1 flex-wrap items-center gap-3 sm:flex-nowrap md:w-[30%] md:flex-none">
            <div className="w-32">
              <DateRangePicker
                startDate={startDate}
                endDate={endDate}
                setStartDate={setStartDate}
                setEndDate={setEndDate}
              />
            </div>
            <div className="">
              <FilterableSelect
                className="w-60"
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
          </div>

          <Button
            variant="bordered"
            color="default"
            size="md"
            className="min-w-12 gap-0 rounded-md border-1 border-pd-gray-350 px-1 text-black"
            onClick={() => {
              orderBy === "desc" ? setOrderBy("asc") : setOrderBy("desc");
            }}
          >
            <BiSortAlt2 color="#5C5F62" size={22} />
          </Button>
        </div>
        {isLoading ? (
          skeleton.list()
        ) : (
          <div>
            <Table
              emptyContent="No transactions found"
              className="overflow-x-auto"
              removeWrapper
              baseClass="rounded-none border-x border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
              thClass="!rounded-none bg-[#FAFBFB] border-b border-gray-200 text-black font-medium text-sm sm:py-4 py-6 "
              columns={storeCreditTransactionsTableColumns}
              rows={storeCreditTransactionsTableData}
              showPagination={true}
              isLoading={isPlaceholderData}
              paginationAction={setPage}
              limit={LIMIT}
              total={data?.total_orders}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default StoreCreditTransactions;
