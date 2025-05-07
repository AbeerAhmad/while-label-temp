import classNames from "classnames";
import Image from "next/image";
import { useRouter } from "next/router";
import React from "react";

import { ModalHook } from "../../types/UseModal";
import Title from "../PageHeader";
import Button from "../v2/Button";
import Modal from "../v2/Modal";

interface Props {
  signInModal: ModalHook;
}
export default function CreateAccountModal({ signInModal }: Props) {
  const router = useRouter();
  const goToSignUp = () => {
    void router.push(`/signup`);
  };
  return (
    <Modal
      wrapperClass="!w-full"
      showOpenButton={false}
      className="!w-full"
      backdropClass="!h-full !w-full"
      size="3xl"
      placement="center"
      isOpen={signInModal.isOpen}
      onOpenChange={signInModal.onOpenChange}
      onClose={signInModal.closeModal}
      showModalFooter={false}
      showDivider={false}
    >
      <div className="-mt-15 flex h-[446px] flex-col items-center gap-4 py-[70px]">
        <Image
          width={144}
          height={144}
          src={`/svg/world.svg`}
          alt="item"
          className="rounded"
          style={{
            borderRadius: "50%",
          }}
          loading="lazy"
        />
        <Title
          content="Create your account"
          className={classNames("text-xl font-medium text-[#202223] leading-6")}
        />
        <Title
          content={
            "Get started with a Per Diem account with the flexibility of no full commitment until you're ready to publish your mobile app."
          }
          className={classNames(
            "text-sm font-normal text-[#202223] leading-6 text-center",
          )}
        />
        <Button onClick={goToSignUp}>
          <span>Create my account</span>
        </Button>
      </div>
    </Modal>
  );
}
