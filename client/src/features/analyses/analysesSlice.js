import { createSlice } from '@reduxjs/toolkit';

const analysesSlice = createSlice({
  name: 'analyses',
  initialState: {
    history: [],
    selectedAnalysis: null,
  },
  reducers: {
    setHistory(state, action) {
      state.history = action.payload;
    },
    setSelectedAnalysis(state, action) {
      state.selectedAnalysis = action.payload;
    },
    clearSelectedAnalysis(state) {
      state.selectedAnalysis = null;
    },
    clearAnalyses(state) {
      state.history = [];
      state.selectedAnalysis = null;
    },
  },
});

export const {
  setHistory,
  setSelectedAnalysis,
  clearSelectedAnalysis,
  clearAnalyses,
} = analysesSlice.actions;
export default analysesSlice.reducer;
