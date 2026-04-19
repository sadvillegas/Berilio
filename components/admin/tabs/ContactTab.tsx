import React, { useEffect, useState } from 'react';
import { ContactContent } from '../../../types';
import { Input, SectionHeader, TextArea } from '../AdminPanelFields';
import { api } from '../../../services/api';

type InquiryItem = {
  id: number;
  name: string;
  email: string;
  company?: string | null;
  phone?: string | null;
  interest_type?: string | null;
  project_type?: string | null;
  event_date?: string | null;
  budget?: string | null;
  message?: string | null;
  source?: string | null;
  status?: 'new' | 'contacted' | 'qualified' | 'closed' | null;
  created_at?: string | null;
};

interface ContactTabProps {
  contact: ContactContent;
  onFieldChange: (field: keyof ContactContent, value: string) => void;
}

const formatDate = (value?: string | null) => {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString();
};

const INQUIRY_STATUS_OPTIONS: Array<InquiryItem['status']> = [
  'new',
  'contacted',
  'qualified',
  'closed'
];

export const ContactTab: React.FC<ContactTabProps> = ({ contact, onFieldChange }) => {
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [inquiriesError, setInquiriesError] = useState<string | null>(null);
  const [isLoadingInquiries, setIsLoadingInquiries] = useState(false);
  const [updatingInquiryId, setUpdatingInquiryId] = useState<number | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);

  const loadInquiries = async () => {
    setIsLoadingInquiries(true);
    setInquiriesError(null);
    try {
      const data = await api.getInquiries({ per_page: 50 });
      setInquiries(Array.isArray(data) ? data : []);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load inquiries.';
      setInquiriesError(message);
    } finally {
      setIsLoadingInquiries(false);
    }
  };

  const handleStatusChange = async (id: number, status: InquiryItem['status']) => {
    if (!status) return;
    setUpdatingInquiryId(id);
    setUpdateError(null);
    try {
      await api.updateInquiryStatus(id, status);
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update status.';
      setUpdateError(message);
    } finally {
      setUpdatingInquiryId(null);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <SectionHeader title="Contact Details" subtitle="Global Communications" />

      <Input
        label="General Email"
        value={contact.email}
        onChange={(value: string) => onFieldChange('email', value)}
      />

      <Input
        label="Phone Number"
        value={contact.phone}
        onChange={(value: string) => onFieldChange('phone', value)}
      />

      <TextArea
        label="Physical Address"
        value={contact.address}
        onChange={(value: string) => onFieldChange('address', value)}
      />

      <div>
        <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">Status</label>
        <select
          value={contact.status}
          onChange={(e) => onFieldChange('status', e.target.value)}
          className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all appearance-none"
        >
          <option value="OPEN">OPEN</option>
          <option value="CLOSED">CLOSED</option>
          <option value="LIMITED">LIMITED</option>
          <option value="WAITLIST">WAITLIST</option>
        </select>
      </div>

      <div className="pt-4 border-t border-brand-gunmetal/60">
        <div className="flex items-center justify-between">
          <SectionHeader title="Inquiries" subtitle="Inbound Requests" />
          <button
            type="button"
            onClick={loadInquiries}
            className="border border-brand-gunmetal text-brand-silver text-[10px] font-mono uppercase tracking-widest px-3 py-2 hover:border-brand-teal hover:text-brand-teal transition-colors"
          >
            {isLoadingInquiries ? 'Loading' : 'Refresh'}
          </button>
        </div>

        {updateError && (
          <p className="text-brand-rust text-xs font-mono mb-4">{updateError}</p>
        )}

        {inquiriesError && (
          <p className="text-brand-rust text-xs font-mono mb-4">{inquiriesError}</p>
        )}

        {!inquiriesError && !inquiries.length && !isLoadingInquiries && (
          <p className="text-brand-gunmetal text-xs font-mono">No inquiries yet.</p>
        )}

        <div className="space-y-3">
          {inquiries.map((inquiry) => (
            <div key={inquiry.id} className="border border-brand-gunmetal/70 bg-brand-black/40 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-white text-sm font-medium">{inquiry.name || 'Unnamed'}</p>
                  <p className="text-brand-silver text-xs">{inquiry.email || '—'}</p>
                </div>
                <div className="text-right">
                  <select
                    value={inquiry.status || 'new'}
                    onChange={(event) => handleStatusChange(inquiry.id, event.target.value as InquiryItem['status'])}
                    disabled={updatingInquiryId === inquiry.id}
                    className="bg-brand-black border border-brand-gunmetal text-brand-teal text-[10px] font-mono uppercase tracking-widest px-2 py-1 focus:border-brand-teal focus:outline-none"
                  >
                    {INQUIRY_STATUS_OPTIONS.map((option) => (
                      <option key={option ?? 'new'} value={option ?? 'new'}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <p className="text-brand-gunmetal text-[10px] font-mono">
                    {formatDate(inquiry.created_at)}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-mono text-brand-gunmetal uppercase">
                <span>{inquiry.interest_type || 'general'}</span>
                {inquiry.project_type && <span>{inquiry.project_type}</span>}
                {inquiry.event_date && <span>{inquiry.event_date}</span>}
                {inquiry.budget && <span>{inquiry.budget}</span>}
              </div>
              {inquiry.message && (
                <p className="mt-3 text-brand-silver text-xs leading-relaxed">{inquiry.message}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
