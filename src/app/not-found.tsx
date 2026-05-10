import React from "react";
import styles from "@/styles/404.module.scss";
import Link from "next/link";
import icons from "@/constants/icons";

export const dynamic = 'force-dynamic'; // ✅ disables ISR and caching
export const metadata = {
  title: "TrueParser | Not Found | 404", // ✅ This sets the tab title
  icons: {
    icon: icons.fav_icon, // ✅ Path to your icon in /public
  },
};


const Main: React.FC = async ({ }: any) => {

    return (
        <main className={styles["not-found-container"]}>
            <div className={styles["top-navbar"]}></div>
            <div className={styles["details"]}>
                <h1>404</h1>
                <p>Oops page not found</p>
                <p>
                    It seems the page you are looking for doesn’t exist or has been moved permanently.
                    Don’t worry, click below to go back to homepage.
                </p>
                <Link href="/">
                    <button suppressHydrationWarning className={styles["back-home-btn"]}>Back to Homepage</button>
                </Link>
            </div>
        </main>
    );
}

export default Main;
