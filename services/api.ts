/**
 * API Service Layer
 * Centralized API client for all backend communication
 */

import { ContentState, ApiResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://api.berilio.com';

interface ApiError {
  error: string;
  message: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  /**
   * Generic fetch wrapper with error handling
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const token = this.getAuthToken();

    const headers: HeadersInit = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      'X-Requested-With': 'XMLHttpRequest',
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorData: ApiError = await response.json().catch(() => ({
          error: 'Request failed',
          message: response.statusText,
        }));

        throw new Error(errorData.message || errorData.error || 'Request failed');
      }

      const data: ApiResponse<T> | T = await response.json();
      
      // Handle both wrapped and unwrapped responses
      if (data && typeof data === 'object' && 'data' in data) {
        return (data as ApiResponse<T>).data;
      }

      return data as T;
    } catch (error) {
      if (error instanceof Error) {
        const message = error.message || 'Network error occurred';
        if (message.toLowerCase().includes('failed to fetch') || message.toLowerCase().includes('load failed')) {
          throw new Error(`Network error. Check API URL (${this.baseUrl}) and CORS.`);
        }
        throw error;
      }
      throw new Error(`Network error. Check API URL (${this.baseUrl}) and CORS.`);
    }
  }

  /**
   * Get authentication token from storage
   */
  private getAuthToken(): string | null {
    return localStorage.getItem('admin_token');
  }

  /**
   * Set authentication token
   */
  setAuthToken(token: string): void {
    localStorage.setItem('admin_token', token);
  }

  /**
   * Clear authentication token
   */
  clearAuthToken(): void {
    localStorage.removeItem('admin_token');
  }

  // Content API Methods

  /**
   * Get all content aggregated
   */
  async getContent(): Promise<ContentState> {
    return this.request<ContentState>('/api/content');
  }

  /**
   * Get hero section
   */
  async getHero(): Promise<ContentState['hero']> {
    return this.request<ContentState['hero']>('/api/content/hero');
  }

  /**
   * Get services
   */
  async getServices(): Promise<ContentState['services']> {
    return this.request<ContentState['services']>('/api/content/services');
  }

  /**
   * Get work items
   */
  async getWork(): Promise<ContentState['work']> {
    return this.request<ContentState['work']>('/api/content/work');
  }

  /**
   * Get event categories
   */
  async getWorkCategories(): Promise<ContentState['eventCategories']> {
    return this.request<ContentState['eventCategories']>('/api/content/work/categories');
  }

  /**
   * Get events section
   */
  async getEvents(): Promise<ContentState['events']> {
    return this.request<ContentState['events']>('/api/content/events');
  }

  /**
   * Create work item (admin only)
   */
  async createWorkItem(data: {
    title: string;
    category: string;
    description?: string;
    image: string;
    order?: number;
  }): Promise<ContentState['work'][0]> {
    return this.request<ContentState['work'][0]>('/api/admin/work', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Update work item (admin only)
   */
  async updateWorkItem(
    id: string | number,
    data: {
      title?: string;
      category?: string;
      description?: string;
      image?: string;
      order?: number;
    }
  ): Promise<ContentState['work'][0]> {
    return this.request<ContentState['work'][0]>(`/api/admin/work/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Delete work item (admin only)
   */
  async deleteWorkItem(id: string | number): Promise<void> {
    return this.request<void>(`/api/admin/work/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Update work order (admin only)
   */
  async updateWorkOrder(order: Array<number>): Promise<void> {
    return this.request<void>('/api/admin/work/order', {
      method: 'PUT',
      body: JSON.stringify({ order }),
    });
  }

  /**
   * Update event categories (admin only)
   */
  async updateWorkCategories(categories: string[]): Promise<ContentState['eventCategories']> {
    return this.request<ContentState['eventCategories']>('/api/content/work/categories', {
      method: 'PUT',
      body: JSON.stringify({ categories }),
    });
  }

  /**
   * Get music items
   */
  async getMusic(): Promise<ContentState['music']> {
    return this.request<ContentState['music']>('/api/content/music');
  }

  /**
   * Create music item (admin only)
   */
  async createMusicItem(data: {
    title: string;
    artist: string;
    catalogNumber: string;
    format: string;
    type: 'release' | 'mix';
    image: string;
    provider: 'soundcloud' | 'bandcamp';
    embedUrl?: string;
    externalUrl: string;
    order?: number;
  }): Promise<ContentState['music'][0]> {
    return this.request<ContentState['music'][0]>('/api/admin/music', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Update music item (admin only)
   */
  async updateMusicItem(
    id: string | number,
    data: {
      title?: string;
      artist?: string;
      catalogNumber?: string;
      format?: string;
      type?: 'release' | 'mix';
      image?: string;
      provider?: 'soundcloud' | 'bandcamp';
      embedUrl?: string;
      externalUrl?: string;
      order?: number;
    }
  ): Promise<ContentState['music'][0]> {
    return this.request<ContentState['music'][0]>(`/api/admin/music/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Delete music item (admin only)
   */
  async deleteMusicItem(id: string | number): Promise<void> {
    return this.request<void>(`/api/admin/music/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Update music order (admin only)
   */
  async updateMusicOrder(order: Array<number>): Promise<void> {
    return this.request<void>('/api/admin/music/order', {
      method: 'PUT',
      body: JSON.stringify({ order }),
    });
  }

  /**
   * Get cultural section
   */
  async getCultural(): Promise<ContentState['cultural']> {
    return this.request<ContentState['cultural']>('/api/content/cultural');
  }

  /**
   * Get about section
   */
  async getAbout(): Promise<ContentState['about']> {
    return this.request<ContentState['about']>('/api/content/about');
  }

  /**
   * Get contact information
   */
  async getContact(): Promise<ContentState['contact']> {
    return this.request<ContentState['contact']>('/api/content/contact');
  }

  /**
   * Get spotlight selections
   */
  async getSpotlight(): Promise<ContentState['spotlight']> {
    return this.request<ContentState['spotlight']>('/api/content/spotlight');
  }

  /**
   * Update content (admin only)
   */
  async updateContent(content: ContentState): Promise<ContentState> {
    return this.request<ContentState>('/api/content', {
      method: 'PUT',
      body: JSON.stringify(content),
    });
  }

  /**
   * Update hero section (admin only)
   */
  async updateHero(data: Partial<ContentState['hero']>): Promise<ContentState['hero']> {
    return this.request<ContentState['hero']>('/api/content/hero', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Update services (admin only)
   */
  async updateServices(services: Array<ContentState['services'][0] & { order?: number }>): Promise<ContentState['services']> {
    return this.request<ContentState['services']>('/api/content/services', {
      method: 'PUT',
      body: JSON.stringify({ services }),
    });
  }

  /**
   * Create service (admin only)
   */
  async createService(
    service: Omit<ContentState['services'][0], 'id'> & { order?: number }
  ): Promise<ContentState['services'][0]> {
    return this.request<ContentState['services'][0]>('/api/content/services', {
      method: 'POST',
      body: JSON.stringify(service),
    });
  }

  /**
   * Delete service (admin only)
   */
  async deleteService(id: string | number): Promise<void> {
    return this.request<void>(`/api/content/services/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Update cultural section (admin only)
   */
  async updateCultural(data: Partial<ContentState['cultural']>): Promise<ContentState['cultural']> {
    return this.request<ContentState['cultural']>('/api/content/cultural', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Update events section (admin only)
   */
  async updateEvents(data: Partial<ContentState['events']>): Promise<ContentState['events']> {
    return this.request<ContentState['events']>('/api/content/events', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Update contact information (admin only)
   */
  async updateContact(data: Partial<ContentState['contact']>): Promise<ContentState['contact']> {
    return this.request<ContentState['contact']>('/api/content/contact', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Update about profile (admin only)
   */
  async updateAboutProfile(data: { headline?: string; subheading?: string; image?: string }): Promise<ContentState['about']['profile']> {
    return this.request<ContentState['about']['profile']>('/api/content/about/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Update about story (admin only)
   */
  async updateAboutStory(data: { title?: string; body?: string; imagePrimary?: string; imageSecondary?: string }): Promise<ContentState['about']['story']> {
    return this.request<ContentState['about']['story']>('/api/content/about/story', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Create about value (admin only)
   */
  async createAboutValue(data: { title: string; description: string; iconName: string; number: string; order?: number }): Promise<ContentState['about']['values'][0]> {
    return this.request<ContentState['about']['values'][0]>('/api/admin/about/values', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Update about value (admin only)
   */
  async updateAboutValue(id: string | number, data: { title?: string; description?: string; iconName?: string; number?: string; order?: number }): Promise<ContentState['about']['values'][0]> {
    return this.request<ContentState['about']['values'][0]>(`/api/admin/about/values/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Delete about value (admin only)
   */
  async deleteAboutValue(id: string | number): Promise<void> {
    return this.request<void>(`/api/admin/about/values/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Update about values order (admin only)
   */
  async updateAboutValuesOrder(order: Array<number>): Promise<void> {
    return this.request<void>('/api/admin/about/values/order', {
      method: 'PUT',
      body: JSON.stringify({ order }),
    });
  }

  /**
   * Create team member (admin only)
   */
  async createTeamMember(data: { name: string; role: string; background: string; bio: string; image: string; order?: number }): Promise<ContentState['about']['team'][0]> {
    return this.request<ContentState['about']['team'][0]>('/api/admin/about/team', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Update team member (admin only)
   */
  async updateTeamMember(id: string | number, data: { name?: string; role?: string; background?: string; bio?: string; image?: string; order?: number }): Promise<ContentState['about']['team'][0]> {
    return this.request<ContentState['about']['team'][0]>(`/api/admin/about/team/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Delete team member (admin only)
   */
  async deleteTeamMember(id: string | number): Promise<void> {
    return this.request<void>(`/api/admin/about/team/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Update team order (admin only)
   */
  async updateTeamOrder(order: Array<number>): Promise<void> {
    return this.request<void>('/api/admin/about/team/order', {
      method: 'PUT',
      body: JSON.stringify({ order }),
    });
  }

  /**
   * Create partner (admin only)
   */
  async createPartner(data: { name: string; order?: number }): Promise<ContentState['about']['partners'][0]> {
    return this.request<ContentState['about']['partners'][0]>('/api/admin/about/partners', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Update partner (admin only)
   */
  async updatePartner(id: string | number, data: { name?: string; order?: number }): Promise<ContentState['about']['partners'][0]> {
    return this.request<ContentState['about']['partners'][0]>(`/api/admin/about/partners/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Delete partner (admin only)
   */
  async deletePartner(id: string | number): Promise<void> {
    return this.request<void>(`/api/admin/about/partners/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Update partner order (admin only)
   */
  async updatePartnerOrder(order: Array<number>): Promise<void> {
    return this.request<void>('/api/admin/about/partners/order', {
      method: 'PUT',
      body: JSON.stringify({ order }),
    });
  }

  /**
   * Update spotlight selections (admin only)
   */
  async updateSpotlight(data: {
    events?: number[];
    recordings?: number[];
    sessions?: number[];
  }): Promise<ContentState['spotlight']> {
    return this.request<ContentState['spotlight']>('/api/content/spotlight', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Inquiry API Methods

  /**
   * Submit inquiry
   */
  async submitInquiry(data: {
    name: string;
    email: string;
    company?: string;
    phone?: string;
    interest: 'event' | 'music' | 'other';
    eventType?: string;
    date?: string;
    details?: string;
    message: string;
    budget?: string;
    source: 'express' | 'full_form';
  }): Promise<unknown> {
    return this.request<unknown>('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Auth API Methods

  /**
   * Login
   */
  async login(email: string, password: string) {
    const response = await this.request<{ token: string; user: { id: number; email: string } }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.token) {
      this.setAuthToken(response.token);
    }

    return response;
  }

  /**
   * Logout
   */
  async logout() {
    try {
      await this.request('/api/auth/logout', {
        method: 'POST',
      });
    } finally {
      this.clearAuthToken();
    }
  }

  /**
   * Get current user
   */
  async getCurrentUser() {
    return this.request('/api/auth/me');
  }

  // Admin Inquiry Methods

  /**
   * Get inquiries list (admin only)
   */
  async getInquiries(params?: {
    status?: string;
    from?: string;
    to?: string;
    per_page?: number;
  }) {
    const queryString = params
      ? '?' + new URLSearchParams(params as Record<string, string>).toString()
      : '';
    return this.request(`/api/admin/inquiries${queryString}`);
  }

  /**
   * Get inquiry by ID (admin only)
   */
  async getInquiry(id: number) {
    return this.request(`/api/admin/inquiries/${id}`);
  }

  /**
   * Update inquiry status (admin only)
   */
  async updateInquiryStatus(id: number, status: string) {
    return this.request(`/api/admin/inquiries/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }
}

// Export singleton instance
export const api = new ApiClient(API_BASE_URL);
