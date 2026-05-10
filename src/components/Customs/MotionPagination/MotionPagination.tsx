'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import "./MotionPagination.scss";
type Props = {
  children: React.ReactNode;
};

const animationPaths = [
  '/',
  '/profile',
  '/applications',
  '/license-regions',
//   '/settings',
  '/parsing-instances',
];

const MotionPagination: React.FC<Props> = ({ children }) => {
    const pathname = usePathname();

    const shouldAnimate = animationPaths.some((path) => pathname === path);

    if (!shouldAnimate) {
        return <>{children}</>;
    }

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{
                    duration: 0.7,
                    ease: [0.8, 0, 0.3, 1], // smoother than default
                }}
                className="route-transition"
                // style={{
                //     willChange: 'opacity, transform',
                // }}
            >
                {children}
            </motion.div>
        </AnimatePresence>
    );
};

export default MotionPagination;