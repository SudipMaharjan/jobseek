import React from 'react';

interface ProfileItemProps {
  title: string;
  subtitle: string;
}

export const ProfileItem: React.FC<ProfileItemProps> = ({ title, subtitle }) => (
  <div className="profile-item mb-4">
    <h3 className="font-semibold text-lg">{title}</h3>
    <p className="text-gray-600">{subtitle}</p>
  </div>
);
