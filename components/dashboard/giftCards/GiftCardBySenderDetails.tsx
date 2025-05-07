import { Divider } from "@nextui-org/react";
import Image from "next/image";
import React, { FC } from "react";

import Chip from "@/components/v2/Chip";
import Modal from "@/components/v2/Modal";
import Table from "@/components/v2/Table";
import { RISK_LEVELS } from "@/config/constants";
import sessionConfig from "@/config/session";
import { useGetAllGiftsBySenderId } from "@/hooks/queries/gifts/useGiftsQuery";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { GiftCountType, User } from "@/types";
import { ModalHook } from "@/types/UseModal";
import { centsToDollars, getErrorMessage, getFromLocalStorage } from "@/utils";
import { isOwnerOrAdmin } from "@/utils/users";

const GiftCardBySenderTableColumns = [
  {
    key: "date",
    label: "Date",
  },
  {
    key: "recipient",
    label: "Recipient",
  },
  {
    key: "amount",
    label: "Amount",
  },
  {
    key: "gift_card_number",
    label: "Gift Card No.",
  },
  {
    key: "risk_level",
    label: "Risk level",
  },
  {
    key: "status",
    label: "Status",
  },
];

const GiftCardBySenderDetails: FC<{
  giftCardSenderDetailsController: ModalHook<{ data: GiftCountType }>;
}> = ({ giftCardSenderDetailsController }) => {
  const toast = useToast();
  const skeleton = useSkeleton();
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const { data, isLoading, isFetching, isPlaceholderData, isError, error } =
    useGetAllGiftsBySenderId(
      giftCardSenderDetailsController?.modalData?.data?.sender_id,
    );

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <Modal
      onOpen={giftCardSenderDetailsController.openModal}
      isOpen={giftCardSenderDetailsController.isOpen}
      onOpenChange={giftCardSenderDetailsController.onOpenChange}
      onClose={giftCardSenderDetailsController.closeModal}
      showOpenButton={false}
      scrollBehavior="inside"
      isDismissable={false}
      placement="top"
      bodyClass="p-0"
      headerClass="w-full p-0 bg-[#F0F0F0] rounded-xl"
      title={
        <div className="flex w-full flex-col items-center justify-center">
          <Image
            src={"/svg/gift-details.svg"}
            alt="bag"
            width={250}
            height={100}
          />
          <div className="flex w-full flex-col items-center justify-center bg-white px-4 ">
            <div className="flex w-full flex-col items-center justify-center py-4">
              <span className=" text-2xl font-medium">
                {`${String(
                  giftCardSenderDetailsController.modalData?.data.sender_name,
                )} ` || ""}
              </span>
              <h1 className="text-sm font-normal text-pd-gray-550">
                {giftCardSenderDetailsController.modalData?.data?.email}
              </h1>
              <h1 className="text-sm font-normal text-pd-gray-550">
                {giftCardSenderDetailsController.modalData?.data?.phone}
              </h1>
            </div>
          </div>
        </div>
      }
      size="4xl"
      successButtonLabel="Done"
      handleSubmit={giftCardSenderDetailsController.closeModal}
    >
      <div className="">
        {isLoading || isFetching ? (
          skeleton.list()
        ) : (
          <div className="w-full px-4 pt-4">
            <Table
              className="overflow-x-auto"
              removeWrapper
              baseClass="rounded-none border-x md:border-none border-pd-gray-200 md:shadow-none shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
              thClass="!rounded-none md:bg-white bg-[#FAFBFB] border-b border-gray-200 md:border-none text-black font-medium text-sm sm:py-4 py-6 "
              columns={GiftCardBySenderTableColumns}
              rows={
                data?.gifts?.map((gift) => {
                  const riskLevel =
                    RISK_LEVELS[gift.risk_level as keyof typeof RISK_LEVELS];

                  return {
                    key: gift.gift_id,
                    date: new Date(gift.created_at).toLocaleDateString(),
                    recipient: `${gift.recipient_info.first_name ?? ""} ${
                      gift.recipient_info.last_name ?? ""
                    }`,
                    amount: centsToDollars(Number(gift.amount_in_cents)),
                    gift_card_number: isOwnerOrAdmin(user)
                      ? gift.code
                      : "xxxxxxxxxxxxxxxx",
                    risk_level: (
                      <Chip size="sm" className={riskLevel?.bgColor}>
                        {riskLevel?.text}
                      </Chip>
                    ),
                    status: (
                      <div className="flex items-center space-x-2">
                        {gift.redeemed ? (
                          <Chip className="bg-[#AEE9D1]" size="sm">
                            Redeemed
                          </Chip>
                        ) : (
                          <Chip className="bg-[#FFD79D]" size="sm">
                            Not Redeemed
                          </Chip>
                        )}
                      </div>
                    ),
                  };
                }) || []
              }
              isLoading={isPlaceholderData}
            />
          </div>
        )}
      </div>
      <Divider />
    </Modal>
  );
};

export default GiftCardBySenderDetails;
