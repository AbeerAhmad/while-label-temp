import React, { ChangeEvent, FC, useState } from "react";

import Checkbox from "@/components/v2/Checkbox";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import { ModalHook } from "@/types/UseModal";

interface IncentiveEventModalProps {
  controller: ModalHook<{
    type: string;
    points: string;
    isFirstSuccessfulOrder?: boolean;
  }>;
  onSave: (
    type: string,
    points: string,
    isFirstSuccessfulOrder: boolean,
  ) => void;
  isLoading: boolean;
}

const IncentiveEventModal: FC<IncentiveEventModalProps> = ({
  controller,
  onSave,
  isLoading,
}) => {
  const [eventType, setEventType] = useState(controller.modalData.type);
  const [eventPoints, setEventPoints] = useState(controller.modalData.points);
  const [isFirstOrder, setIsFirstOrder] = useState(
    !!controller.modalData.isFirstSuccessfulOrder,
  );

  return (
    <Modal
      isOpen={controller.isOpen}
      onOpen={controller.openModal}
      onOpenChange={controller.onOpenChange}
      onClose={controller.closeModal}
      showDivider
      successButtonLoader={isLoading}
      isDisabled={isLoading}
      showOpenButton={false}
      showModalFooter={true}
      placement="top"
      handleSubmit={() => onSave(eventType, eventPoints, isFirstOrder)}
      size="2xl"
      title="Edit event"
    >
      <div className="flex flex-col gap-4">
        <Input
          label="Event Type"
          value={eventType}
          inputClass="capitalize"
          description={
            eventType == "signup"
              ? "Give points when a new user downloads your app and successfully creates an account."
              : "Give points when a user successfully place an order."
          }
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setEventType(e.target.value)
          }
          disabled
        />
        <Input
          label="Number of Points"
          type="number"
          value={eventPoints}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setEventPoints(String(e.target.value))
          }
        />
        {eventType === "checkout" && (
          <Checkbox
            isSelected={isFirstOrder}
            onChange={(e) => setIsFirstOrder(e.target.checked)}
          >
            First Successful Order Only (within 1 year)
          </Checkbox>
        )}
      </div>
    </Modal>
  );
};

export default IncentiveEventModal;
