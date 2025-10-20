import React from 'react';

interface ProfileSectionProps {
  heading: string;
  children: React.ReactNode;
}

export const ProfileSection: React.FC<ProfileSectionProps> = ({ heading, children }) => (
  <section className="text-center">
    <h2 className="text-2xl font-bold mb-6">{heading}</h2>
    {children}
  </section>
);
