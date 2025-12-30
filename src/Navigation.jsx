import { useState } from 'react';
import {
  Route, Routes, useLocation, useNavigate,
} from 'react-router-dom';
import { useDispatch } from 'react-redux';
import MainPage from './main/MainPage';
import CombinedReportPage from './reports/CombinedReportPage';
import PositionsReportPage from './reports/PositionsReportPage';
import ServerPage from './settings/ServerPage';
import UsersPage from './settings/UsersPage';
import DevicePage from './settings/DevicePage';
import UserPage from './settings/UserPage';
import NotificationsPage from './settings/NotificationsPage';
import NotificationPage from './settings/NotificationPage';
import GroupsPage from './settings/GroupsPage';
import GroupPage from './settings/GroupPage';
import PositionPage from './other/PositionPage';
import NetworkPage from './other/NetworkPage';
import EventReportPage from './reports/EventReportPage';
import ReplayPage from './other/ReplayPage';
import TripReportPage from './reports/TripReportPage';
import StopReportPage from './reports/StopReportPage';
import SummaryReportPage from './reports/SummaryReportPage';
import ChartReportPage from './reports/ChartReportPage';
import DriversPage from './settings/DriversPage';
import DriverPage from './settings/DriverPage';
import CalendarsPage from './settings/CalendarsPage';
import CalendarPage from './settings/CalendarPage';
import ComputedAttributesPage from './settings/ComputedAttributesPage';
import ComputedAttributePage from './settings/ComputedAttributePage';
import MaintenancesPage from './settings/MaintenancesPage';
import MaintenancePage from './settings/MaintenancePage';
import CommandsPage from './settings/CommandsPage';
import CommandPage from './settings/CommandPage';
import StatisticsPage from './reports/StatisticsPage';
import LoginPage from './login/LoginPage';
import RegisterPage from './login/RegisterPage';
import ResetPasswordPage from './login/ResetPasswordPage';
import GeofencesPage from './other/GeofencesPage';
import GeofencePage from './settings/GeofencePage';
import useQuery from './common/util/useQuery';
import { useEffectAsync } from './reactHelper';
import { devicesActions } from './store';
import EventPage from './other/EventPage';
import PreferencesPage from './settings/PreferencesPage';
import AccumulatorsPage from './settings/AccumulatorsPage';
import CommandDevicePage from './settings/CommandDevicePage';
import CommandGroupPage from './settings/CommandGroupPage';
import App from './App';
import ChangeServerPage from './login/ChangeServerPage';
import DevicesPage from './settings/DevicesPage';
import ScheduledPage from './reports/ScheduledPage';
import DeviceConnectionsPage from './settings/DeviceConnectionsPage';
import GroupConnectionsPage from './settings/GroupConnectionsPage';
import UserConnectionsPage from './settings/UserConnectionsPage';
import LogsPage from './reports/LogsPage';
import SharePage from './settings/SharePage';
import AnnouncementPage from './settings/AnnouncementPage';
import EmulatorPage from './other/EmulatorPage';
import Loader from './common/components/Loader';
import { generateLoginToken } from './common/components/NativeInterface';
import { useLocalization } from './common/components/LocalizationProvider';
import fetchOrThrow from './common/util/fetchOrThrow';
import AuditPage from './reports/AuditPage';

