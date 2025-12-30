import {
    Divider, List, Accordion, AccordionSummary, AccordionDetails, Typography, Box
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SettingsIcon from '@mui/icons-material/Settings';
import CreateIcon from '@mui/icons-material/Create';
import NotificationsIcon from '@mui/icons-material/Notifications';
import FolderIcon from '@mui/icons-material/Folder';
import PersonIcon from '@mui/icons-material/Person';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import VerifiedIcon from '@mui/icons-material/Verified';
import StorageIcon from '@mui/icons-material/Storage';
import BuildIcon from '@mui/icons-material/Build';
import PeopleIcon from '@mui/icons-material/People';
import TodayIcon from '@mui/icons-material/Today';
import PublishIcon from '@mui/icons-material/Publish';
import SmartphoneIcon from '@mui/icons-material/Smartphone';
import HelpIcon from '@mui/icons-material/Help';
import PaymentIcon from '@mui/icons-material/Payment';
import CampaignIcon from '@mui/icons-material/Campaign';
import SignalCellularAltIcon from '@mui/icons-material/SignalCellularAlt';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useTranslation } from '../../common/components/LocalizationProvider';
import {
    useAdministrator, useManager, useRestriction,
} from '../../common/util/permissions';
import useFeatures from '../../common/util/useFeatures';
import MenuItem from '../../common/components/MenuItem';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import SimCardIcon from '@mui/icons-material/SimCard';
import DirectionsCarFilledIcon from '@mui/icons-material/DirectionsCarFilled';
import MergeTypeIcon from '@mui/icons-material/MergeType';
import PlaylistAddCheckCircleIcon from '@mui/icons-material/PlaylistAddCheckCircle';
import Inventory2Icon from '@mui/icons-material/Inventory2';

