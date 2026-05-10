import React from "react";
import styles from "@/styles/auth.module.scss";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import icons from "@/constants/icons";
import Image from "next/image";

export const dynamic = "force-dynamic";          // ⬅️ enables dynamic rendering
export const revalidate = 0;                     // ⬅️ no ISR at all
export const fetchCache = "force-no-store";      // ⬅️ no fetch caching either
export const metadata = {
  title: "Auth | TrueParser",
  description: "Developed by Sreekanth & MMHK",
  icons: {
    icon: icons.fav_icon, // Path to your icon in /public
  },
};

const AuthLayout = async ({ children }: { children: React.ReactNode }) => {
  const cookieStore = cookies();
  const refreshToken = (await cookieStore).get("refreshToken")?.value;

  if (refreshToken) {
    redirect("/");
  }
  
  return (
    <React.Fragment>
      <main className={styles["auth-container"]}>
        <div className={styles["left-panel"]}>
          {/* <Image
            className={styles["bg-image"]}
            src="/auth-bg.png"
            alt="Background"
            fill
            priority
            quality={100}
            sizes="50vw"
          /> */}

          <div>
            <h2>
              Parsing Infrastructure for spatial, engineering and Enterprise data.
            </h2>
          </div>
        </div>

        <section className={styles["right-panel"]}>
          {children}
        </section>
      </main>
    </React.Fragment>
  )
};

export default AuthLayout;
