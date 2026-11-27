import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice.js';
import analysesReducer from '../features/analyses/analysesSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    analyses: analysesReducer,
  },
});
