import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/chakra-petch/500.css";
import "@fontsource/chakra-petch/700.css";
import "@fontsource-variable/inter";
import "./globals.css";
export const metadata: Metadata = { title: "AREF MOMENI", description: "Contemporary clothing by AREF MOMENI." };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
