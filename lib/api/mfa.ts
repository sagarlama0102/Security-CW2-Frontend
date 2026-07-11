import axios from "./axios";

const MFA_API = {
    SETUP: '/api/mfa/setup',
    VERIFY_ENABLE: '/api/mfa/verify-enable',
    DISABLE: '/api/mfa/disable',
    VERIFY_LOGIN: '/api/auth/verify-mfa-login',
};

// generate QR code and secret for MFA setup
export const setupMFA = async () => {
    try {
        const response = await axios.post(MFA_API.SETUP);
        return response.data;
    } catch (error: Error | any) {
        throw new Error(error.response?.data?.message || error.message || 'MFA setup failed');
    }
};

// verify the code and enable MFA
export const verifyAndEnableMFA = async (token: string) => {
    try {
        const response = await axios.post(MFA_API.VERIFY_ENABLE, { token });
        return response.data;
    } catch (error: Error | any) {
        throw new Error(error.response?.data?.message || error.message || 'MFA verification failed');
    }
};

// disable MFA (requires a valid code)
export const disableMFA = async (token: string) => {
    try {
        const response = await axios.post(MFA_API.DISABLE, { token });
        return response.data;
    } catch (error: Error | any) {
        throw new Error(error.response?.data?.message || error.message || 'MFA disable failed');
    }
};

// complete login by submitting the 6 digit code
export const verifyMFALogin = async (tempToken: string, mfaCode: string) => {
    try {
        const response = await axios.post(MFA_API.VERIFY_LOGIN, { tempToken, mfaCode });
        return response.data;
    } catch (error: Error | any) {
        throw new Error(error.response?.data?.message || error.message || 'MFA login failed');
    }
};