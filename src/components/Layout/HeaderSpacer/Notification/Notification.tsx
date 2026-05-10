'use client';
import React, { useState } from 'react';
import './Notification.scss';
import Image from 'next/image';
import icons from '@/constants/icons';
import Dropdown from '@/components/Customs/Dropdown/Dropdown';

const Notification: React.FC = () => {
    const [showDropdown, setShowDropdown] = useState(false);
    return (
        <Dropdown
            isOpen={showDropdown}
            onToggle={(value: any) => setShowDropdown(false)}
            showArrow
            arrowIcon={null}
            maxHeight={400}   // enable scroll after 400px
            width={240}
            position="right-bottom"
            className=''
            triggerClassName=""
            overlay={
                <div style={{margin: 10}}>
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="menu-item">
                        Notification {i + 1}
                    </div>
                ))}
                </div>
            }
        >
            <div className='notification-container'>
                <Image
                    src={icons.notification}
                    alt='notification'
                    height={24}
                    width={20}
                />
            </div>
        </Dropdown>
    )
}

export default Notification;
