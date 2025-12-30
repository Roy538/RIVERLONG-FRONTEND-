import { createSlice } from '@reduxjs/toolkit';

const { reducer, actions } = createSlice({
  name: 'resellers',
  initialState: {
    items: {},
  },
  reducers: {
    refresh(state, action) {
      state.items = {};
      action.payload.forEach((item) => state.items[item.id] = item);
    },
  },
});

export { actions as resellersActions };
export { reducer as resellersReducer };