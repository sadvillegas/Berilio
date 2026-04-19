import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { InquiryModal } from '../../components/InquiryModal';
import { api } from '../../services/api';

// Mock the API service
vi.mock('../../services/api', () => ({
  api: {
    submitInquiry: vi.fn(),
  },
}));

describe('InquiryModal', () => {
  const mockOnClose = vi.fn();
  const renderModal = (isOpen = true) =>
    render(
      <MemoryRouter>
        <InquiryModal isOpen={isOpen} onClose={mockOnClose} />
      </MemoryRouter>
    );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should not render when isOpen is false', () => {
    renderModal(false);
    expect(screen.queryByText('Express Interest.')).not.toBeInTheDocument();
  });

  it('should render when isOpen is true', () => {
    renderModal(true);
    expect(screen.getByText('Express Interest.')).toBeInTheDocument();
  });

  it('should show validation errors for empty required fields', async () => {
    const user = userEvent.setup();
    renderModal(true);
    
    const submitButton = screen.getByText('Send Message');
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    });
  });

  it('should submit form with valid data', async () => {
    const user = userEvent.setup();
    vi.mocked(api.submitInquiry).mockResolvedValue({} as never);
    
    renderModal(true);
    
    await user.type(screen.getByPlaceholderText('Your Name'), 'John Doe');
    await user.type(screen.getByPlaceholderText('Email Address'), 'john@example.com');
    await user.type(screen.getByPlaceholderText('How can we help?'), 'I need help with an event');
    
    const submitButton = screen.getByText('Send Message');
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(api.submitInquiry).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'John Doe',
          email: 'john@example.com',
          message: 'I need help with an event',
          source: 'express',
        })
      );
    });
  });
});
