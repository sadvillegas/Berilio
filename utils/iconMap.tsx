import React from 'react';
import {
  Activity,
  Aperture,
  Box,
  Compass,
  Cpu,
  Disc,
  Headphones,
  Layers,
  Lightbulb,
  Mic2,
  Monitor,
  Music,
  Radio,
  Settings,
  Signal,
  SlidersHorizontal,
  Speaker,
  Sparkles,
  Star,
  Waves,
  Wrench,
  Zap,
  Circle
} from 'lucide-react';

const ICON_COMPONENTS: Record<string, React.ComponentType<{ className?: string }>> = {
  Settings,
  Layers,
  Box,
  Music,
  Mic2,
  Star,
  Zap,
  Activity,
  Speaker,
  Radio,
  Cpu,
  Disc,
  SlidersHorizontal,
  Monitor,
  Wrench,
  Sparkles,
  Aperture,
  Headphones,
  Compass,
  Lightbulb,
  Signal,
  Waves
};

export const ICON_OPTIONS = [
  { name: 'Settings', label: 'Settings' },
  { name: 'Layers', label: 'Layers' },
  { name: 'Box', label: 'Box' },
  { name: 'Cpu', label: 'CPU' },
  { name: 'Disc', label: 'Disc' },
  { name: 'SlidersHorizontal', label: 'Sliders' },
  { name: 'Monitor', label: 'Monitor' },
  { name: 'Wrench', label: 'Wrench' },
  { name: 'Sparkles', label: 'Sparkles' },
  { name: 'Aperture', label: 'Aperture' },
  { name: 'Headphones', label: 'Headphones' },
  { name: 'Mic2', label: 'Microphone' },
  { name: 'Music', label: 'Music' },
  { name: 'Speaker', label: 'Speaker' },
  { name: 'Radio', label: 'Radio' },
  { name: 'Signal', label: 'Signal' },
  { name: 'Waves', label: 'Waves' },
  { name: 'Activity', label: 'Activity' },
  { name: 'Star', label: 'Star' },
  { name: 'Zap', label: 'Zap' },
  { name: 'Compass', label: 'Compass' },
  { name: 'Lightbulb', label: 'Lightbulb' }
];

export const getIconByName = (name: string, className?: string) => {
  const Icon = ICON_COMPONENTS[name] || Circle;
  return <Icon className={className || "w-6 h-6"} />;
};
