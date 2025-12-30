import { useState, useEffect } from "react";
import {
    Tabs, Tab, Box, Table, TableHead, TableRow, TableCell, TableBody,
    Typography, Paper, Accordion, AccordionSummary, AccordionDetails,
    TextField, Button, Container, TablePagination, Snackbar, Alert
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTranslation } from "../common/components/LocalizationProvider.jsx";
import { useDispatch } from "react-redux";

import { Link, useNavigate, useParams} from "react-router-dom";
import AddIcon from '@mui/icons-material/Add';
import useSettingsStyles from "./common/useSettingsStyles";
import SettingsMenu from "./components/SettingsMenu.jsx";
import fetchOrThrow from "../common/util/fetchOrThrow.js";
import {formatBoolean, formatTime} from "../common/util/formatter.js";
import PageLayout from "../common/components/PageLayout";
import { useCatch, useEffectAsync } from "../reactHelper.js";
import { resellersActions } from "../store/index.js";
import CollectionActions from "./components/CollectionActions.jsx";
import { useDeviceReadonly } from "../common/util/permissions.js";
import SearchHeader, { filterByKeyword } from './components/SearchHeader';
import KeyboardBackspaceIcon from '@mui/icons-material/KeyboardBackspace';

const ResellerDetailsPage = () => {
    const [tab, setTab] = useState(0);
    const [item, setItem] = useState();
    const [subresellers, setSubresellers] = useState([]);
    const [users, setUsers] = useState([]);
    const [simcards, setSimcards] = useState([]);
    const [networkProviders, setNetworkProviders] = useState([]);
    const [providerMap, setProviderMap] = useState({});
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const deviceReadonly = useDeviceReadonly();
    const [, setTimestamp] = useState(Date.now());

    // Separate search states
    const [subresellerSearch, setSubresellerSearch] = useState('');
    const [userSearch, setUserSearch] = useState('');
    const [simcardSearch, setSimcardSearch] = useState('');

    // Pagination states
    const [subresellerPage, setSubresellerPage] = useState(0);
    const [subresellerRowsPerPage, setSubresellerRowsPerPage] = useState(5);
    const [userPage, setUserPage] = useState(0);
    const [userRowsPerPage, setUserRowsPerPage] = useState(5);
    const [simcardPage, setSimcardPage] = useState(0);
    const [simcardRowsPerPage, setSimcardRowsPerPage] = useState(5);

    const { classes } = useSettingsStyles();
    const t = useTranslation();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id } = useParams();

    const validate = () => item && item.name;

    // Load reseller item
    useEffectAsync(async () => {
        if (!item && id) {
            const response = await fetchOrThrow(`/api/resellers/${id}`);
            setItem(await response.json());
        }
    }, [id, item]);

    // Refresh resellers list after save
    const onItemSaved = useCatch(async () => {
        const response = await fetchOrThrow("/api/resellers");
        dispatch(resellersActions.refresh(await response.json()));
    });

    // Handle save
    const handleSave = useCatch(async () => {
        const url = `/api/resellers/update/${id}`;
        const response = await fetchOrThrow(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
        });
        await onItemSaved(await response.json());
        navigate(-1);
    });

    // Link to create subreseller form from reseller page
    const handleCreateSubreseller = () => {
        navigate(`/settings/subreseller?resellerId=${item.id}`);
    };

    // Link to create subreseller form from reseller page
    const handleCreateSimcard = () => {
        navigate(`/settings/simcard?resellerId=${item.id}`);
    };

    // Link to create User form from reseller page
    const handleCreateUser = () => {
        navigate(`/settings/user?resellerId=${item.id}`);
    };

    const handleGoBack =() => {
        navigate(-1);
    }

    // Fetch network providers and create mapping
    useEffect(() => {
        const fetchNetworkProviders = async () => {
            try {
                const response = await fetchOrThrow('/api/networkproviders');
                const providers = await response.json();
                setNetworkProviders(providers);

                // Create a mapping of providerId to provider name
                const mapping = {};
                providers.forEach(provider => {
                    mapping[provider.id] = provider.name;
                });
                setProviderMap(mapping);
            } catch (error) {
                console.error('Failed to fetch network providers:', error);
            }
        };
        fetchNetworkProviders();
    }, []);

    // Fetch subresellers under this reseller
    useEffect(() => {
        const fetchSubresellers = async () => {
            if (item?.id) {
                const response = await fetchOrThrow(`/api/subresellers/query?resellerId=${item.id}`);
                setSubresellers(await response.json());
            }
        };
        fetchSubresellers();
    }, [item]);

    // Fetch simcards under this reseller
    useEffect(() => {
        const fetchSimcards = async () => {
            if (item?.id) {
                const response = await fetchOrThrow(`/api/simcards/query?resellerid=${item.id}`);
                setSimcards(await response.json());
            }
        };
        fetchSimcards();
    }, [item]);

    // Fetch users
    useEffect(() => {
        const fetchUsers = async () => {
            if (item?.id) {
                const response = await fetchOrThrow(`/api/users/level/1/${item.id}`);
                setUsers(await response.json());
            }
        };
        fetchUsers();
    }, [item]);

    // Reset pagination when search changes
    useEffect(() => { setSubresellerPage(0); }, [subresellerSearch]);
    useEffect(() => { setUserPage(0); }, [userSearch]);
    useEffect(() => { setSimcardPage(0); }, [simcardSearch]);

    // Filtered and paginated devices
    const filteredSubresellers = subresellers.filter(filterByKeyword(subresellerSearch));
    const paginatedSubresellers = filteredSubresellers.slice(
        subresellerPage * subresellerRowsPerPage,
        subresellerPage * subresellerRowsPerPage + subresellerRowsPerPage
    );

    // Filtered and paginated users
    const filteredUsers = users.filter(filterByKeyword(userSearch));
    const paginatedUsers = filteredUsers.slice(
        userPage * userRowsPerPage,
        userPage * userRowsPerPage + userRowsPerPage
    );

    // Filtered and paginated simcards
    const filteredSimcards = simcards.filter(filterByKeyword(simcardSearch));
    const paginatedSimcards = filteredSimcards.slice(
        simcardPage * simcardRowsPerPage,
        simcardPage * simcardRowsPerPage + simcardRowsPerPage
    );

    // Handle showing snackbar
    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };

    // Handle closing snackbar
    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    // Helper function to get provider name by ID
    const getNetworkProviderName = (providerId) => {
        if (!providerId) return 'Not assigned';
        return providerMap[providerId] || 'Provider not found';
    };

    return (
        <PageLayout menu={<SettingsMenu />} breadcrumbs={["adminTitle"]}>
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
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
                            color="primary"
                            onClick={handleGoBack}
                            sx={{ m:2,}}
                        >

                        </Button>
                        {item ? `${item.name}` : t('loading')}
                    </Typography>

                    <Tabs value={tab} onChange={(_, v) => setTab(v)}>
                        <Tab label="Subresellers" />
                        <Tab label="Users" />
                        <Tab label="Simcards" />
                        <Tab label="Reseller Settings" />
                    </Tabs>
                </Box>

                {item && (
                    <Paper sx={{ p: 2, m: 2, boxShadow: 3 }}>
                        <Box mt={3}>
                            {/* Devices Tab */}
                            {tab === 0 && (
                                <>

                                    <Button
                                        variant="contained"
                                        startIcon={<AddIcon />}
                                        color="primary"
                                        onClick={handleCreateSubreseller}
                                    >
                                        Add a Subreseller
                                    </Button>


                                    <SearchHeader
                                        value={subresellerSearch}
                                        onChange={setSubresellerSearch}
                                        placeholder={"search Subresellers"}
                                    />
                                    <Typography variant="subtitle1" sx={{ mt: 3 }} >
                                        {t("settingsSubresellers")}
                                    </Typography>
                                    <Table className={classes.table}>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>{t("sharedName")}</TableCell>
                                                <TableCell>{t("deviceIdentifier")}</TableCell>
                                                <TableCell className={classes.columnAction}>{"Actions"}</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {paginatedSubresellers.length > 0 ? (
                                                paginatedSubresellers.map((subreseller) => (
                                                    <TableRow key={subreseller.id}>
                                                        <TableCell>
                                                            <Link
                                                                to={`/settings/subreseller/details/${subreseller.id}`}
                                                                style={{ textDecoration: 'none', cursor:'pointer', color:'black' }}
                                                                variant="body2"
                                                            >
                                                                {subreseller.name}
                                                            </Link>
                                                        </TableCell>
                                                        <TableCell>{subreseller.id}</TableCell>
                                                        <TableCell className={classes.columnAction} padding="none">
                                                            <CollectionActions
                                                                itemId={subreseller.id}
                                                                editPath="/settings/subreseller"
                                                                endpoint="subresellers"
                                                                setTimestamp={setTimestamp}
                                                                readonly={deviceReadonly}
                                                                onRemove={(deletedSubresellerId) => {
                                                                    setSubresellers(prev => prev.filter(s => s.id !== deletedSubresellerId));
                                                                    showSnackbar('Subreseller deleted successfully');
                                                                    setTimestamp(Date.now());
                                                                }}
                                                            />
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={7}>
                                                        {t("sharedNoDevices")}
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>

                                    {/* Pagination for devices */}
                                    <TablePagination
                                        component="div"
                                        count={filteredSubresellers.length}
                                        page={subresellerPage}
                                        onPageChange={(_, newPage) => setSubresellerPage(newPage)}
                                        rowsPerPage={subresellerRowsPerPage}
                                        onRowsPerPageChange={(e) => {
                                            setSubresellerRowsPerPage(parseInt(e.target.value, 10));
                                            setSubresellerPage(0);
                                        }}
                                        rowsPerPageOptions={[5, 10, 25, 50]}
                                        labelRowsPerPage={t("sharedRowsPerPage")}
                                        labelDisplayedRows={({ from, to, count }) =>
                                            `${from}-${to} ${t("sharedOf")} ${count}`
                                        }
                                    />
                                </>
                            )}

                            {/* Users Tab */}
                            {tab === 1 && (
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
                                                <TableCell className={classes.columnAction} />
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
                                                        <TableCell className={classes.columnAction} padding="none">
                                                            <CollectionActions
                                                                itemId={user.id}
                                                                editPath="/settings/user"
                                                                endpoint="users"
                                                                setTimestamp={setTimestamp}

                                                            />
                                                        </TableCell>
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

                            {/* Simcards */}
                            {tab === 2 && (
                                <>
                                    <Button
                                        variant="contained"
                                        startIcon={<AddIcon />}
                                        color="primary"
                                        onClick={handleCreateSimcard}
                                    >
                                        Add a Simcard
                                    </Button>
                                    <SearchHeader
                                        value={simcardSearch}
                                        onChange={setSimcardSearch}
                                        placeholder={("Search Simcards")}
                                    />
                                    <Typography variant="subtitle1" sx={{ mt: 2 }}>
                                        {("Simcards")}
                                    </Typography>
                                    <Table className={classes.table}>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>{("Phone Number")}</TableCell>
                                                <TableCell>{("ICCID")}</TableCell>
                                                <TableCell>{("Network Provider")}</TableCell>
                                                <TableCell>{("Simcard Id")}</TableCell>
                                                <TableCell className={classes.columnAction}>{t('sharedActionType')}</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {paginatedSimcards.length > 0 ? (
                                                paginatedSimcards.map((simcard) => (
                                                    <TableRow key={simcard.id}>
                                                        <TableCell>
                                                            <Link
                                                                to={`/settings/simcard/details/${simcard.id}`}
                                                                style={{ textDecoration: 'none', cursor:'pointer', color:'black' }}
                                                                variant="body2"
                                                            >
                                                                {simcard.phonenumber}
                                                            </Link>
                                                        </TableCell>
                                                        <TableCell>{simcard.iccid}</TableCell>
                                                        <TableCell>{getNetworkProviderName(simcard.networkproviderid)}</TableCell>
                                                        <TableCell>{simcard.id}</TableCell>
                                                        <TableCell className={classes.columnAction} padding="none">
                                                            <CollectionActions
                                                                itemId={simcard.id}
                                                                editPath="/settings/simcard/details"
                                                                detailsPath = "/settings/simcard/details"
                                                                endpoint="simcards"
                                                                setTimestamp={setTimestamp}
                                                            />
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={5}>
                                                        {("No Simcards")}
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>

                                    {/* Pagination for users */}
                                    <TablePagination
                                        component="div"
                                        count={filteredSimcards.length}
                                        page={simcardPage}
                                        onPageChange={(_, newPage) => setSimcardPage(newPage)}
                                        rowsPerPage={simcardRowsPerPage}
                                        onRowsPerPageChange={(e) => {
                                            setSimcardRowsPerPage(parseInt(e.target.value, 10));
                                            setSimcardPage(0);
                                        }}
                                        rowsPerPageOptions={[5, 10, 25, 50]}
                                        labelRowsPerPage={t("sharedRowsPerPage")}
                                        labelDisplayedRows={({ from, to, count }) =>
                                            `${from}-${to} ${t("sharedOf")} ${count}`
                                        }
                                    />
                                </>
                            )}

                            {/* Client Settings Tab */}
                            {tab === 3 && (
                                <>
                                    <Accordion defaultExpanded>
                                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                            <Typography variant="subtitle1">
                                                {t("sharedRequired")}
                                            </Typography>
                                        </AccordionSummary>
                                        <AccordionDetails className={classes.details}>
                                            <TextField
                                                value={item.name || ""}
                                                onChange={(event) =>
                                                    setItem({ ...item, name: event.target.value })
                                                }
                                                label={t("sharedName")}
                                            />
                                        </AccordionDetails>
                                    </Accordion>

                                    <Box className={classes.buttons}>
                                        <Button
                                            color="primary"
                                            variant="outlined"
                                            onClick={() => navigate(-1)}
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
                        </Box>
                    </Paper>
                )}
            </Container>
        </PageLayout>
    );
};

export default ResellerDetailsPage;