'use client'
import React, { useState } from 'react';
import Dropdown from '@/components/Customs/Dropdown/Dropdown';
// import icons from '@/constants/icons';
// import Image from 'next/image';
import "./Development.scss";
const Development: React.FC = () => {
    const [showDropdown, setShowDropdown] = useState(false);
    return (
        <Dropdown
            isOpen={showDropdown}
            onToggle={setShowDropdown}
            showArrow
            arrowIcon={null}
            maxHeight={200}   // 👈 enable scroll after 200px
            width={155}
            position="right-bottom"
            className='header-dropdown'
            triggerClassName="dropdown-child"
            overlay={
                <div>
                {[...Array(25)].map((_, i) => (
                    <div key={i} className="menu-item">
                    Item {i + 1}
                    </div>
                ))}
                </div>
            }
        >
            <span>Development</span>
        </Dropdown>
    )
}

export default Development
