import { DropdownItem, Tooltip } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import React, { FC, ReactNode, useEffect, useState } from "react";
import { BiSortAlt2 } from "react-icons/bi";

import FeatureToggle from "@/components/FeatureToggle";
import PageHeader from "@/components/PageHeader";
import { RefreshIcon } from "@/components/svg/RefreshIcon";
import Button from "@/components/v2/Button";
import Chip from "@/components/v2/Chip";
import Dropdown from "@/components/v2/Dropdown";
import Table from "@/components/v2/Table";
import { FEATURE_FLAGS, LIMIT, QUERY_PARAMS } from "@/config/constants";
import useGetReferrals from "@/hooks/queries/referrals/useReferralsQuery";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useMediaQuery } from "@/hooks/v2/useMediaQuery";
import useModal from "@/hooks/v2/useModal";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { ReferralsType } from "@/types";
import { getErrorMessage } from "@/utils";

import ViewReferral from "./ViewReferral";

type ReferralsTableType = {
  key: string;
  sender: string;
  recipient: string;
  date: string;
  sender_point: ReactNode;
  recipient_point: ReactNode;
};

const referralsTableColumns = [
  {
    key: "sender",
    label: "Sender",
  },
  {
    key: "recipient",
    label: "Recipient",
  },
  {
    key: "date",
    label: "Date",
  },
  {
    key: "sender_point",
    label: "Sender Point",
  },
  {
    key: "recipient_point",
    label: "Recipient Point",
  },
  {
    key: "menu",
    label: "",
  },
];

const Referrals: FC = () => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { data: store } = useGetActiveStore();
  const isRefralFeatureEnabled = store?.features_flag?.referrals;
  const [orderBy, setOrderBy] = useQueryState(
    QUERY_PARAMS.orderBy,
    parseAsString.withDefault("desc"),
  );
  const widthMatches = useMediaQuery("(max-width: 321px)");

  const [page, setPage] = useQueryState(
    QUERY_PARAMS.offset,
    parseAsInteger.withDefault(0),
  );

  const skeleton = useSkeleton();

  const toast = useToast();
  const viewReferralController = useModal<{ id: string }>();

  const { data, isPlaceholderData, isLoading, isError, isFetching, error } =
    useGetReferrals(orderBy, page, isRefralFeatureEnabled);

  const [referralsTableData, setReferralsTableData] = useState<
    ReferralsTableType[]
  >([]);

  useEffect(() => {
    if (data?.referrals) {
      const tableData: ReferralsTableType[] = data.referrals.map(
        (referral: ReferralsType, index) => {
          const timestamp = Number(referral?.created_at) * 1000;
          return {
            key: `${index}`,
            sender: referral.referrer_name ?? "",
            recipient: referral.referee_name ?? "",
            date: new Date(timestamp).toLocaleDateString(),
            sender_point: (
              <Chip className={"bg-[#AEE9D1]"} size="sm">
                +{referral.referrer_reward} points
              </Chip>
            ),
            recipient_point: (
              <Chip className={"bg-[#AEE9D1]"} size="sm">
                +{referral.referee_reward} points
              </Chip>
            ),
            menu: (
              <div className="flex items-center justify-end ">
                <Dropdown>
                  <DropdownItem
                    onPress={() =>
                      viewReferralController.openModal({
                        id: referral.referrer_id,
                      })
                    }
                  >
                    View sender
                  </DropdownItem>
                  <DropdownItem
                    onPress={() =>
                      viewReferralController.openModal({
                        id: referral.referee_id,
                      })
                    }
                  >
                    View recipient
                  </DropdownItem>
                </Dropdown>
              </div>
            ),
          };
        },
      );
      setReferralsTableData(tableData);
    }
  }, [data]);

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <div className="p-4">
      <div className="flex flex-wrap items-center justify-between pb-4">
        <PageHeader content="Referrals" />
        <Tooltip
          showArrow
          color="foreground"
          content="Configure your referral settings"
          delay={500}
        >
          <div>
            <Button size="md" onClick={() => void router.push("rewards")}>
              Referrals settings
            </Button>
          </div>
        </Tooltip>
      </div>
      <FeatureToggle
        displayFeatureName="referral"
        featureFlag={FEATURE_FLAGS.Referrals}
        permissionKey="featureFlag:update"
      />
      {isRefralFeatureEnabled && (
        <div className="rounded-md bg-white">
          <div className="flex w-full flex-1 flex-wrap items-center justify-between gap-3 rounded-t-md border-x border-t border-pd-gray-200 p-2 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
            <div
              className={`flex w-full flex-1 items-center gap-2 ${
                widthMatches ? "justify-start" : "justify-end"
              }`}
            >
              <Tooltip color="foreground" showArrow content="Refresh">
                <div>
                  <Button
                    onClick={() => {
                      void queryClient.invalidateQueries({
                        queryKey: ["referrals"],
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

              <Tooltip
                color="foreground"
                showArrow={true}
                content="Sort by name"
              >
                <div>
                  <Button
                    variant="bordered"
                    color="default"
                    size="md"
                    className="min-w-12 gap-0 rounded-md border-1 border-pd-gray-350 px-1 text-black"
                    onClick={() => {
                      orderBy === "desc"
                        ? void setOrderBy("asc")
                        : void setOrderBy("desc");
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
              columns={referralsTableColumns}
              rows={referralsTableData}
              showPagination={true}
              baseClass="rounded-none border-x border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
              thClass="!rounded-none bg-[#FAFBFB] border-b border-gray-200 text-black font-medium text-sm sm:py-4 py-6 "
              isLoading={isPlaceholderData}
              tdClass="text-sm py-2  min-w-fit xl:max-w-[2rem]"
              paginationAction={setPage}
              limit={LIMIT}
              total={data?.total_referrals}
            />
          )}
        </div>
      )}
      {viewReferralController.isOpen && (
        <ViewReferral controller={viewReferralController} />
      )}
    </div>
  );
};

export default Referrals;
