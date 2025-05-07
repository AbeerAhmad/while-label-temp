import React from "react";
import { AiFillInfoCircle, AiOutlineClose } from "react-icons/ai";
import { toast } from "sonner";

import { ToastHook } from "../../types";

const useToast = (): ToastHook => {
  const success = (message: string) => {
    return toast.custom((t) => {
      return (
        <div
          className={`relative max-w-fit rounded-lg p-4 shadow-sm`}
          style={{
            background: "black",
          }}
        >
          <h1
            data-cy="success_toast"
            className="max-w-fit text-center text-sm font-medium text-white"
          >
            {message}
          </h1>
          <button
            onClick={() => toast.dismiss(t)}
            className="absolute right-0 top-0 p-1"
          >
            <AiOutlineClose size={14} color={"#FFFFFF"} />
          </button>
        </div>
      );
    });
  };

  const error = (message: string) => {
    return toast.custom((t) => (
      <div
        className="relative flex max-w-fit gap-2 rounded-lg p-4 shadow-sm"
        style={{
          background: "#D82C0D",
        }}
      >
        <div className="size-5">
          {<AiFillInfoCircle size={18} color={"#FFFFFF"} />}
        </div>
        <h1
          data-cy="error_toast"
          className="max-w-fit text-center text-sm font-medium text-white"
        >
          {message}
        </h1>
        <button
          onClick={() => toast.dismiss(t)}
          className="absolute right-0 top-0 p-1"
        >
          <AiOutlineClose size={14} color={"#FFFFFF"} />
        </button>
      </div>
    ));
  };

  const info = (message: string) => {
    return toast.custom((t) => (
      <div
        className="relative max-w-fit rounded-lg p-4 shadow-sm"
        style={{
          background: "gray",
        }}
      >
        <h1
          data-cy="info_toast"
          className="max-w-fit text-center text-sm font-medium text-white"
        >
          {message}
        </h1>
        <button
          onClick={() => toast.dismiss(t)}
          className="absolute right-0 top-0 p-1"
        >
          <AiOutlineClose size={14} color={"#FFFFFF"} />
        </button>
      </div>
    ));
  };

  return { success, error, info };
};

export default useToast;
