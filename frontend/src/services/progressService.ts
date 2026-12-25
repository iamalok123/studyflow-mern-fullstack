import axiosInstance from '../utils/axiosInstance';
import { API_PATHS } from '../utils/apiPaths';

const getDashboardData = async () => {
  try {
    const response = await axiosInstance.get(API_PATHS.PROGRESS.GET_DASHBOARD);
    return response.data;
  } catch (error: any) {
    throw error.response?.data || { message: 'Failed to fetch dashboard data' };
  }
};

const logFocusSession = async (durationMinutes: number) => {
  try {
    const response = await axiosInstance.post(API_PATHS.PROGRESS.LOG_SESSION, { durationMinutes });
    return response.data;
  } catch (error: any) {
    throw error.response?.data || { message: 'Failed to save focus session' };
  }
};

const progressService = {
  getDashboardData,
  logFocusSession,
};

export default progressService;
