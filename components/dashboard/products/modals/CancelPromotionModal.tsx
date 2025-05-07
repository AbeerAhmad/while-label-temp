import React, { FC } from "react";

import ConfirmationModal from "@/components/v2/ConfirmationModal";
import { Product } from "@/types";
import { ModalHook } from "@/types/UseModal";

import ModalTitle from "../ModalTitle";

type Props = {
  modalController: ModalHook<{ products: Product[] }>;
  cancelPromotionHandler: () => void;
  loading: boolean;
};

const CancelPromotionModal: FC<Props> = ({
  modalController,
  cancelPromotionHandler,
  loading,
}) => {
  return (
    <ConfirmationModal
      isOpen={modalController?.isOpen}
      onClose={modalController?.closeModal}
      size="3xl"
      placement="top"
      onOpenChange={modalController.onOpenChange}
      customTitle={
        <ModalTitle
          product={modalController?.modalData?.products[0]}
          showImage={modalController?.modalData?.products?.length === 1}
          title="Cancel promotion for this item"
          name={modalController?.modalData?.products
            ?.map((products) => products?.name)
            ?.join(",")}
        />
      }
      successButtonLoader={loading}
      confirmButtonCyLabel={"confirm_canel_promotion"}
      closeButtonLabel="Cancel"
      handleSubmit={cancelPromotionHandler}
      successButtonLabel="Yes"
    >
      <p className="py-2">
        Are you sure you want to cancel the promotion for this item?
      </p>
    </ConfirmationModal>
  );
};

export default CancelPromotionModal;
