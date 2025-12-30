import { combineReducers, configureStore } from '@reduxjs/toolkit';

import { errorsReducer as errors } from './errors';
import { sessionReducer as session } from './session';
import { devicesReducer as devices } from './devices';
import { eventsReducer as events } from './events';
import { geofencesReducer as geofences } from './geofences';
import { groupsReducer as groups } from './groups';
import { driversReducer as drivers } from './drivers';
import { maintenancesReducer as maintenances } from './maintenances';
import { calendarsReducer as calendars } from './calendars';
import { resellersReducer as resellers } from './resellers';
import { subresellersReducer as subresellers } from './subresellers';
import { clientsReducer as clients } from './clients';
import { levelsReducer as levels } from './levels';
import { simcardsReducer as simcards } from './simcards';
import { assettypesReducer as assettypes}   from "./assettypes.js";
import { assetsReducer as assets} from "./assets.js";
import { devicetypesReducer as devicetypes} from "./devicetypes.js";
import throttleMiddleware from './throttleMiddleware';

const reducer = combineReducers({
  errors,
  session,
  devices,
  events,
  geofences,
  groups,
  drivers,
  maintenances,
  calendars,
  resellers,
  clients,
  subresellers,
  levels,
  simcards,
    assettypes,
    assets,
    devicetypes

});

export { errorsActions } from './errors';
export { sessionActions } from './session';
export { devicesActions } from './devices';
export { eventsActions } from './events';
export { geofencesActions } from './geofences';
export { groupsActions } from './groups';
export { driversActions } from './drivers';
export { maintenancesActions } from './maintenances';
export { calendarsActions } from './calendars';
export { resellersActions } from './resellers';
export { subresellersActions } from './subresellers';
export { clientsActions } from './clients';
export { levelsActions } from './levels';
export { simcardsActions } from './simcards';
export { assetsActions } from './assets';
export { assettypesActions } from './assettypes';
export { devicetypesActions } from './devicetypes';

export default configureStore({
  reducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(throttleMiddleware),
});
