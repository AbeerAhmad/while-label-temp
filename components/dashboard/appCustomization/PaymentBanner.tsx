import { Tooltip } from "@nextui-org/react";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { FC, useEffect, useState } from "react";
import { BsExclamationDiamondFill } from "react-icons/bs";
import { IoCheckmarkCircleSharp } from "react-icons/io5";

import Button from "@/components/v2/Button";
import Modal from "@/components/v2/Modal";
import { STRIPE_CALLBACK_STATUS, SUPPORT_EMAIL } from "@/config/constants";
import useModal from "@/hooks/v2/useModal";

const PaymentBanner: FC<{ isPaymentCallback: string }> = ({
  isPaymentCallback,
}) => {
  const router = useRouter();
  const paymentModalController = useModal();

  const [paymentStatus] = useState({
    showBanner: !!isPaymentCallback,
    success: isPaymentCallback === STRIPE_CALLBACK_STATUS.SUCCESS,
  });

  useEffect(() => {
    {
      isPaymentCallback && paymentModalController.openModal();
    }
  }, []);

  return (
    <Modal
      showOpenButton={false}
      showDivider={false}
      showSuccessButton={false}
      placement="top"
      bodyClass="py-8"
      isOpen={paymentModalController.isOpen}
      onOpen={paymentModalController.openModal}
      onClose={paymentModalController.closeModal}
      onOpenChange={paymentModalController.onOpenChange}
      size="2xl"
    >
      <div className="flex flex-col items-center justify-center gap-4">
        {paymentStatus.success ? (
          <IoCheckmarkCircleSharp color="#007F5F" size={45} />
        ) : (
          <BsExclamationDiamondFill size={45} color="#D72C0D" />
        )}
        <div className="flex flex-col items-center gap-4 px-8">
          <div className="flex flex-col items-center justify-center gap-2">
            <h1 className="text-center text-xl font-medium">
              {paymentStatus.success
                ? "Payment successful"
                : "Payment unsuccessful"}
            </h1>
            {paymentStatus.success ? (
              <p className="text-center text-sm">
                Payment confirmed! Your mobile app will be published within the
                next 24 hours.
              </p>
            ) : (
              <p className="text-center text-sm">
                Your payment was not successful. Please try again.
              </p>
            )}
          </div>
          <Button
            onClick={() => {
              paymentStatus.success
                ? paymentModalController.closeModal()
                : void router.push(`/onboarding/pricing`);
            }}
          >
            {paymentStatus.success ? "Okay" : "Buy a plan"}{" "}
          </Button>
          {!paymentStatus.success && (
            <div className=" flex items-center gap-2 ">
              <h1 className="text-[#202223] ">Need help?</h1>
              <Tooltip
                placement="bottom"
                color="foreground"
                showArrow={true}
                content={SUPPORT_EMAIL}
              >
                <Link
                  className="text-[#202223] underline underline-offset-1"
                  href={`mailto:${SUPPORT_EMAIL}`}
                >
                  Contact us
                </Link>
              </Tooltip>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default PaymentBanner;
