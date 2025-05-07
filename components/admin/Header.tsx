import Image from "next/image";
import { useRouter } from "next/router";
import React, { FC } from "react";
import { MdKeyboardBackspace } from "react-icons/md";

import { Store } from "../../types";
import PageHeader from "../PageHeader";

const AdminHeader: FC<{ store?: Store | null; title: string }> = ({
  store,
  title,
}) => {
  const router = useRouter();

  return (
    <div className="mb-6 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <MdKeyboardBackspace
          className="rounded-full border p-1 hover:cursor-pointer"
          size={30}
          onClick={() => router.push("/admin/stores")}
        />
        <PageHeader content={title} />
      </div>
      <div className="flex gap-2">
        <Image src={store?.logo_url || ""} width={38} height={38} alt="Logo" />
        <span className="text-[27px] font-bold">{store?.name}</span>
      </div>
    </div>
  );
};

export default AdminHeader;
