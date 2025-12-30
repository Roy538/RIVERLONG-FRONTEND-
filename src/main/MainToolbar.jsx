import { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    Toolbar, IconButton, OutlinedInput, InputAdornment, Popover,
    FormControl, InputLabel, Select, MenuItem, FormGroup,
    FormControlLabel, Checkbox, Badge, ListItemButton, ListItemText,
    Autocomplete, TextField, Chip,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useTheme } from '@mui/material/styles';
import MapIcon from '@mui/icons-material/Map';
import ViewListIcon from '@mui/icons-material/ViewList';
import TuneIcon from '@mui/icons-material/Tune';
import { useTranslation } from '../common/components/LocalizationProvider';
import { useDeviceReadonly } from '../common/util/permissions';
import { clientsActions } from '../store/clients';
import { devicesActions } from "../store";
import DeviceRow from './DeviceRow';

const useStyles = makeStyles()((theme) => ({
    toolbar: {
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing(2),
        backgroundColor: theme.palette.mode === 'dark' ? '#e9eff6' : '#e6e7ef',
        padding: theme.spacing(1, 2),
        borderRadius: theme.shape.borderRadius,
    },
    filterPanel: {
        display: 'flex',
        flexDirection: 'column',
        padding: theme.spacing(3),
        gap: theme.spacing(3),
        width: theme.dimensions.drawerWidthTablet,
    },
}));

