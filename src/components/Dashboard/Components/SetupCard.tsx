import { useRouter } from "next/navigation";
import React from "react";

interface SetupCardProps {
    card?: any;
}

const SetupCard: React.FC<SetupCardProps> = ({ card }: any) => {
    const router = useRouter();
    const handleRoute = (route: any) => {
        router.push(route || "/");
    }
    return (
        <React.Fragment>
            <div className='custom-card'>
                <div className='title-description'>
                    <h2 className='title'>{card?.title}</h2>
                    <div className='description'>
                        {card?.description}
                    </div>
                </div>
                <div className='button-container'>
                    <button onClick={() => handleRoute(card?.route)}>{card?.button_text}</button>
                </div>
            </div>
        </React.Fragment>
    );
};

export default SetupCard;