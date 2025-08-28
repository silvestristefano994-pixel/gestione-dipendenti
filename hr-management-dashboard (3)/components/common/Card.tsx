import React from 'react';

const Card: React.FC<{ children: React.ReactNode; className?: string, onClick?: () => void }> = ({ children, className, onClick }) => (
    <div onClick={onClick} className={`bg-white rounded-xl shadow-md p-4 sm:p-6 ${className}`}>{children}</div>
);

export default Card;
