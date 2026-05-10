import icons from '@/constants/icons';
import Image from 'next/image';
import React from 'react';

const SystemStatus: React.FC<{}> = () => {
    return (
        <div className={"system-status-container"}>
            <h3 className="title">System Status</h3>

            <div className="status-frame">
                <iframe
                    src="https://status.trueparser.com/badge?theme=light"
                    width="250"
                    height="30"
                    title="System Status"
                    style={{
                        border: "none",        // replaces frameBorder="0"
                        overflow: "hidden",    // replaces scrolling="no"
                        colorScheme: "normal",
                    }}
                />
            </div>
        </div>
    )
}

export default SystemStatus;
