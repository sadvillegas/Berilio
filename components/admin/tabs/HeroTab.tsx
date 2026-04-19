import React from 'react';
import { ContentState } from '../../../types';
import { Input, SectionHeader, TextArea } from '../AdminPanelFields';

interface HeroTabProps {
  hero: ContentState['hero'];
  onFieldChange: (field: keyof ContentState['hero'], value: string) => void;
}

export const HeroTab: React.FC<HeroTabProps> = ({ hero, onFieldChange }) => (
  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <SectionHeader title="Hero Section" subtitle="Landing Page Content" />
    <Input
      label="Headline"
      value={hero.headline}
      onChange={(value: string) => onFieldChange('headline', value)}
    />
    <TextArea
      label="Subheading"
      value={hero.subheading}
      onChange={(value: string) => onFieldChange('subheading', value)}
    />
    <div className="grid grid-cols-2 gap-4">
      <Input
        label="Primary CTA"
        value={hero.primaryCta}
        onChange={(value: string) => onFieldChange('primaryCta', value)}
      />
      <Input
        label="Secondary CTA"
        value={hero.secondaryCta}
        onChange={(value: string) => onFieldChange('secondaryCta', value)}
      />
    </div>
  </div>
);
