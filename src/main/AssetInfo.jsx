import { useState, useCallback, useEffect } from 'react';
import {
    Paper,
    Typography, Divider,
    useTheme, useMediaQuery, Box, IconButton
} from '@mui/material';
import Button from '@mui/material/Button';
import { makeStyles } from 'tss-react/mui';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from '../common/components/LocalizationProvider.jsx';
import DeviceList from './DeviceList';
import SideMenu from '../common/components/SideMenu';
import StatusCard from '../common/components/StatusCard';
import MainToolbar from './MainToolbar';
import { devicesActions } from '../store';
import usePersistedState from '../common/util/usePersistedState';
import useFilter from './useFilter';
import { useAttributePreference, usePreference } from '../common/util/preferences';
import {
    formatAlarm,
    formatAltitude,
    formatBoolean,
    formatCoordinate,
    formatCourse,
    formatDistance,
    formatNumber,
    formatNumericHours,
    formatPercentage,
    formatSpeed,
    formatTime,
    formatTemperature,
    formatVoltage,
    formatVolume,
    formatConsumption,
} from '../common/util/formatter';
import { speedToKnots } from '../common/util/converter.js';
import AddressValue from '../common/components/AddressValue.jsx';
import {useNavigate} from "react-router-dom";
import Tooltip from '@mui/material/Tooltip';

const useStyles = makeStyles()((theme) => ({
    root: {
        height: '100%',
        display: 'flex',
        flexDirection: 'row',
    },
    mainContent: {
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'row',
        transition: theme.transitions.create('margin', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
        }),
    },
    sidebar: {
        width: theme.dimensions.drawerWidthDesktop,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: theme.palette.background.paper,
        zIndex: 4,
        margin: 10,
        borderRadius: theme.dimensions.borderRadius,
    },
    header: {
        pointerEvents: 'auto',
        zIndex: 6,
    },
    middle: {
        flex: 1,
        overflow: 'hidden',
        position: 'relative',
    },
    contentList: {
        pointerEvents: 'auto',
        height: '100%',
        overflowY: 'auto',
    },
    assetContainer: {
        flex: 1,
        padding: theme.spacing(2),
        overflow: 'auto',
    },
    assetHeader: {
        marginBottom: theme.spacing(2),
    },
    sectionHeader: {
        marginTop: theme.spacing(3),
        marginBottom: theme.spacing(2),
        fontWeight: 600,
    },
    infoGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: theme.spacing(2),
        marginTop: theme.spacing(2),
    },
    infoCard: {
        padding: theme.spacing(2),
        backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
        borderRadius: theme.shape.borderRadius,
        border: `1px solid ${theme.palette.divider}`,
        transition: 'all 0.2s ease',
        '&:hover': {
            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
            transform: 'translateY(-2px)',
            boxShadow: theme.shadows[2],
        },
    },
    infoLabel: {
        fontSize: '0.75rem',
        fontWeight: 500,
        color: theme.palette.text.secondary,
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        marginBottom: theme.spacing(0.5),
    },
    infoValue: {
        fontSize: '0.95rem',
        fontWeight: 500,
        color: theme.palette.text.primary,
        wordBreak: 'break-word',
    },
}));


const PositionValue = ({ position, property, attribute }) => {
    const t = useTranslation();

    const key = property || attribute;
    const value = property ? position[property] : position.attributes?.[attribute];

    const distanceUnit = useAttributePreference('distanceUnit');
    const altitudeUnit = useAttributePreference('altitudeUnit');
    const speedUnit = useAttributePreference('speedUnit');
    const volumeUnit = useAttributePreference('volumeUnit');
    const coordinateFormat = usePreference('coordinateFormat');

    const formatValue = () => {
        switch (key) {
            case 'fixTime':
            case 'deviceTime':
            case 'serverTime':
                return formatTime(value, 'seconds');
            case 'latitude':
                return formatCoordinate('latitude', value, coordinateFormat);
            case 'longitude':
                return formatCoordinate('longitude', value, coordinateFormat);
            case 'speed':
                return value != null ? formatSpeed(value, speedUnit, t) : '—';
            case 'course':
                return formatCourse(value);
            case 'altitude':
                return formatAltitude(value, altitudeUnit, t);
            case 'power':
                return value != null ? formatVoltage(value, t) : '—';
            case 'battery':
                return value != null ? formatVoltage(value, t) : '—';
            case 'batteryLevel':
                return value != null ? formatPercentage(value) : '—';
            case 'volume':
                return value != null ? formatVolume(value, volumeUnit, t) : '—';
            case 'fuelConsumption':
                return value != null ? formatConsumption(value, t) : '—';
            case 'coolantTemp':
                return value != null ? formatTemperature(value) : '—';
            case 'alarm':
                return formatAlarm(value, t);
            case 'odometer':
            case 'serviceOdometer':
            case 'tripOdometer':
            case 'obdOdometer':
            case 'distance':
            case 'totalDistance':
                return value != null ? formatDistance(value, distanceUnit, t) : '—';
            case 'hours':
                return value != null ? formatNumericHours(value, t) : '—';
            default:
                if (typeof value === 'number') {
                    return formatNumber(value);
                }
                if (typeof value === 'boolean') {
                    return formatBoolean(value, t);
                }
                return value || '—';
        }
    };

    if (key === 'address' && position.latitude && position.longitude) {
        return <AddressValue latitude={position.latitude} longitude={position.longitude} originalAddress={value} />;
    }

    if (value === undefined || value === null) {
        return '—';
    }

    return formatValue();
};

