import { Suspense } from "react";
import ChatSideBar from "./_components/ChatSideBar";
import LayoutResponsive from "./_components/LayoutResponsive";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative">
      <Suspense
        fallback={
          <div className="px-[2svh] h-[90svh] flex items-center justify-center">
            <LoadingSpinner />
          </div>
        }
      >
        <ChatSideBar />
        <div className="flex">
          <LayoutResponsive>{children}</LayoutResponsive>
        </div>
      </Suspense>
    </div>
  );
}
