import { createSlice } from '@reduxjs/toolkit';

const { reducer, actions } = createSlice({
    name: 'devicetypes',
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

export { actions as devicetypesActions };
export { reducer as devicetypesReducer };