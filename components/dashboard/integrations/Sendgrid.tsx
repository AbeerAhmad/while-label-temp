import { Image } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import NextImage from "next/image";
import React, { FC, useEffect, useMemo, useState } from "react";
import { HiCheckBadge } from "react-icons/hi2";
import { IoLink } from "react-icons/io5";

import sessionConfig from "@/config/session";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Store, User } from "@/types";
import { getFromLocalStorage } from "@/utils";

import SendgridForm from "../../forms/SendgridForm";
import Button from "../../v2/Button";
import Card from "../../v2/Card";
import ConfirmationModal from "../../v2/ConfirmationModal";
import Modal from "../../v2/Modal";

const SendgridConnect: FC = () => {
  const storeObj = getFromLocalStorage<Store>(sessionConfig.store);
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const [store, setStore] = useState<Store>();
  const [loading, setLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [checkingVerifiedStatus, setCheckingVerifiedStatus] = useState(false);
  const [timer, setTimer] = useState(0);

  const alertModalController = useModal();
  const resendModalController = useModal();
  const disconnectModalController = useModal();
  const configController = useModal();
  const infoModalController = useModal();

  const toast = useToast();
  const queryClient = useQueryClient(); //TODO: Migrate these server calls to sendgrid own mutations
  const { hasPermission } = usePermissions(user);

  const createSendGridPermissions = hasPermission("sendGrid:create");
  const updateSendGridPermissions = hasPermission("sendGrid:update");

  const timeLeftToReset = useMemo(() => {
    if (timer === 0) {
      return null;
    }
    const minute = timer / 60;
    const seconds = timer % 60;
    let secondsStr = seconds.toString();

    if (seconds < 10) {
      secondsStr = `0${seconds}`;
    }

    return `${Math.floor(minute)}:${secondsStr}`;
  }, [timer]);

  useEffect(() => {
    if (timer) {
      const myInterval = setInterval(() => {
        setTimer((c) => c - 1);
      }, 1000);

      return () => {
        clearInterval(myInterval);
      };
    }
  }, [timer]);

  useEffect(() => {
    if (storeObj) {
      setStore(storeObj);

      void (async () => {
        setCheckingVerifiedStatus(true);
        try {
          const { data } = await serverApi.get(
            `/stores/${String(storeObj?.store_id)}/sendgrid-connect`,
          );
          setIsVerified(!!data?.verified);
        } catch (error) {
          //
        } finally {
          setCheckingVerifiedStatus(false);
        }
      })();
    }
  }, []);

  const disconnect = async () => {
    if (!updateSendGridPermissions) {
      toast.error("Insufficient permission to disconnect from SendGrid");
    }
    setLoading(true);
    try {
      await serverApi.delete(
        `/stores/${String(store?.store_id)}/sendgrid-connect`,
      );
      const { data } = await serverApi.get(
        `/stores/${String(store?.store_id)}`,
      );
      toast.success("Sendgrid sender deleted");
      localStorage.setItem(sessionConfig.store, JSON.stringify(data?.store));
      queryClient.setQueryData(["store", data?.store?.store_id], data?.store);
      setStore(data?.store as Store);
      setIsVerified(false);
    } catch (error: any) {
      toast.error("Unable to disconnect sendgrid. Please try again later.");
    } finally {
      disconnectModalController.closeModal();
      setLoading(false);
    }
  };

  const resendVerification = async () => {
    if (!updateSendGridPermissions) {
      toast.error("Insufficient permission to resend verification to SendGrid");
    }
    setLoading(true);
    try {
      await serverApi.post(
        `/stores/${String(store?.store_id)}/resend-sendgrid-verification`,
        {},
      );
      const { data } = await serverApi.get(
        `/stores/${String(store?.store_id)}`,
      );

      localStorage.setItem(sessionConfig.store, JSON.stringify(data?.store));
      queryClient.setQueryData(["store", data?.store?.store_id], data?.store);
      setStore(data?.store as Store);
      setTimer(300);
      toast.success("Verification resent successfully.");
      resendModalController.closeModal();
    } catch (error: any) {
      resendModalController.closeModal();
      toast.error(
        "Unable to resend verification request. Please try again later.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      cardHeader={
        <div className="flex w-full flex-col gap-2 px-2">
          <div className="w-fit rounded-md border border-[rgb(201,204,207)] p-2">
            <Image
              width={40}
              height={30}
              as={NextImage}
              src={"/svg/sendgrid.svg"}
              alt={`sendgrid logo`}
            />
          </div>
          <div className="flex w-full justify-between">
            <h1 className="text-xl font-medium">Sendgrid</h1>
            {store?.sendgrid_integration?.active && !checkingVerifiedStatus && (
              <div className="flex items-center gap-1">
                <IoLink color={"#5C5F62"} size={20} />
                <span className="text-sm text-[#0171EA]">
                  {`${String(store?.sendgrid_integration?.from_email)}`}
                </span>
                {isVerified && <HiCheckBadge color="#0171EA" size={20} />}
              </div>
            )}
          </div>
        </div>
      }
      cardFooter={
        <div className="flex w-full flex-col justify-start gap-2 px-2 md:flex-row md:justify-between">
          {store?.sendgrid_integration?.active ? (
            checkingVerifiedStatus ? (
              <div>
                <div>
                  <span className="text-sm text-[#686A6F]">
                    Checking verification status, please wait...
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2 md:flex-row">
                {!isVerified && (
                  <>
                    <Button
                      disabled={!updateSendGridPermissions || timer > 0}
                      onClick={resendModalController.openModal}
                      className="rounded-md border-1 border-pd-gray-450 text-[#202223]"
                      variant="bordered"
                      color="default"
                    >
                      {timer > 0 ? (
                        <span>Resend in {timeLeftToReset}</span>
                      ) : (
                        <span>Resend</span>
                      )}
                    </Button>
                  </>
                )}
                <Button
                  disabled={!updateSendGridPermissions}
                  onClick={disconnectModalController.openModal}
                  className="rounded-md border-1 border-pd-gray-450 text-[#202223]"
                  variant="bordered"
                  color="default"
                >
                  Delete sender
                </Button>
              </div>
            )
          ) : (
            createSendGridPermissions && (
              <Button
                className=" rounded-md border-1 border-pd-gray-450 text-[#202223]"
                variant="bordered"
                color="default"
                onClick={configController.openModal}
              >
                <span>Create a sender</span>
              </Button>
            )
          )}
          <button
            onClick={infoModalController.openModal}
            className="text-sm text-[#1F5199] hover:cursor-pointer"
          >
            Need help?
          </button>
        </div>
      }
      ShowFooterDivider
      className="sendgrid-integration w-full max-w-[450px] border border-[#C9CCCF] shadow-none"
    >
      <p className="text-sm text-[#202223]">
        Send emails to your customers using your custom email.
      </p>

      <SendgridForm
        store={store!}
        setStore={setStore}
        queryClient={queryClient}
        toast={toast}
        configController={configController}
        openAlertModal={alertModalController.openModal}
      />

      <ConfirmationModal
        onOpen={disconnectModalController.openModal}
        isOpen={disconnectModalController.isOpen}
        onOpenChange={disconnectModalController.onOpenChange}
        onClose={disconnectModalController.closeModal}
        title="Delete Sendgrid sender?"
        handleSubmit={disconnect}
        successButtonLoader={loading}
      >
        <p className="py-2">
          Are you sure you want to delete your Sendgrid sender?
        </p>
      </ConfirmationModal>

      <ConfirmationModal
        onOpen={resendModalController.openModal}
        isOpen={resendModalController.isOpen}
        onOpenChange={resendModalController.onOpenChange}
        onClose={resendModalController.closeModal}
        title="Resend verification"
        handleSubmit={resendVerification}
        successButtonLoader={loading}
      >
        <p className="py-2">
          Are you sure you want to resend verification email?
        </p>
      </ConfirmationModal>

      <Modal
        onOpen={alertModalController.openModal}
        isOpen={alertModalController.isOpen}
        onOpenChange={alertModalController.onOpenChange}
        onClose={alertModalController.closeModal}
        title="Verify Sendgrid sender"
        placement="top"
        showFooterDivider
        showOpenButton={false}
        size="xl"
        successButtonLabel="Okay"
        handleSubmit={alertModalController.closeModal}
      >
        <p className="py-2">
          We sent a verification email to{" "}
          {store?.sendgrid_integration?.from_email}. Go to your email to
          complete the verification process.
        </p>
      </Modal>

      <Modal
        onClose={infoModalController.closeModal}
        isOpen={infoModalController.isOpen}
        onOpen={infoModalController.openModal}
        handleSubmit={infoModalController.closeModal}
        onOpenChange={infoModalController.onOpenChange}
        placement="top"
        title="How to connect your Sendgrid Account"
        size="3xl"
        showOpenButton={false}
        successButtonLabel="Done"
        scrollBehavior="inside"
        showFooterDivider={true}
      >
        <div className="flex flex-col gap-2 py-3">
          <ol
            className="flex flex-col gap-2 text-sm"
            style={{ listStylePosition: "inside", listStyleType: "decimal" }}
          >
            <li>
              Click on <b>Create a sender</b>
            </li>
            <li>
              Fill the form and <b>Save</b>
            </li>
            <li>
              A verification email will be sent to you, go to your email to
              complete the verification process. Make sure you&apos;re logged in
              to your <b>Sendgrid account</b>
            </li>
            <li>
              Refresh this page to get the latest data once the verification
              process is done.
            </li>
            <li>Integration complete</li>
          </ol>
        </div>
      </Modal>
    </Card>
  );
};

export default SendgridConnect;
