export type ServiceCtaTarget =
  | 'none'
  | 'inquiry:general'
  | 'inquiry:event'
  | 'inquiry:music'
  | 'contact:general'
  | 'contact:event'
  | 'contact:music';

export const SERVICE_CTA_OPTIONS: Array<{ value: ServiceCtaTarget; label: string }> = [
  { value: 'none', label: 'No CTA' },
  { value: 'inquiry:general', label: 'Quick Contact — General' },
  { value: 'inquiry:event', label: 'Quick Contact — Event' },
  { value: 'inquiry:music', label: 'Quick Contact — Music' },
  { value: 'contact:general', label: 'Full Contact — General' },
  { value: 'contact:event', label: 'Full Contact — Event' },
  { value: 'contact:music', label: 'Full Contact — Music' }
];

export const normalizeServiceCtaTarget = (value?: string): ServiceCtaTarget => {
  if (!value) return 'contact:general';
  if (SERVICE_CTA_OPTIONS.some((option) => option.value === value)) {
    return value as ServiceCtaTarget;
  }
  return 'contact:general';
};

export type ServiceCtaAction =
  | { type: 'none' }
  | { type: 'inquiry'; interest: 'event' | 'music' | 'other' }
  | { type: 'contact'; mode: 'events' | 'music' | 'general' }
  | { type: 'external'; href: string };

export const resolveServiceCtaAction = (value?: string): ServiceCtaAction => {
  if (!value || value === 'none') {
    return { type: 'none' };
  }

  if (value.startsWith('inquiry:')) {
    const [, interest] = value.split(':');
    if (interest === 'event' || interest === 'music') {
      return { type: 'inquiry', interest };
    }
    return { type: 'inquiry', interest: 'other' };
  }

  if (value.startsWith('contact:')) {
    const [, mode] = value.split(':');
    if (mode === 'event') {
      return { type: 'contact', mode: 'events' };
    }
    if (mode === 'music') {
      return { type: 'contact', mode: 'music' };
    }
    return { type: 'contact', mode: 'general' };
  }

  return { type: 'external', href: value };
};
