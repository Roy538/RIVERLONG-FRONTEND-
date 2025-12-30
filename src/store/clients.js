import { createSlice } from '@reduxjs/toolkit';

const { reducer, actions } = createSlice({
  name: 'clients',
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

export { actions as clientsActions };
export { reducer as clientsReducer };