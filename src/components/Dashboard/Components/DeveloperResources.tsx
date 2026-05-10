import icons from '@/constants/icons';
import { decreaseTitleByLength } from '@/utils/services/commonServices';
import Image from 'next/image';
import React from 'react';

const DeveloperResources: React.FC<{}> = () => {
    const resources = [
        {
            title: "API and Product Documentation",
            link: "https://docs.trueparser.com",
        },
        {
            title: "Incidents and Status Page",
            link: "https://status.trueparser.com",
        },
    ];
    return (
        <div className={"developer-resources-container"}>
            <h3 className="title">Developer Resource</h3>

            <div className="resource-list">
                {resources?.map((item, index) => (
                    <div
                        key={index}
                        className="resource-item"
                    >
                        <p>{decreaseTitleByLength(item.title, 30)}</p>
                        <a href={item?.link} target="_blank" rel="noopener noreferrer">
                            <Image
                                className="copy"
                                // onClick={() => handleCopy(item?.code)}
                                src={icons.browser_icon}
                                width={18}
                                height={18}
                                alt="browser-icon"
                            />
                        </a>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default DeveloperResources;