const SettingsMenu = () => {
    const t = useTranslation();
    const location = useLocation();

    const readonly = useRestriction('readonly');
    const admin = useAdministrator();
    const manager = useManager();
    const userId = useSelector((state) => state.session.user.id);
    const supportLink = useSelector((state) => state.session.server.attributes.support);
    const billingLink = useSelector((state) => state.session.user.attributes.billingLink);

    const features = useFeatures();

    return (
        <>
            <List>

                {/* Devices & Groups */}
                {!readonly && (
                    <>



                            {!features.disableGroups && (
                                <>
                                    <MenuItem
                                        title={t('settingsResellers')}
                                        link="/settings/resellers"
                                        icon={<AccountTreeOutlinedIcon />}
                                        selected={location.pathname.startsWith('/settings/reseller')}
                                    />
                                    <MenuItem
                                        title={t('settingsSubresellers')}
                                        link="/settings/subresellers"
                                        icon={<MonetizationOnIcon />}
                                        selected={location.pathname.startsWith('/settings/subreseller')}
                                    />
                                    <MenuItem
                                        title={t('settingsClients')}
                                        link="/settings/clients"
                                        icon={<VerifiedIcon />}
                                        selected={location.pathname.startsWith('/settings/client')}
                                    />
                                    {/*<MenuItem*/}
                                    {/*    title={t('deviceTitle')}*/}
                                    {/*    link="/settings/devices"*/}
                                    {/*    icon={<SmartphoneIcon />}*/}
                                    {/*    selected={location.pathname.startsWith('/settings/device')}*/}
                                    {/*/>*/}
                                    <MenuItem
                                        title={('Device Types')}
                                        link="/settings/trackertypes"
                                        icon={<PlaylistAddCheckCircleIcon />}
                                        selected={location.pathname.startsWith('/settings/trackertypes')}
                                    />
                                    <MenuItem
                                        title={('Network Providers')}
                                        link="/settings/networkproviders"
                                        icon={<SignalCellularAltIcon />}
                                        selected={location.pathname.startsWith('/settings/networkproviders')}
                                    />
                                    <MenuItem
                                        title={('Asset Types')}
                                        link="/settings/assettypes"
                                        icon={<MergeTypeIcon />}
                                        selected={location.pathname.startsWith('/settings/assettypes')}
                                    />
                                    {/*<MenuItem*/}
                                    {/*    title={('Stock')}*/}
                                    {/*    link="/settings/devices"*/}
                                    {/*    icon={<Inventory2Icon />}*/}
                                    {/*    selected={location.pathname.startsWith('/settings/devices')}*/}
                                    {/*/>*/}
                                    <MenuItem
                                        title={('Company Devices')}
                                        link="/settings/companydevices"
                                        icon={<Inventory2Icon />}
                                        selected={location.pathname.startsWith('/settings/companydevices')}
                                    />
                                    {/*<MenuItem*/}
                                    {/*    title={('Assets')}*/}
                                    {/*    link="/settings/assets"*/}
                                    {/*    icon={<DirectionsCarFilledIcon />}*/}
                                    {/*    selected={location.pathname.startsWith('/settings/assets')}*/}
                                    {/*/>*/}
                                    {/*<MenuItem*/}
                                    {/*    title={('Simcards')}*/}
                                    {/*    link="/settings/simcards"*/}
                                    {/*    icon={<SimCardIcon />}*/}
                                    {/*    selected={location.pathname.startsWith('/settings/simcards')}*/}
                                    {/*/>*/}
                                    {/*<MenuItem*/}
                                    {/*    title={('Access Levels')}*/}
                                    {/*    link="/settings/accesslevels"*/}
                                    {/*    icon={<AdminPanelSettingsIcon />}*/}
                                    {/*    selected={location.pathname.startsWith('/settings/accesslevels')}*/}
                                    {/*/>*/}

                                    {manager && (
                                        <MenuItem
                                            title={t('settingsUsers')}
                                            link="/settings/users"
                                            icon={<PeopleIcon />}
                                            selected={
                                                location.pathname.startsWith('/settings/user') &&
                                                location.pathname !== `/settings/user/${userId}`
                                            }
                                        />
                                    )}
                                    {/*<MenuItem*/}
                                    {/*    title={t('settingsGroups')}*/}
                                    {/*    link="/settings/groups"*/}
                                    {/*    icon={<FolderIcon />}*/}
                                    {/*    selected={location.pathname.startsWith('/settings/group')}*/}
                                    {/*/>*/}


                                </>
                            )}
                            {/*{!features.disableDrivers && (*/}
                            {/*    <MenuItem*/}
                            {/*        title={t('sharedDrivers')}*/}
                            {/*        link="/settings/drivers"*/}
                            {/*        icon={<PersonIcon />}*/}
                            {/*        selected={location.pathname.startsWith('/settings/driver')}*/}
                            {/*    />*/}
                            {/*)}*/}

                    </>
                )}

                {/* Notifications & Rules */}
                {!readonly && (
                    <>

                            <MenuItem
                                title={t('sharedNotifications')}
                                link="/settings/notifications"
                                icon={<NotificationsIcon />}
                                selected={location.pathname.startsWith('/settings/notification')}
                            />
                            <MenuItem
                                title={t('sharedGeofences')}
                                link="/geofences"
                                icon={<CreateIcon />}
                                selected={location.pathname.startsWith('/settings/geofence')}
                            />
                            {!features.disableCalendars && (
                                <MenuItem
                                    title={t('sharedCalendars')}
                                    link="/settings/calendars"
                                    icon={<TodayIcon />}
                                    selected={location.pathname.startsWith('/settings/calendar')}
                                />
                            )}
                            {!features.disableComputedAttributes && (
                                <MenuItem
                                    title={t('sharedComputedAttributes')}
                                    link="/settings/attributes"
                                    icon={<StorageIcon />}
                                    selected={location.pathname.startsWith('/settings/attribute')}
                                />
                            )}
                            {!features.disableMaintenance && (
                                <MenuItem
                                    title={t('sharedMaintenance')}
                                    link="/settings/maintenances"
                                    icon={<BuildIcon />}
                                    selected={location.pathname.startsWith('/settings/maintenance')}
                                />
                            )}
                            {!features.disableSavedCommands && (
                                <MenuItem
                                    title={t('sharedSavedCommands')}
                                    link="/settings/commands"
                                    icon={<PublishIcon />}
                                    selected={location.pathname.startsWith('/settings/command')}
                                />
                            )}
                    </>

                )}

                {/* Billing & Support */}
                {(billingLink || supportLink) && (
                    <>

                            {billingLink && (
                                <MenuItem
                                    title={t('userBilling')}
                                    link={billingLink}
                                    icon={<PaymentIcon />}
                                />
                            )}
                            {supportLink && (
                                <MenuItem
                                    title={t('settingsSupport')}
                                    link={supportLink}
                                    icon={<HelpIcon />}
                                />
                            )}

                    </>
                )}
                <MenuItem
                    title={t('sharedPreferences')}
                    link="/settings/preferences"
                    icon={<SettingsIcon />}
                    selected={location.pathname === '/settings/preferences'}
                />
            </List>

            {/* Manager/Admin Section */}
            {manager && (
                <List>
                    <>

                            <MenuItem
                                title={t('serverAnnouncement')}
                                link="/settings/announcement"
                                icon={<CampaignIcon />}
                                selected={location.pathname === '/settings/announcement'}
                            />
                            {admin && (
                                <MenuItem
                                    title={t('settingsServer')}
                                    link="/settings/server"
                                    icon={<StorageIcon />}
                                    selected={location.pathname === '/settings/server'}
                                />
                            )}
                            <MenuItem
                                title={t('settingsUser')}
                                link={`/settings/user/${userId}`}
                                icon={<PersonIcon />}
                                selected={location.pathname === `/settings/user/${userId}`}
                            />
                          

                    </>
                </List>
            )}
        </>
    );
};

export default SettingsMenu;
