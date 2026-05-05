"use client";

import dynamic from "next/dynamic";

const ClientAuthPage = dynamic(() => import("./_client"), { ssr: false });
export default ClientAuthPage;
