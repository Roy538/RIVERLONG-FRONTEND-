import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Rnd } from 'react-rnd';
import {
    Card,
    CardContent,
    Typography,
    CardActions,
    IconButton,
    Table,
    TableBody,
    TableRow,
    TableCell,
    Menu,
    MenuItem,
    CardMedia,

    Link,
    Tooltip,

    Avatar,
    Box,
    Divider,
    Stack,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import CloseIcon from '@mui/icons-material/Close';
import ReplayIcon from '@mui/icons-material/Replay';
import PublishIcon from '@mui/icons-material/Publish';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PendingIcon from '@mui/icons-material/Pending';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SpeedIcon from '@mui/icons-material/Speed';
import ScheduleIcon from '@mui/icons-material/Schedule';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import BatteryFullIcon from '@mui/icons-material/BatteryFull';
import SignalCellularAltIcon from '@mui/icons-material/SignalCellularAlt';

import { useTranslation } from './LocalizationProvider';
import RemoveDialog from './RemoveDialog';
import PositionValue from './PositionValue';
import { useDeviceReadonly, useRestriction } from '../util/permissions';
import usePositionAttributes from '../attributes/usePositionAttributes';
import { devicesActions } from '../../store';
import { useCatch, useCatchCallback } from '../../reactHelper';
import { useAttributePreference } from '../util/preferences';
import fetchOrThrow from '../util/fetchOrThrow';

const useStyles = makeStyles()((theme, { desktopPadding }) => ({
    card: {
        pointerEvents: 'auto',
        width: theme.dimensions.popupMaxWidth,
        borderRadius: '12px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
    },
    media: {
        height: theme.dimensions.popupImageHeight,
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'flex-start',
        position: 'relative',
        '&::after': {
            content: '""',
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '60%',
            background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)',
        },
    },
    mediaButton: {
        color: theme.palette.common.white,
        backgroundColor: 'rgba(0,0,0,0.2)',
        '&:hover': {
            backgroundColor: 'rgba(0,0,0,0.3)',
        },
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: theme.spacing(2),
        background: theme.palette.secondary.main,
        color: theme.palette.secondary.contrastText,
        borderRadius: '12px 12px 0 0',
    },
    content: {
        padding: theme.spacing(2),
        maxHeight: theme.dimensions.cardContentMaxHeight,
        overflow: 'auto',
    },
    icon: {
        width: '20px',
        height: '20px',
    },
    table: {
        '& .MuiTableCell-root': {
            borderBottom: 'none',
            padding: theme.spacing(0.5, 0),
        },
        '& .MuiTableCell-sizeSmall:first-of-type': {
            paddingRight: theme.spacing(1),
            width: '40%',
        },
    },
    actions: {
        justifyContent: 'space-between',
        padding: theme.spacing(1, 2),
        background: theme.palette.grey[100],
        borderRadius: '0 0 12px 12px',
    },
    root: {
        pointerEvents: 'none',
        position: 'fixed',
        zIndex: 1300,
        left: '50%',
        [theme.breakpoints.up('md')]: {
            left: `calc(50% + ${desktopPadding} / 2)`,
            bottom: theme.spacing(3),
        },
        [theme.breakpoints.down('md')]: {
            left: '50%',
            bottom: `calc(${theme.spacing(3)} + ${theme.dimensions.bottomBarHeight}px)`,
        },
        transform: 'translateX(-50%)',
    },

    detailIcon: {
        color: theme.palette.text.secondary,
        marginRight: theme.spacing(1),
    },
    detailValue: {
        fontWeight: 500,
        color: theme.palette.text.primary,
    },
    deviceName: {
        fontWeight: 600,
        fontSize: '1.1rem',
    },
    positionLink: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: theme.spacing(0.5),
    },
}));

