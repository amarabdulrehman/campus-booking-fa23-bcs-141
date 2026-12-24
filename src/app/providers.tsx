"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import { useState } from "react";
import { RequestError } from "@/lib/request";

export function Providers({ children }: { children: React.ReactNode }) {
  // Created in state, so each visitor gets their own cache during server rendering.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            // Retrying helps with a flaky network, not with "you are not signed in".
            retry: (failures, error) => failures < 1 && !(error instanceof RequestError && error.status < 500),
          },
        },
      }),
  );
  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </SessionProvider>
  );
}
