"use client";

import React, { useEffect, useRef, useState } from "react";
import "./Carousel.scss";

interface CarouselProps {
    children: React.ReactNode;
    itemsToShow?: number;
    mobileItemsToShow?: number;
    itemGap?: number;
    position?: string;
    leftButton?: React.ReactNode;
    rightButton?: React.ReactNode;
}

const Carousel: React.FC<CarouselProps> = ({
    children,
    itemsToShow = 3,
    mobileItemsToShow = 1,
    itemGap = 16,
    position = "center",
    leftButton,
    rightButton,
}) => {
    const wrapperRef = useRef<HTMLDivElement>(null);

    const items = React.Children.toArray(children);
    const totalItems = items.length;

    const [currentIndex, setCurrentIndex] = useState(0);
    const [visibleItems, setVisibleItems] = useState(itemsToShow);
    const [containerWidth, setContainerWidth] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [dragOffset, setDragOffset] = useState(0);

    // Handle resize safely
    useEffect(() => {
        const updateLayout = () => {
        if (!wrapperRef.current) return;

        const width = wrapperRef.current.offsetWidth;
        setContainerWidth(width);

        if (window.innerWidth <= 768) {
            setVisibleItems(mobileItemsToShow);
        } else {
            setVisibleItems(itemsToShow);
        }
        };

        updateLayout();
        window.addEventListener("resize", updateLayout);
        return () => window.removeEventListener("resize", updateLayout);
    }, [itemsToShow, mobileItemsToShow]);

    const isActive = totalItems > visibleItems;
    const maxIndex = Math.max(totalItems - visibleItems, 0);

    const goNext = () =>
        setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));

    const goPrev = () =>
        setCurrentIndex((prev) => Math.max(prev - 1, 0));

    // Touch
    const handleTouchStart = (e: React.TouchEvent) => {
        if (!isActive) return;
        setIsDragging(true);
        setStartX(e.touches[0].clientX);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (!isDragging) return;
        setDragOffset(e.touches[0].clientX - startX);
    };

    const handleTouchEnd = () => {
        if (!isActive) return;

        if (dragOffset > 50) goPrev();
        if (dragOffset < -50) goNext();

        setIsDragging(false);
        setDragOffset(0);
    };

    // Safe calculation
    const itemWidth =
        (containerWidth - itemGap * (visibleItems - 1)) /
        visibleItems;

    const translateX =
        -(currentIndex * (itemWidth + itemGap)) +
        dragOffset;

    return (
        <div className="carousel-wrapper" ref={wrapperRef}>
            {isActive && (
                <>
                <div className="carousel-btn left" onClick={goPrev}>
                    {leftButton ?? <span>‹</span>}
                </div>
                <div className="carousel-btn right" onClick={goNext}>
                    {rightButton ?? <span>›</span>}
                </div>
                </>
            )}

            <div className="carousel">
                <div
                    className="carousel-track"
                    style={{
                        justifyContent: position === "left" ? "flex-start" : position === "right" ? "flex-end" : "center",
                        gap: `${itemGap}px`,
                        transform: `translateX(${translateX}px)`,
                        transition: isDragging ? "none" : "transform 0.35s ease",
                    }}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                >
                {items.map((child, index) => (
                    <div
                    key={index}
                    className="carousel-item"
                    style={{
                        width: `${itemWidth}px`,
                    }}
                    >
                    <div className="carousel-item-inner">
                        {child}
                    </div>
                    </div>
                ))}
                </div>
            </div>
        </div>
    );
};

export default Carousel;