const StatusRow = ({ icon, name, content }) => {
    const { classes } = useStyles({ desktopPadding: 0 });

    return (
        <TableRow>
            <TableCell>
                <Box display="flex" alignItems="center">
                    {icon && <Box className={classes.detailIcon}>{icon}</Box>}
                    <Typography variant="body2">{name}</Typography>
                </Box>
            </TableCell>
            <TableCell>
                <Typography variant="body2" className={classes.detailValue}>
                    {content}
                </Typography>
            </TableCell>
        </TableRow>
    );
};

const StatusCard = ({ deviceId, position, onClose, disableActions, desktopPadding = 0 }) => {
    const { classes } = useStyles({ desktopPadding });
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const t = useTranslation();

    const readonly = useRestriction('readonly');
    const deviceReadonly = useDeviceReadonly();

    const shareDisabled = useSelector((state) => state.session.server.attributes.disableShare);
    const user = useSelector((state) => state.session.user);
    const device = useSelector((state) => state.devices.items[deviceId]);

    const deviceImage = device?.attributes?.deviceImage;

    const positionAttributes = usePositionAttributes(t);
    const positionItems = useAttributePreference('positionItems', 'fixTime,address,speed,totalDistance');

    const navigationAppLink = useAttributePreference('navigationAppLink');
    const navigationAppTitle = useAttributePreference('navigationAppTitle');

    const [anchorEl, setAnchorEl] = useState(null);
    const [removing, setRemoving] = useState(false);

    const handleRemove = useCatch(async (removed) => {
        if (removed) {
            const response = await fetchOrThrow('/api/devices');
            dispatch(devicesActions.refresh(await response.json()));
        }
        setRemoving(false);
    });

    const handleGeofence = useCatchCallback(async () => {
        const newItem = {
            name: t('sharedGeofence'),
            area: `CIRCLE (${position.latitude} ${position.longitude}, 50)`,
        };
        const response = await fetchOrThrow('/api/geofences', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newItem),
        });
        const item = await response.json();
        await fetchOrThrow('/api/permissions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ deviceId: position.deviceId, geofenceId: item.id }),
        });
        navigate(`/settings/geofence/${item.id}`);
    }, [navigate, position]);



    return (
        <>
            <div className={classes.root}>
                {device && (
                    <Rnd
                        default={{ x: 0, y: 0, width: 'auto', height: 'auto' }}
                        enableResizing={false}
                        dragHandleClassName="draggable-header"
                        style={{ position: 'relative' }}
                    >
                        <Card elevation={3} className={classes.card}>
                            {deviceImage ? (
                                <CardMedia
                                    className={`${classes.media} draggable-header`}
                                    image={`/api/media/${device.uniqueId}/${deviceImage}`}
                                >
                                    <IconButton
                                        size="small"
                                        onClick={onClose}
                                        onTouchStart={onClose}
                                        className={classes.mediaButton}
                                    >
                                        <CloseIcon fontSize="small" />
                                    </IconButton>
                                </CardMedia>
                            ) : (
                                <div className={`${classes.header} draggable-header`}>
                                    <Box display="flex" alignItems="center">
                                        <Avatar sx={{ width: 32, height: 32, mr: 1 }}>
                                            <DirectionsCarIcon fontSize="small" />
                                        </Avatar>
                                        <Typography variant="h6" className={classes.deviceName}>
                                            {device.name}
                                        </Typography>

                                    </Box>
                                    <IconButton
                                        size="small"
                                        onClick={onClose}
                                        onTouchStart={onClose}
                                        color="inherit"
                                    >
                                        <CloseIcon fontSize="small" />
                                    </IconButton>
                                </div>
                            )}
                            {position && (
                                <>
                                    <CardContent className={classes.content}>
                                        <Table size="small" className={classes.table}>
                                            <TableBody>
                                                {positionItems.split(',').filter((key) => position.hasOwnProperty(key) || position.attributes.hasOwnProperty(key)).map((key) => {
                                                    const iconMap = {

                                                    };

                                                    return (
                                                        <StatusRow
                                                            key={key}
                                                            icon={iconMap[key]}
                                                            name={positionAttributes[key]?.name || key}
                                                            content={(
                                                                <PositionValue
                                                                    position={position}
                                                                    property={position.hasOwnProperty(key) ? key : null}
                                                                    attribute={position.hasOwnProperty(key) ? null : key}
                                                                />
                                                            )}
                                                        />
                                                    );
                                                })}
                                            </TableBody>
                                        </Table>
                                    </CardContent>
                                    <Divider />
                                    <CardContent sx={{ py: 1 }}>
                                        <Link
                                            component={RouterLink}
                                            to={`/position/${position.id}`}
                                            className={classes.positionLink}
                                        >
                                            <LocationOnIcon fontSize="small" />
                                            {t('sharedShowDetails')}
                                        </Link>
                                    </CardContent>
                                </>
                            )}
                            <CardActions className={classes.actions} disableSpacing>
                                <Stack direction="row" spacing={1}>
                                    <Tooltip title={t('reportReplay')}>
                                        <IconButton
                                            size="small"
                                            onClick={() => navigate(`/replay?deviceId=${deviceId}`)}
                                            disabled={disableActions || !position}
                                        >
                                            <ReplayIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title={t('commandTitle')}>
                                        <IconButton
                                            size="small"
                                            onClick={() => navigate(`/settings/device/${deviceId}/command`)}
                                            disabled={disableActions}
                                        >
                                            <PublishIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Stack>
                                <Stack direction="row" spacing={1}>
                                    <Tooltip title={t('sharedExtra')}>
                                        <IconButton
                                            size="small"
                                            color="secondary"
                                            onClick={(e) => setAnchorEl(e.currentTarget)}
                                            disabled={!position}
                                        >
                                            <PendingIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title={t('sharedEdit')}>
                                        <IconButton
                                            size="small"
                                            onClick={() => navigate(`/settings/device/${deviceId}`)}
                                            disabled={disableActions || deviceReadonly}
                                        >
                                            <EditIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title={t('sharedRemove')}>
                                        <IconButton
                                            size="small"
                                            color="error"
                                            onClick={() => setRemoving(true)}
                                            disabled={disableActions || deviceReadonly}
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Stack>
                            </CardActions>
                        </Card>
                    </Rnd>
                )}
            </div>
            {position && (
                <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={() => setAnchorEl(null)}
                    anchorOrigin={{
                        vertical: 'top',
                        horizontal: 'right',
                    }}
                    transformOrigin={{
                        vertical: 'bottom',
                        horizontal: 'right',
                    }}
                >
                    {!readonly && <MenuItem onClick={handleGeofence}>{t('sharedCreateGeofence')}</MenuItem>}
                    <MenuItem component="a" target="_blank" href={`https://www.google.com/maps/search/?api=1&query=${position.latitude}%2C${position.longitude}`}>
                        {t('linkGoogleMaps')}
                    </MenuItem>
                    <MenuItem component="a" target="_blank" href={`http://maps.apple.com/?ll=${position.latitude},${position.longitude}`}>
                        {t('linkAppleMaps')}
                    </MenuItem>
                    <MenuItem component="a" target="_blank" href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${position.latitude}%2C${position.longitude}&heading=${position.course}`}>
                        {t('linkStreetView')}
                    </MenuItem>
                    {navigationAppTitle && (
                        <MenuItem component="a" target="_blank" href={navigationAppLink.replace('{latitude}', position.latitude).replace('{longitude}', position.longitude)}>
                            {navigationAppTitle}
                        </MenuItem>
                    )}
                    {!shareDisabled && !user.temporary && (
                        <MenuItem onClick={() => navigate(`/settings/device/${deviceId}/share`)}>
                            <Typography color="secondary">{t('deviceShare')}</Typography>
                        </MenuItem>
                    )}
                </Menu>
            )}
            <RemoveDialog
                open={removing}
                endpoint="devices"
                itemId={deviceId}
                onResult={(removed) => handleRemove(removed)}
            />
        </>
    );
};

export default StatusCard;