import axios from "axios";
import type { WithRouterProps } from "next/dist/client/with-router";
import Link from "next/link";
import { withRouter } from "next/router";
import React, {
  ChangeEvent,
  ClipboardEvent,
  FunctionComponent,
  KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { MdKeyboardBackspace } from "react-icons/md";

import Button from "@/components/v2/Button";
import Spinner from "@/components/v2/Spinner";
import useToast from "@/hooks/v2/useToast";
import Sentry from "@/lib/sentry";

import AdminAuthLayout from "../../components/layouts/admin/AdminAuthLayout";
import sessionConfig from "../../config/session";
import serverApi from "../../lib/apiInstances/serverApi";
import { withSessionSsr } from "../../lib/withSession";
import { getFromLocalStorage } from "../../utils";

const ConfirmEmail: FunctionComponent<WithRouterProps> = ({ router }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isMismatched, setIsMisMatched] = useState(false);
  const [timer, setTimer] = useState<number>(50);
  const [code, setCode] = useState<string[]>(["", "", "", ""]);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const toast = useToast();
  const email = getFromLocalStorage(sessionConfig.tempEmail);

  const isDisabled = code.some((e) => e === "") || isLoading;

  const submit = useCallback(() => {
    if (isMismatched) {
      setIsMisMatched(false);
    }

    if (code.every((char) => char !== "")) {
      void (async () => {
        try {
          setIsLoading(true);
          const response = await serverApi.post("/auth/verify-code", {
            code: code.join(""),
            email,
          });
          localStorage.setItem(
            sessionConfig.user,
            JSON.stringify(response?.data?.user),
          );
          await router.replace("/admin/reset-password");
        } catch (err) {
          if (axios.isAxiosError(err)) {
            const msg: string = err?.response?.data?.message || err?.message;
            toast.error(msg);
            if ([401, 403].includes(Number(err.response?.status))) {
              setCode([...code].map(() => ""));
              inputs.current[0]?.focus();
              setIsMisMatched(true);
              return;
            }
          }

          Sentry.captureException(err);
        } finally {
          setIsLoading(false);
        }
      })();
    }
  }, [code]);

  const processInput = (e: ChangeEvent<HTMLInputElement>, slot: number) => {
    const num = e.target.value;
    const newCode = [...code];
    newCode[slot] = num;
    setCode(newCode);
    if (slot !== code.length - 1) {
      inputs.current[slot + 1]?.focus();
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>, slot: number) => {
    const copiedCode = e.clipboardData?.getData("Text");
    const newCode = [...code].map((char, i) => {
      if (i < slot) {
        return char;
      }

      return copiedCode?.charAt(i - slot) ?? "";
    });

    setCode(newCode);
  };

  const onKeyUp = (e: KeyboardEvent<HTMLInputElement>, slot: number) => {
    if (e.code === "Backspace" && !code[slot] && slot !== 0) {
      const newCode = [...code];
      newCode[slot - 1] = "";
      setCode(newCode);
      inputs.current[slot - 1]?.focus();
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
      const myinterval = setInterval(() => {
        setTimer((c) => c - 1);
      }, 1000);

      return () => {
        clearInterval(myinterval);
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

  return (
    <AdminAuthLayout>
      <div className="mt-24">
        <Link href="/admin/signin">
          <div className="mb-4 cursor-pointer px-0 sm:px-8">
            <MdKeyboardBackspace
              className="rounded-full border p-1"
              size={30}
            />
          </div>
        </Link>
        <h1 className="my-3 px-0 text-3xl font-semibold sm:px-8">
          Verification code
        </h1>
        <p className="mb-6 px-0 font-light sm:px-8">
          {`Please type the verification code sent to ${email as string}.`}
        </p>

        <div className="mb-8 flex items-center px-0 sm:px-8">
          {code.map((num, idx) => {
            return (
              <input
                className="mx-1 my-0 size-12 rounded border-none bg-pd-gray-200 text-center text-4xl md:mx-4 md:size-16"
                key={idx}
                type="text"
                inputMode="text"
                maxLength={1}
                value={num}
                readOnly={isLoading}
                onPaste={(e) => onPaste(e, idx)}
                onChange={(e) => processInput(e, idx)}
                onKeyUp={(e) => onKeyUp(e, idx)}
                ref={(ref) => {
                  if (ref) {
                    inputs.current.push(ref);
                  }
                }}
              />
            );
          })}
        </div>

        <div className="px-0 sm:px-8">
          <Button
            type="submit"
            className="mb-2 w-full"
            onClick={submit}
            isDisabled={isDisabled}
          >
            <Spinner loading={isLoading} />
            Continue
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
              Resend link
            </p>
          )}
        </div>

        {isMismatched ? (
          <p className="mb-8 border border-pd-danger-500 bg-pd-danger-100 p-4 text-center text-sm">
            That code wasn&apos;t valid. Give it another go!
          </p>
        ) : null}
      </div>
    </AdminAuthLayout>
  );
};

export default withRouter(ConfirmEmail);

export const getServerSideProps = withSessionSsr(() => ({
  props: {},
}));
