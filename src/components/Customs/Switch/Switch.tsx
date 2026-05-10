import React, { useEffect, useState } from "react";
import "./Switch.scss";
import Image from "next/image";
import icons from "@/constants/icons";

export interface SwitchProps {
    height?: number;
    width?: number;
    style?: React.CSSProperties;

    defaultValue?: any;
    value?: any;
    className?: any;
    onChange: (value: boolean) => void;
}

const Switch: React.FC<SwitchProps> = ({
    defaultValue,
    value,
    onChange,
    height = 14,
    width = 24,
    style,
    className,
}) => {
    const [internal, setInternal] = useState<any>(value !== undefined ? value : defaultValue !== undefined ? defaultValue : false);

    // Sync when external value changes
    useEffect(() => {
        // Prioritize 'value' prop over 'defaultValue'
        if (value !== undefined) {
            setInternal(value);
        } else if (defaultValue !== undefined) {
            setInternal(defaultValue);
        }
    }, [value, defaultValue]);

    const toggleSwitch = () => {
        const newValue = !internal;
        // setInternal(newValue);
        onChange(newValue);
    };

    return (
        <div
            className={`switch-container ${className}`}
            style={{ width, height, ...style }}
            onClick={(e: any) => {
                e.stopPropagation();
                toggleSwitch();
            }}
        >
            <Image
                src={internal ? icons.switch_on : icons.switch_off}
                alt="switch"
                width={width}
                height={height}
                className="switch-image"
            />
        </div>
    );
};

export default Switch;
