import { createSlice } from '@reduxjs/toolkit';

const { reducer, actions } = createSlice({
    name: 'levels',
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

export { actions as levelsActions };
export { reducer as levelsReducer };