const AssetInfo = () => {
    const { classes } = useStyles();
    const dispatch = useDispatch();
    const theme = useTheme();
    const { t } = useTranslation();

    const desktop = useMediaQuery(theme.breakpoints.up('md'));
    const mapOnSelect = useAttributePreference('mapOnSelect', true);

    const selectedDeviceId = useSelector((state) => state.devices.selectedId);
    const devicesById = useSelector((state) => state.devices.items);
    const positions = useSelector((state) => state.session.positions);

    const selectedDevice = selectedDeviceId ? devicesById[selectedDeviceId] : null;
    const selectedPosition = selectedDeviceId ? positions[selectedDeviceId] : null;

    const [filteredPositions, setFilteredPositions] = useState([]);
    const [filteredDevices, setFilteredDevices] = useState([]);
    const [keyword, setKeyword] = useState('');
    const [filter, setFilter] = usePersistedState('filter', {
        statuses: [],
        groups: [],
    });
    const [filterSort, setFilterSort] = usePersistedState('filterSort', '');
    const [filterMap, setFilterMap] = usePersistedState('filterMap', false);
    const [devicesOpen, setDevicesOpen] = useState(desktop);
    const [sideMenuCollapsed, setSideMenuCollapsed] = useState(false);
    const navigate = useNavigate();

    const [simInfo, setSimInfo] = useState(null);
    const [assetInfo, setAssetInfo] = useState(null);
    const [deviceTypeInfo, setDeviceTypeInfo] = useState(null);




    useEffect(() => {
        if (!desktop && mapOnSelect && selectedDeviceId) {
            setDevicesOpen(false);
        }
    }, [desktop, mapOnSelect, selectedDeviceId]);

    useFilter(keyword, filter, filterSort, filterMap, positions, setFilteredDevices, setFilteredPositions);

    // Helper to render position values using PositionValue component
    const renderPositionValue = (property, attribute = null) => {
        if (!selectedPosition) return '—';
        return <PositionValue position={selectedPosition} property={property} attribute={attribute} />;
    };

    // Helper for device attributes (simple values)
    const renderDeviceValue = (property) => {
        const value = selectedDevice?.[property];
        return value || '—';
    };

    // Helper to render info card
    const InfoCard = ({ label, children }) => (
        <Box className={classes.infoCard}>
            <Typography className={classes.infoLabel}>{label}</Typography>
            <Typography className={classes.infoValue}>{children}</Typography>
        </Box>
    );
    useEffect(() => {
        if (!selectedDeviceId) return;

        fetch(`/api/simcards/query?deviceid=${selectedDeviceId}`)
            .then(res => res.json())
            .then(data => setSimInfo(data?.[0] || null))
            .catch(err => console.error(err));
    }, [selectedDeviceId]);

    useEffect(() => {
        if (!selectedDeviceId) return;

        fetch(`/api/assets/query?deviceId=${selectedDeviceId}`)
            .then(res => res.json())
            .then(data => setAssetInfo(data?.[0] || null))
            .catch(err => console.error(err));
    }, [selectedDeviceId]);

    useEffect(() => {
        if (!selectedDeviceId || !selectedDevice) return;

        const typeId = selectedDevice.devicetypeid;
        if (!typeId) return;

        fetch(`/api/devicetypes/${typeId}`)
            .then(res => res.json())
            .then(data => setDeviceTypeInfo(data || null))
            .catch(err => console.error(err));
    }, [selectedDeviceId, selectedDevice]);



    return (
        <div className={classes.root}>
            <SideMenu onCollapseChange={setSideMenuCollapsed} />

            <div className={classes.mainContent}>
                <div className={classes.sidebar}>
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
                        <Paper
                            square
                            className={classes.contentList}
                            style={devicesOpen ? {} : { visibility: 'hidden' }}
                        >
                            <DeviceList devices={filteredDevices} />
                        </Paper>
                    </div>
                </div>

                <div className={classes.assetContainer}>
                    <Paper elevation={6} style={{ padding: theme.spacing(2) }}>
                        {selectedDevice ? (
                            <>
                                <Typography variant="h6" className={classes.assetHeader}>
                                    {assetInfo ? assetInfo.name  : '—'}
                                </Typography>

                                <StatusCard device={selectedDevice} position={selectedPosition} />

                                <Divider style={{ margin: '1rem 0' }} />

                                {/* Device Basic Info */}
                                <Typography variant="subtitle1" className={classes.sectionHeader}>
                                    Device Information
                                </Typography>
                                <div className={classes.infoGrid}>
                                    <InfoCard label="Assigned Asset">{assetInfo ? assetInfo.name  : '—'}</InfoCard>
                                    <InfoCard label="Unique ID">{renderDeviceValue('uniqueId')}</InfoCard>
                                    <InfoCard label="Assigned Simcard">{simInfo ? simInfo.phonenumber  : '—'}</InfoCard>
                                    <InfoCard label="Device Model">
                                        {deviceTypeInfo
                                            ? `${deviceTypeInfo.manufacturer} ${deviceTypeInfo.model}`
                                            : '—'}
                                    </InfoCard>
                                    {/*<InfoCard label="Category">{renderDeviceValue('category')}</InfoCard>*/}




                                </div>


                            </>
                        ) : (
                            <Typography variant="body1" color="textSecondary" align="center" style={{ marginTop: '2rem' }}>
                                Select a device on the device list to view its details.
                            </Typography>
                        )}
                    </Paper>
                    <Paper elevation={6} style={{ padding: theme.spacing(2),marginTop: '1rem' }}>
                        {/* Position Details Section */}
                        {selectedPosition ? (
                            <>
                                <Typography variant="subtitle1" className={classes.sectionHeader}>
                                    Latest Telemetry
                                </Typography>
                                <Button variant="outlined" color="primary" onClick={() => navigate('/')}>
                                    <Tooltip title={('View on Map')}>

                                            View On Map

                                    </Tooltip>
                                </Button>


                                <div className={classes.infoGrid}>
                                    <InfoCard label="Latitude, Longitude">
                                        {renderPositionValue('latitude')}, {renderPositionValue('longitude')}
                                    </InfoCard>
                                    <InfoCard label="Address">{renderPositionValue('address')}</InfoCard>
                                    <InfoCard label="Altitude">{renderPositionValue('altitude')}</InfoCard>
                                    <InfoCard label="Speed">{renderPositionValue('speed')}</InfoCard>
                                    <InfoCard label="Ignition">{renderPositionValue(null, 'ignition')}</InfoCard>
                                    <InfoCard label="Direction">{renderPositionValue('course')}</InfoCard>
                                    {/*<InfoCard label="Fix Time">{renderPositionValue('fixTime')}</InfoCard>*/}
                                    <InfoCard label="Device Time">{renderPositionValue('deviceTime')}</InfoCard>
                                    <InfoCard label="Server Time">{renderPositionValue('serverTime')}</InfoCard>

                                    <InfoCard label="Satellites">{renderPositionValue(null, 'sat')}</InfoCard>
                                    <InfoCard label="Battery">{renderPositionValue(null, 'batteryLevel')}</InfoCard>
                                </div>
                            </>
                        ) : (
                            <Box>
                                <Typography variant="subtitle1" className={classes.sectionHeader}>
                                    Latest Telemetry
                                </Typography>
                                <Typography variant="body2" color="textSecondary" className={classes.sectionHeader}>
                                    No data available for this device.
                                </Typography>
                            </Box>
                        )}
                    </Paper>
                </div>
            </div>
        </div>
    );
};

export default AssetInfo;