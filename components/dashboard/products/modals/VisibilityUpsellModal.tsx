import React, { FC } from "react";

import ConfirmationModal from "@/components/v2/ConfirmationModal";
import { Product } from "@/types";
import { ModalHook } from "@/types/UseModal";

import ModalTitle from "../ModalTitle";

type Props = {
  modalController: ModalHook<{
    products: Product[];
    payload: {
      visible?: boolean;
      upsell?: boolean;
    };
    title: string;
    description: string;
  }>;
  handler: () => void;
  loading: boolean;
};

const VisibilityUpsellModal: FC<Props> = ({
  modalController,
  handler,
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
          title={modalController.modalData.title ?? ""}
          name={modalController?.modalData?.products
            ?.map((products) => products?.name)
            ?.join(",")}
        />
      }
      successButtonLoader={loading}
      confirmButtonCyLabel={"confirm_cancel_promotion"}
      closeButtonLabel="Cancel"
      handleSubmit={handler}
      successButtonLabel="Yes"
    >
      <p className="py-2">{modalController.modalData?.description ?? ""}</p>
    </ConfirmationModal>
  );
};

export default VisibilityUpsellModal;
