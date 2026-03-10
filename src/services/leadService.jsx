// services/leadService.js
import apiClient from './apiClient';

const leadService = {
  // Create a new lead
  async createLead(leadData) {
    try {
      const response = await apiClient.post('leads/leads/', leadData);
      return response.data;
    } catch (error) {
      console.error('Error creating lead:', error);
      throw error;
    }
  },

  // Get user's leads
  async getUserLeads(params = {}) {
    try {
      const response = await apiClient.get('leads/leads/', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching user leads:', error);
      throw error;
    }
  },

  // Get current user's leads (Pilgrim specific)
  async getMyLeads(params = {}) {
    try {
      const response = await apiClient.get('leads/leads/my_leads/', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching my leads:', error);
      throw error;
    }
  },

  // Get lead by ID
  async getLeadById(leadId) {
    try {
      const response = await apiClient.get(`leads/leads/${leadId}/`);
      return response.data;
    } catch (error) {
      console.error('Error fetching lead:', error);
      throw error;
    }
  },

  // Update lead status
  async updateLeadStatus(leadId, status) {
    try {
      const response = await apiClient.patch(`leads/leads/${leadId}/`, { status });
      return response.data;
    } catch (error) {
      console.error('Error updating lead status:', error);
      throw error;
    }
  }
};

export default leadService;