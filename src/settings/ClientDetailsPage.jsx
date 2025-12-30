import { useState, useEffect } from "react";
import {
    Tabs, Tab, Box, Table, TableHead, TableRow, TableCell, TableBody,
    Typography, Paper, Accordion, AccordionSummary, AccordionDetails,
    TextField, Button, Container, TablePagination, Snackbar, Alert
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTranslation } from "../common/components/LocalizationProvider.jsx";
import { useDispatch } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import AddIcon from '@mui/icons-material/Add';
import KeyboardBackspaceIcon from '@mui/icons-material/KeyboardBackspace';
import useSettingsStyles from "./common/useSettingsStyles";
import SettingsMenu from "./components/SettingsMenu.jsx";
import fetchOrThrow from "../common/util/fetchOrThrow.js";
import {formatBoolean, formatTime} from "../common/util/formatter.js";
import PageLayout from "../common/components/PageLayout";
import { useCatch, useEffectAsync } from "../reactHelper.js";
import { clientsActions } from "../store/index.js";
import CollectionActions from "./components/CollectionActions.jsx";
import { useDeviceReadonly } from "../common/util/permissions.js";
import SearchHeader, { filterByKeyword } from "./components/SearchHeader";
import StatusChip from "./components/StatusChip.jsx";

const ClientDetailsPage = () => {
    const [tab, setTab] = useState(0);
    const [item, setItem] = useState();
    const [devices, setDevices] = useState([]);
    const [assets, setAssets] = useState([]);
    const [groups, setGroups] = useState([]);
    const [users, setUsers] = useState([]);
    const [deviceTypes, setDeviceTypes] = useState([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const deviceReadonly = useDeviceReadonly();
    const [, setTimestamp] = useState(Date.now());

    // Search states
    const [deviceSearch, setDeviceSearch] = useState('');
    const [assetSearch, setAssetSearch] = useState('');
    const [groupSearch, setGroupSearch] = useState('');
    const [userSearch, setUserSearch] = useState('');

    // Pagination states
    const [devicePage, setDevicePage] = useState(0);
    const [deviceRowsPerPage, setDeviceRowsPerPage] = useState(10);
    const [assetPage, setAssetPage] = useState(0);
    const [assetRowsPerPage, setAssetRowsPerPage] = useState(10);
    const [groupPage, setGroupPage] = useState(0);
    const [groupRowsPerPage, setGroupRowsPerPage] = useState(10);
    const [userPage, setUserPage] = useState(0);
    const [userRowsPerPage, setUserRowsPerPage] = useState(10);

    const { classes } = useSettingsStyles();
    const t = useTranslation();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id } = useParams();

    const validate = () => item && item.name;

    // Fetch client details
    useEffectAsync(async () => {
        if (!item && id) {
            const response = await fetchOrThrow(`/api/clients/${id}`);
            setItem(await response.json());
        }
    }, [id, item]);

    // Fetch device types
    useEffectAsync(async () => {
        try {
            const response = await fetchOrThrow('/api/devicetypes');
            const deviceTypesData = await response.json();
            setDeviceTypes(deviceTypesData);
        } catch (error) {
            console.error('Failed to fetch device types:', error);
        }
    }, []);

    // Refresh client list
    const onItemSaved = useCatch(async () => {
        const response = await fetchOrThrow("/api/clients");
        dispatch(clientsActions.refresh(await response.json()));
    });

    // Save client settings
    const handleSave = useCatch(async () => {
        const url = `/api/clients/update/${id}`;
        const response = await fetchOrThrow(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
        });
        await onItemSaved(await response.json());
        navigate(-1);
    });

    const handleGoBack = () => navigate(-1);

    // Creation handlers
    const handleCreateDevice = () => navigate(`/settings/device?clientId=${item.id}`);
    const handleCreateAsset = () => navigate(`/settings/asset?clientId=${item.id}`);
    const handleCreateGroup = () => navigate(`/settings/group?clientId=${item.id}`);
    const handleCreateUser = () => navigate(`/settings/user?clientId=${item.id}`);

    // Fetch devices linked to this client
    useEffect(() => {
        const fetchDevices = async () => {
            if (item?.id) {
                const response = await fetchOrThrow(`/api/devices?clientId=${item.id}`);
                setDevices(await response.json());
            }
        };
        fetchDevices();
    }, [item]);

    // Fetch assets
    useEffect(() => {
        const fetchAssets = async () => {
            if (item?.id) {
                const response = await fetchOrThrow(`/api/assets/query?clientId=${item.id}`);
                setAssets(await response.json());
            }
        };
        fetchAssets();
    }, [item]);

    // Fetch groups
    useEffect(() => {
        const fetchGroups = async () => {
            if (item?.id) {
                const response = await fetchOrThrow(`/api/groups/query?clientId=${item.id}`);
                setGroups(await response.json());
            }
        };
        fetchGroups();
    }, [item]);

    // Fetch users
    useEffect(() => {
        const fetchUsers = async () => {
            if (item?.id) {
                const response = await fetchOrThrow(`/api/users/level/3/${item.id}`);
                setUsers(await response.json());
            }
        };
        fetchUsers();
    }, [item]);

    // Snackbar
    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };
    const handleCloseSnackbar = () => setSnackbar(prev => ({ ...prev, open: false }));

    // Filtered lists
    const filteredDevices = devices.filter(filterByKeyword(deviceSearch));
    const filteredAssets = assets.filter(filterByKeyword(assetSearch));
    const filteredGroups = groups.filter(filterByKeyword(groupSearch));
    // Filtered and paginated users
    const filteredUsers = users.filter(filterByKeyword(userSearch));
    const paginatedUsers = filteredUsers.slice(
        userPage * userRowsPerPage,
        userPage * userRowsPerPage + userRowsPerPage
    );

    const [assetsMap, setAssetsMap] = useState({});
    const [simcardsMap, setSimcardsMap] = useState({});
    const [loading, setLoading] = useState(true);
    const [deviceTypesMap, setDeviceTypesMap] = useState({});


    useEffect(() => {
        if (deviceTypes.length > 0 && devices.length > 0) {
            const map = {};
            devices.forEach(device => {
                const deviceType = deviceTypes.find(dt => dt.id === parseInt(device.devicetypeid));
                if (deviceType) {
                    map[device.id] = `${deviceType.manufacturer} ${deviceType.model}`;
                }
            });
            setDeviceTypesMap(map);
        }
    }, [devices, deviceTypes]);
    // Fetch simcards linked to devices
    useEffect(() => {
        if (devices.length === 0) return;

        const fetchSimcards = async () => {
            const promises = devices.map(device =>
                fetch(`/api/simcards/query?deviceid=${device.id}`)
                    .then(res => res.json())
                    .then(data => ({
                        deviceId: device.id,
                        simcardPhonenumber: data[0]?.phonenumber ?? null
                    }))
                    .catch(() => ({
                        deviceId: device.id,
                        simcardPhonenumber: null
                    }))
            );

            const results = await Promise.all(promises);

            const map = {};
            results.forEach(({ deviceId, simcardPhonenumber }) => {
                map[deviceId] = simcardPhonenumber;
            });

            setSimcardsMap(map);
        };

        fetchSimcards();
    }, [devices]);

    // Fetch assets linked to devices
    useEffect(() => {
        if (devices.length === 0) return;

        const fetchAssets = async () => {
            const promises = devices.map(device =>
                fetch(`/api/assets/query?deviceId=${device.id}`)
                    .then(res => res.json())
                    .then(data => ({
                        deviceId: device.id,
                        assetName: data[0]?.name ?? null
                    }))
                    .catch(() => ({
                        deviceId: device.id,
                        assetName: null
                    }))
            );

            const results = await Promise.all(promises);

            const map = {};
            results.forEach(({ deviceId, assetName }) => {
                map[deviceId] = assetName;
            });

            setAssetsMap(map);
        };

        fetchAssets();
    }, [devices]);






    return (
        <PageLayout menu={<SettingsMenu />} breadcrumbs={["adminTitle"]}>
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>

            <Container maxWidth="" className={classes.container}>
                <Box sx={{ p: 2, m: 2, boxShadow: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        <Button
                            variant="outlined"
                            startIcon={<KeyboardBackspaceIcon />}
                            onClick={handleGoBack}
                            sx={{ mr: 2 }}
                        />
                        {item ? item.name : t('loading')}
                    </Typography>

                    <Tabs value={tab} onChange={(_, v) => setTab(v)}>
                        <Tab label="Devices" />
                        <Tab label="Assets" />
                        <Tab label="Asset Groups" />
                        <Tab label="Users" />
                        <Tab label="Client Settings" />
                    </Tabs>
                </Box>

                {item && (
                    <Paper sx={{ p: 2, m: 2, boxShadow: 3 }}>
                        {/* DEVICES TAB */}
                        {tab === 0 && (
                            <>
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    onClick={handleCreateDevice}
                                    sx={{ mb: 2 }}
                                >
                                    Add a Device
                                </Button>

                                <SearchHeader value={deviceSearch} onChange={setDeviceSearch} placeholder="Search Devices" />

                                <Table sx={{ mt: 2 }}>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>{t("deviceIdentifier")}</TableCell>
                                            <TableCell>{("Assigned Asset")}</TableCell>
                                            <TableCell>{("Assigned Simcard")}</TableCell>
                                            <TableCell>{("Device Type")}</TableCell>

                                            <TableCell>{t("deviceStatus")}</TableCell>
                                            <TableCell>{t("userExpirationTime")}</TableCell>
                                            <TableCell className={classes.columnAction}>{t('sharedActionType')}</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    < TableBody>
                                        {filteredDevices.length > 0 ? (
                                            filteredDevices
                                                .slice(devicePage * deviceRowsPerPage, devicePage * deviceRowsPerPage + deviceRowsPerPage)
                                                .map((device) => (
                                                    <TableRow key={device.id}>
                                                        <TableCell>
                                                            <Link
                                                                to={`/settings/device/details/${device.id}`}
                                                                style={{ textDecoration: "none", color: "inherit" }}
                                                            >
                                                                {device.uniqueId}
                                                            </Link>
                                                        </TableCell>
                                                        <TableCell>{assetsMap[device.id] || 'No asset assigned'}</TableCell>
                                                        <TableCell>{simcardsMap[device.id] || 'No Simcard assigned'}</TableCell>
                                                        <TableCell>{deviceTypesMap[device.id] || 'No device type'}</TableCell>
                                                        <TableCell><StatusChip status={device.status} size="small"/></TableCell>
                                                        <TableCell>{formatTime(device.expirationTime, "date")}</TableCell>
                                                        <TableCell>
                                                            <CollectionActions
                                                                itemId={device.id}
                                                                editPath="/settings/device"
                                                                endpoint="devices"
                                                                readonly={deviceReadonly}
                                                                setTimestamp={setTimestamp}
                                                                onRemove={(id) => {
                                                                    setDevices(prev => prev.filter(d => d.id !== id));
                                                                    showSnackbar("Device deleted successfully");
                                                                }}
                                                            />
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={7} align="center">
                                                    No Devices Found
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>

                                <TablePagination
                                    component="div"
                                    count={filteredDevices.length}
                                    page={devicePage}
                                    onPageChange={(_, newPage) => setDevicePage(newPage)}
                                    rowsPerPage={deviceRowsPerPage}
                                    onRowsPerPageChange={(e) => {
                                        setDeviceRowsPerPage(parseInt(e.target.value, 10));
                                        setDevicePage(0);
                                    }}
                                    rowsPerPageOptions={[5, 10, 25, 50]}
                                />
                            </>
                        )}

                        {/* ASSETS TAB */}
                        {tab === 1 && (
                            <>
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    onClick={handleCreateAsset}
                                    sx={{ mb: 2 }}
                                >
                                    Add an Asset
                                </Button>

                                <SearchHeader value={assetSearch} onChange={setAssetSearch} placeholder="Search Assets" />

                                <Table sx={{ mt: 2 }}>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>{t("sharedName")}</TableCell>
                                            <TableCell>{t("deviceIdentifier")}</TableCell>
                                            <TableCell className={classes.columnAction}>{t('sharedActionType')}</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {filteredAssets.length > 0 ? (
                                            filteredAssets
                                                .slice(assetPage * assetRowsPerPage, assetPage * assetRowsPerPage + assetRowsPerPage)
                                                .map((asset) => (
                                                    <TableRow key={asset.id}>
                                                        <TableCell>
                                                            <Link
                                                                to={`/settings/asset/${asset.id}`}
                                                                style={{ textDecoration: "none", color: "inherit" }}
                                                            >
                                                                {asset.name}
                                                            </Link>
                                                        </TableCell>
                                                        <TableCell>{asset.id || "-"}</TableCell>
                                                        <TableCell>
                                                            <CollectionActions
                                                                itemId={asset.id}
                                                                editPath="/settings/asset"
                                                                endpoint="assets"
                                                                readonly={deviceReadonly}
                                                                setTimestamp={setTimestamp}
                                                                onRemove={(id) => {
                                                                    setAssets(prev => prev.filter(a => a.id !== id));
                                                                    showSnackbar("Asset deleted successfully");
                                                                }}
                                                            />
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={3} align="center">
                                                    No Assets Found
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>

                                <TablePagination
                                    component="div"
                                    count={filteredAssets.length}
                                    page={assetPage}
                                    onPageChange={(_, newPage) => setAssetPage(newPage)}
                                    rowsPerPage={assetRowsPerPage}
                                    onRowsPerPageChange={(e) => {
                                        setAssetRowsPerPage(parseInt(e.target.value, 10));
                                        setAssetPage(0);
                                    }}
                                    rowsPerPageOptions={[5, 10, 25, 50]}
                                />
                            </>
                        )}

                        {/* GROUPS TAB */}
                        {tab === 2 && (
                            <>
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    onClick={handleCreateGroup}
                                    sx={{ mb: 2 }}
                                >
                                    Add a Group
                                </Button>

                                <SearchHeader value={groupSearch} onChange={setGroupSearch} placeholder="Search Groups" />

                                <Table sx={{ mt: 2 }}>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>{t("sharedName")}</TableCell>
                                            <TableCell>ID</TableCell>
                                            <TableCell className={classes.columnAction}>{t('sharedActionType')}</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {filteredGroups.length > 0 ? (
                                            filteredGroups
                                                .slice(groupPage * groupRowsPerPage, groupPage * groupRowsPerPage + groupRowsPerPage)
                                                .map((group) => (
                                                    <TableRow key={group.id}>
                                                        <TableCell>
                                                            <Link
                                                                to={`/settings/group/details/${group.id}`}
                                                                style={{ textDecoration: "none", color: "inherit" }}
                                                            >
                                                                {group.name}
                                                            </Link>
                                                        </TableCell>
                                                        <TableCell>{group.id}</TableCell>
                                                        <TableCell>
                                                            <CollectionActions
                                                                itemId={group.id}
                                                                editPath="/settings/group"
                                                                endpoint="groups"
                                                                readonly={deviceReadonly}
                                                                setTimestamp={setTimestamp}
                                                                onRemove={(id) => {
                                                                    setGroups(prev => prev.filter(g => g.id !== id));
                                                                    showSnackbar("Group deleted successfully");
                                                                }}
                                                            />
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={3} align="center">
                                                    No Groups Found
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>

                                <TablePagination
                                    component="div"
                                    count={filteredGroups.length}
                                    page={groupPage}
                                    onPageChange={(_, newPage) => setGroupPage(newPage)}
                                    rowsPerPage={groupRowsPerPage}
                                    onRowsPerPageChange={(e) => {
                                        setGroupRowsPerPage(parseInt(e.target.value, 10));
                                        setGroupPage(0);
                                    }}
                                    rowsPerPageOptions={[5, 10, 25, 50]}
                                />
                            </>
                        )}

                        {/* USERS TAB */}
                        {tab === 3 && (
                            <>
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    color="primary"
                                    onClick={handleCreateUser}
                                >
                                    Add a User
                                </Button>
                                <SearchHeader
                                    value={userSearch}
                                    onChange={setUserSearch}
                                    placeholder={t("searchUsers")}
                                />
                                <Typography variant="subtitle1" sx={{ mt: 2 }}>
                                    {t("settingsUsers")}
                                </Typography>
                                <Table className={classes.table}>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>{t('sharedName')}</TableCell>
                                            <TableCell>{t('userEmail')}</TableCell>
                                            <TableCell>{t('userAdmin')}</TableCell>
                                            <TableCell>{t('sharedDisabled')}</TableCell>
                                            {/*<TableCell>{t('userExpirationTime')}</TableCell>*/}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {paginatedUsers.length > 0 ? (
                                            paginatedUsers.map((user) => (
                                                <TableRow key={user.id}>
                                                    <TableCell>{user.name}</TableCell>
                                                    <TableCell>{user.email}</TableCell>
                                                    <TableCell>{formatBoolean(user.administrator, t)}</TableCell>
                                                    <TableCell>{formatBoolean(user.disabled, t)}</TableCell>
                                                    {/*<TableCell>{formatTime(user.expirationTime, 'date')}</TableCell>*/}
                                                    <TableCell className={classes.columnAction} padding="none"></TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={4}>
                                                    {t("sharedNoUsers")}
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>

                                {/* Pagination for users */}
                                <TablePagination
                                    component="div"
                                    count={filteredUsers.length}
                                    page={userPage}
                                    onPageChange={(_, newPage) => setUserPage(newPage)}
                                    rowsPerPage={userRowsPerPage}
                                    onRowsPerPageChange={(e) => {
                                        setUserRowsPerPage(parseInt(e.target.value, 10));
                                        setUserPage(0);
                                    }}
                                    rowsPerPageOptions={[5, 10, 25, 50]}
                                    labelRowsPerPage={t("sharedRowsPerPage")}
                                    labelDisplayedRows={({ from, to, count }) =>
                                        `${from}-${to} ${t("sharedOf")} ${count}`
                                    }
                                />
                            </>
                        )}

                        {/* CLIENT SETTINGS TAB */}
                        {tab === 4 && (
                            <>
                                <Accordion defaultExpanded>
                                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                        <Typography variant="subtitle1">{t("sharedRequired")}</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        <TextField
                                            value={item.name || ""}
                                            onChange={(e) => setItem({ ...item, name: e.target.value })}
                                            label={t("sharedName")}
                                            fullWidth
                                            margin="normal"
                                        />
                                    </AccordionDetails>
                                </Accordion>

                                <Accordion>
                                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                        <Typography variant="subtitle1">{t("sharedAdditional")}</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        <TextField
                                            value={item.description || ""}
                                            onChange={(e) => setItem({ ...item, description: e.target.value })}
                                            label={t("sharedDescription")}
                                            fullWidth
                                            margin="normal"
                                            multiline
                                            rows={3}
                                        />
                                        <TextField
                                            value={item.email || ""}
                                            onChange={(e) => setItem({ ...item, email: e.target.value })}
                                            label={t("userEmail")}
                                            fullWidth
                                            margin="normal"
                                        />
                                        <TextField
                                            value={item.phone || ""}
                                            onChange={(e) => setItem({ ...item, phone: e.target.value })}
                                            label={t("sharedPhone")}
                                            fullWidth
                                            margin="normal"
                                        />
                                    </AccordionDetails>
                                </Accordion>

                                <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2, gap: 2 }}>
                                    <Button
                                        color="primary"
                                        variant="outlined"
                                        onClick={handleGoBack}
                                    >
                                        {t("sharedCancel")}
                                    </Button>
                                    <Button
                                        color="primary"
                                        variant="contained"
                                        onClick={handleSave}
                                        disabled={!validate()}
                                    >
                                        {t("sharedSave")}
                                    </Button>
                                </Box>
                            </>
                        )}
                    </Paper>
                )}
            </Container>
        </PageLayout>
    );
};

export default ClientDetailsPage;