// Updates - Martin
import ResellersPage from './settings/ResellersPage';
import ResellerPage from './settings/ResellerPage';
import SubresellerPage from './settings/SubresellerPage';
import SubresellersPage from './settings/SubresellersPage';
import ClientPage from './settings/ClientPage';
import ClientsPage from './settings/ClientsPage';
import ResellerConnectionsPage from "./settings/ResellerConnectionsPage.jsx";
import ResellerDetailsPage from "./settings/ResellerDetailsPage.jsx";
import ClientConnectionsPage from "./settings/ClientConnectionsPage.jsx";
import ClientDetailsPage from "./settings/ClientDetailsPage.jsx";
import SubresellerConnectionsPage from "./settings/SubresellerConnectionsPage.jsx";
import SubresellerDetailsPage from "./settings/SubresellerDetailsPage.jsx";
import AssetInfo from './main/AssetInfo.jsx';
import AccessLevels from './settings/AccessLevels.jsx'
import AccessLevel from './settings/AccessLevel.jsx';
import NetworkProvider from "./settings/NetworkProvider.jsx";
import NetworkProviders from "./settings/NetworkProviders.jsx";
import NetworkProviderDetails  from "./settings/NetworkProviderDetails.jsx";
import AccessLevelDetails from './settings/AccessLevelDetails.jsx';
import GroupDetailsPage from "./settings/GroupDetailsPage.jsx";
import Simcards from "./settings/Simcards.jsx";
import Simcard from './settings/Simcard.jsx';
import SimcardDetails from './settings/SimcardDetails.jsx';
import AssetTypes from './settings/AssetTypes.jsx'
import AssetType from './settings/AssetType.jsx'
import AssetTypeDetails from './settings/AssetTypeDetails.jsx'
import Assets from './settings/Assets.jsx'
import Asset from './settings/Asset.jsx'
import AssetDetails from './settings/AssetDetails.jsx'
import DeviceDetailsPage from './settings/DeviceDetailsPage.jsx'
import DeviceTypes from "./settings/DeviceTypes.jsx";
import DeviceType from './settings/DeviceType.jsx'
import DeviceTypeDetails from './settings/DeviceTypeDetails.jsx'
import CompanyDevices from './settings/CompanyDevices.jsx'



