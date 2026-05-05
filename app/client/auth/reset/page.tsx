"use client";

import dynamic from "next/dynamic";

const ResetPasswordPage = dynamic(() => import("./_client"), { ssr: false });
export default ResetPasswordPage;
