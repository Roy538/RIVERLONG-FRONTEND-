import { useDispatch, useSelector } from 'react-redux';
import { makeStyles } from 'tss-react/mui';
import {
    Avatar, ListItemAvatar, ListItemButton, Typography, Box, Tooltip
} from '@mui/material';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useEffect, useState } from 'react';
import { devicesActions } from '../store';
import { useAttributePreference } from '../common/util/preferences';
import { mapIconKey, mapIcons } from '../map/core/preloadImages';
import { useAdministrator } from '../common/util/permissions';
import AddressValue from '../common/components/AddressValue.jsx';
import EngineIcon from '../resources/images/data/engine.svg?react';

dayjs.extend(relativeTime);

const useStyles = makeStyles()((theme) => ({
    icon: {
        width: '20px',
        height: '20px',
        // filter: 'brightness(0) invert(1)',
        // color: theme.palette.text.primary,
    },

    ignitionOn: { color: '#1b7f1b', fontWeight: 400 },
    ignitionOff: { color: '#cd2323', fontWeight: 400 },

    offlineText: { color: '#cd2323', fontWeight: 400 },
    selected: { backgroundColor: theme.palette.action.selected },

    // Vehicle status rings
    ringMoving: {
        border: '5px solid #1b7f1b'
    },
    ringIdling: {
        border: '5px solid #e69100'
    },
    ringParked: {
        border: '5px solid #6c757d'
    }
}));

const DeviceRow = ({ data, index, style }) => {
    const { classes } = useStyles();
    const dispatch = useDispatch();

    const admin = useAdministrator();
    const selectedDeviceId = useSelector((state) => state.devices.selectedId);

    const item = data[index];
    const position = useSelector((state) => state.session.positions[item.id]);

    const devicePrimary = useAttributePreference('devicePrimary', 'name');

    const hasIgnition = position?.attributes?.hasOwnProperty('ignition');
    const ignitionOn = hasIgnition && position.attributes.ignition;


    // Check if device reports its own speed in attributes
    const hasDeviceSpeed = position?.attributes?.hasOwnProperty('speed');
    const deviceSpeedKmh = hasDeviceSpeed ? Number(position.attributes.speed) : null;

    // Fallback: Traccar-calculated speed (in knots) → convert to km/h
    const calculatedSpeedKmh = position?.speed ? position.speed * 1.852 : 0;

    // Final speed to display
    const displaySpeed = deviceSpeedKmh !== null ? deviceSpeedKmh : calculatedSpeedKmh;
    const speed = Math.round(displaySpeed);

    const [now, setNow] = useState(dayjs());
    useEffect(() => {
        const interval = setInterval(() => setNow(dayjs()), 1000);
        return () => clearInterval(interval);
    }, []);

    const formatRecency = () => {
        if (!item.lastUpdate) {
            return <Typography variant="caption" color="text.primary" sx={{ opacity: 0.7, fontSize: '0.6rem' }}>Never</Typography>;
        }

        const last = dayjs(item.lastUpdate);
        const secondsAgo = now.diff(last, 'second');

        if (secondsAgo < 86400) {
            let text;

            if (secondsAgo < 60) {
                text = secondsAgo <= 1 ? 'Just now' : 'Just now';
            } else if (secondsAgo < 120) {
                text = '1 min ago';
            } else if (secondsAgo < 3600) {
                text = `${Math.floor(secondsAgo / 60)} min ago`;
            } else {
                const h = Math.floor(secondsAgo / 3600);
                text = `${h}h ago`;
            }

            return <Typography variant="body2" sx={{ fontWeight: 400, opacity: 0.7, fontSize: '0.6rem' }}>{text}</Typography>;
        }

        return (
            <Typography variant="caption" sx={{ opacity: 0.7, fontSize: '0.6rem' }}>
                {last.format('D MMM YYYY')}
            </Typography>
        );
    };


    // VEHICLE STATUS (RING ONLY)


    let ringClass = classes.ringParked;

    if (speed > 3) {
        ringClass = classes.ringMoving;        // Moving
    } else if (speed <= 3 && ignitionOn) {
        ringClass = classes.ringIdling;        // Idling
    } else if (!ignitionOn && speed < 1) {
        ringClass = classes.ringParked;        // Parked
    }

    return (
        <div style={style}>
            <ListItemButton
                onClick={() => dispatch(devicesActions.selectId(item.id))}
                selected={selectedDeviceId === item.id}
                className={selectedDeviceId === item.id ? classes.selected : null}
                sx={{
                    py: 2,
                    px: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2
                }}
            >
                {/* LEFT SIDE */}
                <Box sx={{ display: 'flex', alignItems: 'flex-start', maxWidth: 260, minWidth:260, flex: 1 }}>
                    <ListItemAvatar>
                        <Avatar
                            className={ringClass}
                            sx={{
                                width: 40,
                                height: 40,
                                padding: '2px',
                                boxSizing: 'border-box',
                                background: 'white',
                                transition: '0.25s ease'
                            }}
                        >
                            <img className={classes.icon} src={mapIcons[mapIconKey(item.category)]} alt="" />
                        </Avatar>
                    </ListItemAvatar>

                    <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Tooltip
                            title={item[devicePrimary] || item.name}
                            disableHoverListener={((item[devicePrimary] || item.name)?.length || 0) <= 28}
                            arrow
                        >
                            <Typography
                                variant="h6"
                                fontWeight="600"
                                noWrap
                                sx={{
                                    fontSize: '0.9rem',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.6px',
                                    opacity: 0.94
                                }}
                            >
                                {item[devicePrimary] || item.name}
                            </Typography>
                        </Tooltip>

                        <Tooltip title={position?.address || ''} arrow>
                            <Typography variant="body2" color="text.secondary" noWrap sx={{ fontSize: '0.82rem', opacity: 0.88, mt: 0.4 }}>
                                {position?.latitude && position?.longitude ? (
                                    <AddressValue
                                        latitude={position.latitude}
                                        longitude={position.longitude}
                                        originalAddress={position.address}
                                    />
                                ) : (
                                    'No location data'
                                )}
                            </Typography>
                        </Tooltip>
                    </Box>
                </Box>

                {/* RIGHT SIDE */}
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    minWidth: 0,
                    flexShrink: 0,
                    mr: 3,
                }}>

                    <Tooltip
                        title={item.lastUpdate ? dayjs(item.lastUpdate).format('D MMM YYYY HH:mm:ss') : 'Never connected'}
                        arrow
                        placement="left"
                    >
                        <Box sx={{ cursor: 'pointer', textAlign: 'right' }}>
                            {formatRecency()}
                        </Box>
                    </Tooltip>

                    {/* Speed */}

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mt: 0.5 }}>

                            <Typography
                                variant="body2"
                                fontWeight="400"
                                color="#1b7f1b"
                                sx={{ fontSize: '0.7rem' }}
                            >
                                {speed > 0 ? `${speed} km/h` : ''}
                            </Typography>
                        </Box>

                </Box>
            </ListItemButton>
        </div>
    );
};

export default DeviceRow;
