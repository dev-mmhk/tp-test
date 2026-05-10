import { Inter } from "next/font/google";
import "@/styles/globals.scss";
import ManualSuccess from "@/components/Customs/Notifications/Manual/ManualSuccess";
import AutomaticSuccess from "@/components/Customs/Notifications/Automatic/AutomaticSuccess";
import AutomaticError from "@/components/Customs/Notifications/Automatic/AutomaticError";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "TrueParser",
  description: "Developed by Sreekanth & MMHK",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ManualSuccess />
        <AutomaticSuccess />
        <AutomaticError />
        {children}
      </body>
    </html>
  );
}
