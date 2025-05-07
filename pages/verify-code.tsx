import axios from "axios";
import type { WithRouterProps } from "next/dist/client/with-router";
import { withRouter } from "next/router";
import React, {
  ChangeEvent,
  FunctionComponent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import Button from "@/components/v2/Button";
import Input from "@/components/v2/Input";
import useToast from "@/hooks/v2/useToast";
import Sentry from "@/lib/sentry";

import BackButton from "../components/BackButton";
import AuthLayout from "../components/layouts/AuthLayout";
import { CODE_LENGTH } from "../config/constants";
import sessionConfig from "../config/session";
import serverApi from "../lib/apiInstances/serverApi";
import { withSessionSsr } from "../lib/withSession";
import { User } from "../types";
import { getFromLocalStorage } from "../utils";
import { logout } from "../utils/auth";

const ConfirmEmail: FunctionComponent<WithRouterProps> = ({ router }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isMismatched, setIsMisMatched] = useState(false);
  const [timer, setTimer] = useState<number>(50);
  const [code, setCode] = useState<string>("");
  const [email, setEmail] = useState("");

  const toast = useToast();

  const user = getFromLocalStorage<User>(sessionConfig.user);
  const tempEmail = getFromLocalStorage<string>(sessionConfig.tempEmail);

  const isDisabled = code?.length < CODE_LENGTH || isLoading;

  useEffect(() => {
    if (tempEmail) {
      setEmail(tempEmail);
    }
  }, []);

  const submit = useCallback(() => {
    if (isMismatched) {
      setIsMisMatched(false);
    }

    if (code.length === CODE_LENGTH) {
      void (async () => {
        try {
          setIsLoading(true);
          const response = await serverApi.post("/auth/verify-code", {
            code: code.toUpperCase(),
            email,
          });
          localStorage.setItem(
            sessionConfig.user,
            JSON.stringify(response?.data?.user),
          );
          await router.push("/reset-password");
        } catch (err) {
          if (axios.isAxiosError(err)) {
            if ([401, 403, 422].includes(Number(err.response?.status))) {
              setCode("");
              setIsMisMatched(true);
              return;
            }
            const msg: string = err?.response?.data?.message || err?.message;
            toast.error(msg);
          }
          Sentry.captureException(err);
        } finally {
          setIsLoading(false);
        }
      })();
    }
  }, [code]);

  const processInput = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.value.includes(" ")) {
      const val = e.target.value;
      setCode(val);
    }
  };

  const timeLeftToReset = useMemo(() => {
    if (timer === 0) {
      return 0;
    }

    let count = timer.toString();

    if (timer < 10) {
      count = `0${timer}`;
    }

    return `00:${count}`;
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

  const resendLink = async () => {
    if (!email) {
      return;
    }
    try {
      setTimer(50);

      await serverApi.post("/auth/forgot-password", { email });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const msg: string = err?.response?.data?.message || err?.message;
        toast.error(msg);
      }

      Sentry.captureException(err);
    }
  };

  const backButtonAction = async () => {
    if (user) {
      await logout();
      return router.replace("/forgot-password");
    }

    return router.replace("/forgot-password");
  };

  return (
    <AuthLayout>
      <div className="rounded-2xl bg-white p-8">
        <BackButton
          backButtonAction={backButtonAction}
          label="Verification Code"
          labelParagraph={`Enter verification code sent to ${email}`}
        />

        <div className="mb-8 px-0 sm:px-8">
          <Input
            type="text"
            name="code"
            id="code"
            label="Code"
            placeholder="Enter verification code"
            inputMode="text"
            minLength={CODE_LENGTH}
            maxLength={CODE_LENGTH}
            value={code}
            readOnly={isLoading}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              if (code.length === 0) {
                setIsMisMatched(false);
              }
              processInput(e);
            }}
            errorMessage={isMismatched ? "Invalid verification code" : null}
          />
        </div>

        <div className="px-0 sm:px-8">
          <Button
            type="submit"
            className="mb-2 w-full"
            size="lg"
            onClick={submit}
            isLoading={isLoading}
            isDisabled={isDisabled}
          >
            Submit
          </Button>
        </div>

        <div className="flex justify-end px-0 sm:px-8">
          {timer ? (
            <p className="text-sm font-bold">
              Expires in <span>{timeLeftToReset}</span>
            </p>
          ) : (
            <p
              className="cursor-pointer text-sm font-bold"
              onClick={resendLink}
              role="presentation"
            >
              Resend code
            </p>
          )}
        </div>
      </div>
    </AuthLayout>
  );
};

export default withRouter(ConfirmEmail);

export const getServerSideProps = withSessionSsr(() => ({
  props: {},
}));
