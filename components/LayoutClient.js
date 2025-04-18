"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Crisp } from "crisp-sdk-web";
import { SessionProvider } from "next-auth/react";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "react-hot-toast";
import { Tooltip } from "react-tooltip";
import config from "@/config";

// Crisp customer chat support component
const CrispChat = () => {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (config?.crisp?.id) {
      Crisp.configure(config.crisp.id);
      if (
        config.crisp.onlyShowOnRoutes &&
        !config.crisp.onlyShowOnRoutes.includes(pathname)
      ) {
        Crisp.chat.hide();
        Crisp.chat.onChatClosed(() => {
          Crisp.chat.hide();
        });
      }
    }
  }, [pathname]);

  useEffect(() => {
    if (status === "authenticated" && session?.user && config?.crisp?.id) {
      Crisp.session.setData({ userId: session.user.id });
    }
  }, [status, session]);

  return null;
};

// ClientLayout component
const ClientLayout = ({ children }) => {
  return (
    <SessionProvider>
      {/* Show a progress bar at the top when navigating between pages */}
      <NextTopLoader color={config.colors.main} showSpinner={false} />

      {/* Content inside app/page.js files */}
      {children}

      {/* Show Success/Error messages anywhere from the app with toast() */}
      <Toaster toastOptions={{ duration: 3000 }} />

      {/* Show tooltips */}
      <Tooltip id="tooltip" className="z-[60] !opacity-100 max-w-sm shadow-lg" />

      {/* Set Crisp customer chat support */}
      <CrispChat />
    </SessionProvider>
  );
};

export default ClientLayout;