const Navigation = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { setLocalLanguage } = useLocalization();

  const [redirectsHandled, setRedirectsHandled] = useState(false);

  const { pathname } = useLocation();
  const query = useQuery();

  useEffectAsync(async () => {
    if (query.get('locale')) {
      setLocalLanguage(query.get('locale'));
    }
    if (query.get('token')) {
      const token = query.get('token');
      await fetch(`/api/session?token=${encodeURIComponent(token)}`);
      navigate(pathname, { replace: true });
    } else if (pathname == '/' && query.get('deviceId')) {
      const deviceId = query.get('deviceId');
      const response = await fetchOrThrow(`/api/devices?uniqueId=${deviceId}`);
      const items = await response.json();
      if (items.length > 0) {
        dispatch(devicesActions.selectId(items[0].id));
      }
      navigate('/', { replace: true });
    } else if (query.get('eventId')) {
      const eventId = parseInt(query.get('eventId'), 10);
      navigate(`/event/${eventId}`, { replace: true });
    } else if (query.get('openid')) {
      if (query.get('openid') === 'success') {
        generateLoginToken();
      }
      navigate('/', { replace: true });
    } else {
      setRedirectsHandled(true);
    }
  }, [query]);

  if (!redirectsHandled) {
    return (<Loader />);
  }
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/change-server" element={<ChangeServerPage />} />
      <Route path="/" element={<App />}>
        <Route index element={<MainPage />} />
        <Route path="assetinfo" element={<AssetInfo />} />

        <Route path="position/:id" element={<PositionPage />} />
        <Route path="network/:positionId" element={<NetworkPage />} />
        <Route path="event/:id" element={<EventPage />} />
        <Route path="replay" element={<ReplayPage />} />
        <Route path="geofences" element={<GeofencesPage />} />
        <Route path="emulator" element={<EmulatorPage />} />

        <Route path="settings">
          <Route path="accumulators/:deviceId" element={<AccumulatorsPage />} />
          <Route path="announcement" element={<AnnouncementPage />} />
          <Route path="calendars" element={<CalendarsPage />} />
          <Route path="calendar/:id" element={<CalendarPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="commands" element={<CommandsPage />} />
          <Route path="command/:id" element={<CommandPage />} />
          <Route path="command" element={<CommandPage />} />
          <Route path="attributes" element={<ComputedAttributesPage />} />
          <Route path="attribute/:id" element={<ComputedAttributePage />} />
          <Route path="attribute" element={<ComputedAttributePage />} />
          <Route path="devices" element={<DevicesPage />} />
          <Route path="device/:id/connections" element={<DeviceConnectionsPage />} />
          <Route path="device/:id/command" element={<CommandDevicePage />} />
          <Route path="device/:id/share" element={<SharePage />} />
          <Route path="device/:id" element={<DevicePage />} />
          <Route path="device" element={<DevicePage />} />
          <Route path="drivers" element={<DriversPage />} />
          <Route path="driver/:id" element={<DriverPage />} />
          <Route path="driver" element={<DriverPage />} />
          <Route path="geofence/:id" element={<GeofencePage />} />
          <Route path="geofence" element={<GeofencePage />} />
          <Route path="groups" element={<GroupsPage />} />
          <Route path="group/:id/connections" element={<GroupConnectionsPage />} />
          <Route path="group/:id/command" element={<CommandGroupPage />} />
          <Route path="group/:id" element={<GroupPage />} />
          <Route path="group" element={<GroupPage />} />
          <Route path="maintenances" element={<MaintenancesPage />} />
          <Route path="maintenance/:id" element={<MaintenancePage />} />
          <Route path="maintenance" element={<MaintenancePage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="notification/:id" element={<NotificationPage />} />
          <Route path="notification" element={<NotificationPage />} />
          <Route path="preferences" element={<PreferencesPage />} />
          <Route path="server" element={<ServerPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="user/:id/connections" element={<UserConnectionsPage />} />
          <Route path="user/:id" element={<UserPage />} />
          <Route path="user" element={<UserPage />} />

          /* Updates - Author - Martin */
          <Route path="resellers" element={<ResellersPage />} />
          <Route path="reseller/:id" element={<ResellerPage />} />
          <Route path="reseller/details/:id" element={<ResellerDetailsPage />} />
          <Route path="reseller" element={<ResellerPage />} />
          <Route path="reseller/:id/connections" element={<ResellerConnectionsPage />} />

          <Route path="subresellers" element={<SubresellersPage />} />
          <Route path="subreseller/:id" element={<SubresellerPage />} />
          <Route path="subreseller/details/:id" element={<SubresellerDetailsPage />} />
          <Route path="subreseller" element={<SubresellerPage />} />
          <Route path="subreseller/:id/connections" element={<SubresellerConnectionsPage />} />

          <Route path="clients" element={<ClientsPage />} />
          <Route path="client/:id" element={<ClientPage />} />
          <Route path="client/details/:id" element={<ClientDetailsPage />} />
          <Route path="client" element={<ClientPage />} />
          <Route path="client/:id/connections" element={<ClientConnectionsPage />} />

          <Route path="accesslevels" element={<AccessLevels />} />
          <Route path="accesslevel/:id" element={<AccessLevel />} />
          <Route path="accesslevel/details/:id" element={<AccessLevelDetails />} />
          <Route path="accesslevel" element={<AccessLevel />} />

          <Route path="networkproviders" element={<NetworkProviders />} />
          <Route path="networkprovider/:id" element={<NetworkProvider />} />
          <Route path="networkprovider/details/:id" element={<NetworkProviderDetails />} />
          <Route path="networkprovider" element={<NetworkProvider />} />

          <Route path="simcards" element={<Simcards />} />
          <Route path="simcard/:id" element={<Simcard />} />
          <Route path="simcard/details/:id" element={<SimcardDetails />} />
          <Route path="simcard" element={<Simcard />} />

            <Route path="assettypes" element={<AssetTypes />} />
            <Route path="assettype/:id" element={<AssetType />} />
            <Route path="assettype/details/:id" element={<AssetTypeDetails />} />
            <Route path="assettype" element={<AssetType />} />

            <Route path="assets" element={<Assets />} />
            <Route path="asset/:id" element={<Asset />} />
            <Route path="asset/details/:id" element={<AssetDetails />} />
            <Route path="asset" element={<Asset />} />

            <Route path="device/details/:id" element={<DeviceDetailsPage />} />

            <Route path="trackertypes" element={<DeviceTypes />} />
            <Route path="devicetype/:id" element={<DeviceType />} />
            <Route path="devicetype/details/:id" element={<DeviceTypeDetails />} />
            <Route path="devicetype" element={<DeviceType />} />

            <Route path="companydevices" element ={<CompanyDevices/>}/>





          <Route path="group/details/:id" element={<GroupDetailsPage />} />

        </Route>

        <Route path="reports">
          <Route path="combined" element={<CombinedReportPage />} />
          <Route path="chart" element={<ChartReportPage />} />
          <Route path="events" element={<EventReportPage />} />
          <Route path="route" element={<PositionsReportPage />} />
          <Route path="stops" element={<StopReportPage />} />
          <Route path="summary" element={<SummaryReportPage />} />
          <Route path="trips" element={<TripReportPage />} />
          <Route path="scheduled" element={<ScheduledPage />} />
          <Route path="statistics" element={<StatisticsPage />} />
          <Route path="audit" element={<AuditPage />} />
          <Route path="logs" element={<LogsPage />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default Navigation;
