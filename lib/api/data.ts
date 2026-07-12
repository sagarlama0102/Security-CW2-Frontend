import axios from "./axios";

const DATA_API = {
    EXPORT: '/api/auth/export-data',
    IMPORT: '/api/auth/import-data',
};

// download all user data as JSON (GDPR right to data portability)
export const exportUserData = async () => {
    try {
        const response = await axios.get(DATA_API.EXPORT);
        return response.data;
    } catch (error: Error | any) {
        throw new Error(error.response?.data?.message || error.message || 'Data export failed');
    }
};

// import previously exported profile data
export const importUserData = async (data: any) => {
    try {
        const response = await axios.post(DATA_API.IMPORT, data);
        return response.data;
    } catch (error: Error | any) {
        throw new Error(error.response?.data?.message || error.message || 'Data import failed');
    }
};