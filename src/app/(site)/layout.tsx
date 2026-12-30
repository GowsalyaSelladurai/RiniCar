import React, { Suspense } from "react";
import { CustomerNavbar } from "@portals/public/layouts/CustomerNavbar";
import { CustomerFooter } from "@portals/public/layouts/CustomerFooter";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Suspense
        fallback={
          <div className="h-[102px] sm:h-[110px] w-full bg-white border-b border-[#DCE3EA]" />
        }
      >
        <CustomerNavbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <CustomerFooter />
    </div>
  );
}
