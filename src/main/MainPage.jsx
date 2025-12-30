import {
    useState, useCallback, useEffect,
} from 'react';
import { Paper, IconButton, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useDispatch, useSelector } from 'react-redux';
import DeviceList from './DeviceList';
import BottomMenu from '../common/components/BottomMenu';
import SideMenu from '../common/components/SideMenu';
import StatusCard from '../common/components/StatusCard';
import { devicesActions } from '../store';
import usePersistedState from '../common/util/usePersistedState';
import EventsDrawer from './EventsDrawer';
import useFilter from './useFilter';
import MainToolbar from './MainToolbar';
import MainMap from './MainMap';
import { useAttributePreference } from '../common/util/preferences';

const useStyles = makeStyles()((theme) => ({
    root: {
        height: '100%',
        display: 'flex',
        flexDirection: 'row',
    },
    mainContent: {
        flexGrow: 1,
        marginLeft: 0, // will be overridden by dynamic calc
        transition: theme.transitions.create('margin', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
        }),
    },
    mainSidebar: {
        position: 'fixed',
        top: 0,
        height: '100%',
        width: theme.dimensions.drawerWidthDesktop,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 4,
        transition: theme.transitions.create('left', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
        }),
    },
    header: {
        pointerEvents: 'auto',
        zIndex: 6,
    },
    middle: {
        flex: 1,
        display: 'grid',
    },
    contentMap: {
        pointerEvents: 'auto',
        gridArea: '1 / 1',
    },
    contentList: {
        pointerEvents: 'auto',
        gridArea: '1 / 1',
        zIndex: 4,
        overflowY: 'auto',
    },
    footer: {
        pointerEvents: 'auto',
        zIndex: 5,
    },
    mapArea: {
        flex: 1,
        height: '100%',
        position: 'relative',
    },
}));

const MainPage = () => {
    const { classes } = useStyles();
    const dispatch = useDispatch();
    const theme = useTheme();

    const desktop = useMediaQuery(theme.breakpoints.up('md'));
    const mapOnSelect = useAttributePreference('mapOnSelect', true);

    const selectedDeviceId = useSelector((state) => state.devices.selectedId);
    const positions = useSelector((state) => state.session.positions);
    const [filteredPositions, setFilteredPositions] = useState([]);
    const selectedPosition = filteredPositions.find(
        (position) => selectedDeviceId && position.deviceId === selectedDeviceId,
    );

    const [filteredDevices, setFilteredDevices] = useState([]);

    const [keyword, setKeyword] = useState('');
    const [filter, setFilter] = usePersistedState('filter', {
        statuses: [],
        groups: [],
    });
    const [filterSort, setFilterSort] = usePersistedState('filterSort', '');
    const [filterMap, setFilterMap] = usePersistedState('filterMap', false);

    const [devicesOpen, setDevicesOpen] = useState(desktop);
    const [eventsOpen, setEventsOpen] = useState(false);

    // Add state to track SideMenu collapsed state
    const [sideMenuCollapsed, setSideMenuCollapsed] = useState(true);
    const sideMenuWidth = sideMenuCollapsed ? 100 : 240; // Match SideMenu values

    const onEventsClick = useCallback(() => setEventsOpen(true), [setEventsOpen]);

    useEffect(() => {
        if (!desktop && mapOnSelect && selectedDeviceId) {
            setDevicesOpen(false);
        }
    }, [desktop, mapOnSelect, selectedDeviceId]);

    useFilter(keyword, filter, filterSort, filterMap, positions, setFilteredDevices, setFilteredPositions);

    return (
        <div className={classes.root}>
            {/* SideMenu with collapse handler */}
            <SideMenu onCollapseChange={setSideMenuCollapsed} />

            {/* Main content with dynamic margin */}
            <div
                className={classes.mainContent}

            >
                {/* Main Sidebar (white) - positioned relative to SideMenu */}
                <div
                    className={classes.mainSidebar}
                    style={{
                        left: `${sideMenuWidth}px`,
                        margin : '10px',

                    }}
                >
                    <Paper square elevation={3} className={classes.header}>
                        <MainToolbar
                            filteredDevices={filteredDevices}
                            devicesOpen={devicesOpen}
                            setDevicesOpen={setDevicesOpen}
                            keyword={keyword}
                            setKeyword={setKeyword}
                            filter={filter}
                            setFilter={setFilter}
                            filterSort={filterSort}
                            setFilterSort={setFilterSort}
                            filterMap={filterMap}
                            setFilterMap={setFilterMap}
                        />
                    </Paper>

                    <div className={classes.middle}>
                        <Paper square className={classes.contentList} style={devicesOpen ? {} : { visibility: 'hidden' }}>
                            <DeviceList devices={filteredDevices} />
                        </Paper>
                    </div>

                    {/*{desktop && (*/}
                    {/*    <div className={classes.footer}>*/}
                    {/*        <BottomMenu />*/}
                    {/*    </div>*/}
                    {/*)}*/}
                </div>

                {/* Map Area */}
                <div className={classes.mapArea}>
                    <MainMap
                        filteredPositions={filteredPositions}
                        selectedPosition={selectedPosition}
                        onEventsClick={onEventsClick}
                    />
                </div>

                {/* Events Drawer */}
                <EventsDrawer open={eventsOpen} onClose={() => setEventsOpen(false)} />

                {/* Status Card */}
                {selectedDeviceId && (
                    <StatusCard
                        deviceId={selectedDeviceId}
                        position={selectedPosition}
                        onClose={() => dispatch(devicesActions.selectId(null))}
                        desktopPadding={theme.dimensions.drawerWidthDesktop + sideMenuWidth} // account for both sidebars
                    />
                )}
            </div>
        </div>
    );
};

export default MainPage;