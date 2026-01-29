import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a unique App Insurance ID
 * Format: CLAIM-XXXXXX (6 alphanumeric characters)
 */
export const generateInsuranceId = () => {
    const uuid = uuidv4().replace(/-/g, '').toUpperCase();
    const shortId = uuid.substring(0, 6);
    return `CLAIM-${shortId}`;
};

/**
 * Generate a unique claim number
 * Format: CLM-XXXXXXXXX-XXXX
 */
export const generateClaimNumber = async (claimCount) => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const sequence = (claimCount + 1).toString().padStart(4, '0');
    return `CLM-${timestamp}-${sequence}`;
};

/**
 * Generate a unique session ID for chat
 */
export const generateSessionId = () => {
    return `SESS-${Date.now().toString(36)}-${uuidv4().substring(0, 8)}`;
};

export default { generateInsuranceId, generateClaimNumber, generateSessionId };