const MainToolbar = ({
                         filteredDevices,
                         devicesOpen,
                         setDevicesOpen,
                         keyword,
                         setKeyword,
                         filter,
                         setFilter,
                         filterSort,
                         setFilterSort,
                         filterMap,
                         setFilterMap,
                     }) => {

    const { classes } = useStyles();
    const theme = useTheme();
    const dispatch = useDispatch();
    const t = useTranslation();

    const groups = useSelector((state) => state.groups.items);
    const devices = useSelector((state) => state.devices.items);
    const clients = useSelector((state) => state.clients.items || {});

    const toolbarRef = useRef();
    const inputRef = useRef();
    const [filterAnchorEl, setFilterAnchorEl] = useState(null);
    const [devicesAnchorEl, setDevicesAnchorEl] = useState(null);

    const deviceStatusCount = (status) =>
        Object.values(devices).filter((d) => d.status === status).length;

    //
    // LOAD CLIENTS ON MOUNT
    //
    useEffect(() => {
        fetch("/api/clients")
            .then(res => res.json())
            .then(data => dispatch(clientsActions.refresh(data)))
            .catch(err => console.error("Failed to fetch clients:", err));
    }, []);

    //
    // LOAD SAVED CLIENT FILTER
    //
    useEffect(() => {
        const savedClient = localStorage.getItem("selectedClientId");
        if (savedClient) {
            setFilter((f) => ({ ...f, client: Number(savedClient) }));
        }
    }, []);

    //
    // FETCH DEVICES WHEN CLIENT FILTER CHANGES
    //
    useEffect(() => {
        if (!filter.client) return;

        localStorage.setItem("selectedClientId", filter.client);

        fetch(`/api/devices?clientId=${filter.client}`)
            .then(res => res.json())
            .then(data => {
                const updated = data.map((d) => ({ ...d, clientId: filter.client }));
                dispatch(devicesActions.refresh(updated));
            })
            .catch(err => console.error("Failed to fetch devices:", err));

    }, [filter.client]);

    return (
        <Toolbar ref={toolbarRef} className={classes.toolbar}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <IconButton edge="start" onClick={() => setDevicesOpen(!devicesOpen)}>
                    {devicesOpen ? <MapIcon /> : <ViewListIcon />}
                </IconButton>

                <OutlinedInput
                    ref={inputRef}
                    placeholder={t('sharedSearchDevices')}
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    onFocus={() => setDevicesAnchorEl(toolbarRef.current)}
                    onBlur={() => setDevicesAnchorEl(null)}
                    endAdornment={
                        <InputAdornment position="end">
                            <IconButton size="small" onClick={() => setFilterAnchorEl(inputRef.current)}>
                                <Badge
                                    color="info"
                                    variant="dot"
                                    invisible={!filter.statuses.length && !filter.groups.length && !filter.client}
                                >
                                    <TuneIcon fontSize="small" />
                                </Badge>
                            </IconButton>
                        </InputAdornment>
                    }
                    size="small"
                    fullWidth
                />
            </div>

            {/* CLIENT CHIP */}
            {filter.client && clients[filter.client] && (
                <Chip
                    label={clients[filter.client].name}
                    onDelete={() => {
                        localStorage.removeItem("selectedClientId");
                        setFilter({ ...filter, client: null });
                        dispatch(devicesActions.refresh([]));
                    }}
                    color="primary"
                    variant="outlined"
                    size="small"
                />
            )}

            {/* DEVICE PREVIEW POPUP */}
            <Popover
                open={!!devicesAnchorEl && !devicesOpen}
                anchorEl={devicesAnchorEl}
                onClose={() => setDevicesAnchorEl(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: Number(theme.spacing(2).slice(0, -2)) }}
                elevation={1}
                slotProps={{
                    paper: {
                        style: {
                            width: `calc(${toolbarRef.current?.clientWidth}px - ${theme.spacing(4)})`,
                        },
                    },
                }}
                disableAutoFocus
                disableEnforceFocus
            >
                {filteredDevices.slice(0, 3).map((d, index) => (
                    <DeviceRow key={d.id} devices={filteredDevices} index={index} />
                ))}
                {filteredDevices.length > 3 && (
                    <ListItemButton alignItems="center" onClick={() => setDevicesOpen(true)}>
                        <ListItemText primary={t('notificationAlways')} style={{ textAlign: 'center' }} />
                    </ListItemButton>
                )}
            </Popover>

            {/* FILTER PANEL */}
            <Popover
                open={!!filterAnchorEl}
                anchorEl={filterAnchorEl}
                onClose={() => setFilterAnchorEl(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            >
                <div className={classes.filterPanel}>

                    {/* STATUS FILTER */}
                    <FormControl>
                        <InputLabel>{t('deviceStatus')}</InputLabel>
                        <Select
                            label={t('deviceStatus')}
                            value={filter.statuses}
                            multiple
                            onChange={(e) => setFilter({ ...filter, statuses: e.target.value })}
                        >
                            <MenuItem value="online">{`${t('deviceStatusOnline')} (${deviceStatusCount('online')})`}</MenuItem>
                            <MenuItem value="offline">{`${t('deviceStatusOffline')} (${deviceStatusCount('offline')})`}</MenuItem>
                            <MenuItem value="unknown">{`Not connected (${deviceStatusCount('Not connected')})`}</MenuItem>
                        </Select>
                    </FormControl>

                    {/* CLIENT FILTER */}
                    <FormControl>
                        <Autocomplete
                            options={Object.values(clients).sort((a, b) => a.name.localeCompare(b.name))}
                            getOptionLabel={(option) => option.name}
                            value={clients[filter.client] || null}
                            onChange={(e, newValue) => {
                                const id = newValue?.id || null;
                                setFilter({ ...filter, client: id });
                                if (!id) localStorage.removeItem("selectedClientId");
                            }}
                            renderInput={(params) => (
                                <TextField {...params} placeholder="Search Client..." />
                            )}
                            fullWidth
                        />
                    </FormControl>

                    {/* SORTING */}
                    <FormControl>
                        <InputLabel>{t('sharedSortBy')}</InputLabel>
                        <Select
                            label={t('sharedSortBy')}
                            value={filterSort}
                            onChange={(e) => setFilterSort(e.target.value)}
                            displayEmpty
                        >
                            <MenuItem value=""></MenuItem>
                            <MenuItem value="name">{t('sharedName')}</MenuItem>
                            <MenuItem value="lastUpdate">{t('deviceLastUpdate')}</MenuItem>
                        </Select>
                    </FormControl>

                    {/* SHOW ON MAP ONLY */}
                    <FormGroup>
                        <FormControlLabel
                            control={
                                <Checkbox checked={filterMap} onChange={(e) => setFilterMap(e.target.checked)} />
                            }
                            label={t('sharedFilterMap')}
                        />
                    </FormGroup>

                </div>
            </Popover>
        </Toolbar>
    );
};

export default MainToolbar;
