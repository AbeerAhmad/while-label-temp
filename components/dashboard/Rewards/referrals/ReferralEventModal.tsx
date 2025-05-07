import { Radio, RadioGroup } from "@nextui-org/react";
import { Form, Formik, FormikHelpers } from "formik";
import React, { FC, useState } from "react";

import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import { ModalHook } from "@/types/UseModal";
import { ReferralsSchema } from "@/validations";

interface ReferralEventModalProps {
  controller: ModalHook<{
    referrer_reward: string;
    referee_reward: string;
    selected_option: string;
  }>;
  onSave: (
    data: {
      referrer_reward: string;
      referee_reward: string;
      selected_option: string;
    },
    helpers: FormikHelpers<{
      referrer_reward: string;
      referee_reward: string;
    }>,
  ) => void;
  isLoading: boolean;
}

const ReferralSelection = {
  refereeOnly: "referee_only",
  referrerOnly: "referrer_only",
  both: "both",
};

const ReferralEventModal: FC<ReferralEventModalProps> = ({
  controller,
  onSave,
  isLoading,
}) => {
  const initialValues = {
    referrer_reward: controller.modalData.referrer_reward,
    referee_reward: controller.modalData.referee_reward,
  };

  const [selectedOption, setSelectedOption] = useState(
    controller.modalData.selected_option,
  );

  return (
    <Formik
      initialValues={initialValues}
      enableReinitialize
      validateOnChange
      validationSchema={ReferralsSchema}
      onSubmit={(values, helpers) => {
        const data = { ...values, selected_option: selectedOption };
        onSave(data, helpers);
      }}
    >
      {({
        values,
        errors,
        touched,
        handleChange,
        handleBlur,
        handleSubmit,
      }) => (
        <Modal
          isOpen={controller.isOpen}
          onOpen={controller.openModal}
          onOpenChange={controller.onOpenChange}
          onClose={controller.closeModal}
          showDivider
          showOpenButton={false}
          isDisabled={isLoading}
          successButtonLoader={isLoading}
          handleSubmit={handleSubmit}
          showModalFooter={true}
          placement="top"
          size="4xl"
          title="Edit event"
        >
          <Form>
            <div className="flex flex-col gap-4">
              <div className="size-full py-4">
                <RadioGroup
                  value={selectedOption}
                  onValueChange={(value: string) => {
                    setSelectedOption(value);
                  }}
                >
                  <div className="flex w-full items-center gap-4">
                    <Radio value={ReferralSelection.referrerOnly}>
                      Give point to referrer only
                    </Radio>
                    <Radio value={ReferralSelection.refereeOnly}>
                      Give point to referee only
                    </Radio>
                    <Radio value={ReferralSelection.both}>
                      Give point to both referrer and referee
                    </Radio>
                  </div>
                </RadioGroup>
              </div>

              <div className="flex flex-col items-center  gap-4">
                {selectedOption !== ReferralSelection.refereeOnly && (
                  <Input
                    type="number"
                    name={`referrer_reward`}
                    id={`referrer_reward`}
                    label={"Number of points - Referrer"}
                    placeholder="Enter points"
                    value={String(values.referrer_reward)}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    description={`Upon the referee downloading the app and successfully completing a checkout, the referrer will be awarded ${
                      values.referrer_reward
                    } point${Number(values.referrer_reward) > 1 ? "s" : ""}.`}
                    errorMessage={
                      touched?.referrer_reward && errors?.referrer_reward
                        ? errors?.referrer_reward
                        : ""
                    }
                  />
                )}
                {selectedOption !== ReferralSelection.referrerOnly && (
                  <Input
                    type="number"
                    name={`referee_reward`}
                    id={`referee_reward`}
                    label={"Number of points - Referee"}
                    placeholder="Enter points"
                    value={String(values.referee_reward)}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    description={`Upon downloading the app and completing a successful checkout, the referee will be awarded ${
                      values.referee_reward
                    } point${Number(values.referee_reward) > 1 ? "s" : ""}.`}
                    errorMessage={
                      touched?.referee_reward && errors?.referee_reward
                        ? errors?.referee_reward
                        : ""
                    }
                  />
                )}
              </div>
            </div>
          </Form>
        </Modal>
      )}
    </Formik>
  );
};

export default ReferralEventModal;
