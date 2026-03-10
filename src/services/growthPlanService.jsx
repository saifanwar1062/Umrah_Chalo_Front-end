// growthPlanService.jsx
// Centralized API service for Growth Plan credit system features
import apiClient from './apiClient';

/**
 * Fetch the authenticated provider's credit wallet (balance + id)
 */
export const fetchCreditWallet = async () => {
    try {
        const res = await apiClient.get('subscriptions/wallets/my_wallet/');
        return { success: true, data: res.data };
    } catch (err) {
        // Fallback: list wallets and pick first
        try {
            const listRes = await apiClient.get('subscriptions/wallets/');
            const wallet = Array.isArray(listRes.data)
                ? listRes.data[0]
                : listRes.data?.results?.[0];
            return { success: true, data: wallet || null };
        } catch {
            return { success: false, data: null, error: err };
        }
    }
};

/**
 * Fetch credit transactions for a specific wallet
 * @param {number} walletId
 */
export const fetchCreditTransactions = async (walletId) => {
    try {
        const res = await apiClient.get(`subscriptions/wallets/${walletId}/transactions/`);
        return {
            success: true,
            data: Array.isArray(res.data) ? res.data : res.data?.results || []
        };
    } catch (err) {
        return { success: false, data: [], error: err };
    }
};

/**
 * Fetch Growth Plan geo-fencing pincode areas for current provider
 */
export const fetchGrowthAreas = async () => {
    try {
        const res = await apiClient.get('subscriptions/growth-areas/');
        return {
            success: true,
            data: Array.isArray(res.data) ? res.data : res.data?.results || []
        };
    } catch (err) {
        return { success: false, data: [], error: err };
    }
};

/**
 * Create a new Growth Plan pincode area
 * @param {{ pincode: string, city: string, state: string, radius_km?: number }} data
 */
export const createGrowthArea = async (data) => {
    try {
        const res = await apiClient.post('subscriptions/growth-areas/', data);
        return { success: true, data: res.data };
    } catch (err) {
        const msg = err.response?.data?.detail ||
            Object.values(err.response?.data || {})[0]?.[0] ||
            'Failed to create area';
        return { success: false, error: msg };
    }
};

/**
 * Delete a Growth Plan pincode area
 * @param {number} areaId
 */
export const deleteGrowthArea = async (areaId) => {
    try {
        await apiClient.delete(`subscriptions/growth-areas/${areaId}/`);
        return { success: true };
    } catch (err) {
        return { success: false, error: 'Failed to delete area' };
    }
};

/**
 * Reveal provider contact details (triggers async credit deduction on backend)
 * @param {number} providerId
 */
export const revealProviderContact = async (providerId) => {
    try {
        const res = await apiClient.get(`authenticate/providers/${providerId}/contact/`);
        return { success: true, data: res.data };
    } catch (err) {
        const msg = err.response?.data?.error ||
            err.response?.data?.detail ||
            'Unable to retrieve contact';
        return { success: false, error: msg };
    }
};

/**
 * Fetch localized pincode suggestions based on provider's location
 */
export const fetchPincodeSuggestions = async () => {
    try {
        const res = await apiClient.get('core/pincodes/suggestions/');
        return { success: true, data: res.data };
    } catch (err) {
        return { success: false, data: [], error: err };
    }
};

/**
 * Search master pincodes by code or area name
 * @param {string} query 
 */
export const searchMasterPincodes = async (query) => {
    try {
        const res = await apiClient.get(`core/pincodes/?search=${query}`);
        return {
            success: true,
            data: Array.isArray(res.data) ? res.data : res.data?.results || []
        };
    } catch (err) {
        return { success: false, data: [], error: err };
    }
};
