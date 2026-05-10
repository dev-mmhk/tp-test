"use client";
import React from "react";
import images from "@/constants/image";
import Image from "next/image";
import './ComingSoon.scss';

const ComingSoon: React.FC = () => {
    return (
        <React.Fragment>
            <div className="coming-soon-container">
                <Image
                    src={images.coming_soon}
                    height={331}
                    width={331}
                    alt='coming-soon'
                />
            </div>
        </React.Fragment>
    )
}

export default ComingSoon;
