import { useState, useEffect } from "react";
import {
    Tabs, Tab, Box, Table, TableHead, TableRow, TableCell, TableBody,
    Typography, Paper, Accordion, AccordionSummary, AccordionDetails,
    TextField, Button, Container, TablePagination, Snackbar, Alert
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTranslation } from "../common/components/LocalizationProvider.jsx";
import { useDispatch } from "react-redux";
import {Link, useNavigate, useParams} from "react-router-dom";
import AddIcon from '@mui/icons-material/Add';
import useSettingsStyles from "./common/useSettingsStyles";
import SettingsMenu from "./components/SettingsMenu.jsx";
import fetchOrThrow from "../common/util/fetchOrThrow.js";
import {formatBoolean, formatTime} from "../common/util/formatter.js";
import PageLayout from "../common/components/PageLayout";
import { useCatch, useEffectAsync } from "../reactHelper.js";
import { subresellersActions } from "../store/index.js";
import CollectionActions from "./components/CollectionActions.jsx";
import { useDeviceReadonly } from "../common/util/permissions.js";
import SearchHeader, { filterByKeyword } from './components/SearchHeader';
import KeyboardBackspaceIcon from '@mui/icons-material/KeyboardBackspace';

const SubresellerDetailsPage = () => {
    const [tab, setTab] = useState(0);
    const [item, setItem] = useState();
    const [clients, setClients] = useState([]);
    const [users, setUsers] = useState([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const deviceReadonly = useDeviceReadonly();
    const [, setTimestamp] = useState(Date.now());

    // Separate search states
    const [clientSearch, setClientSearch] = useState('');
    const [userSearch, setUserSearch] = useState('');

    // Pagination states
    const [clientPage, setClientPage] = useState(0);
    const [clientRowsPerPage, setClientRowsPerPage] = useState(5);
    const [userPage, setUserPage] = useState(0);
    const [userRowsPerPage, setUserRowsPerPage] = useState(5);

    const { classes } = useSettingsStyles();
    const t = useTranslation();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id } = useParams();

    const validate = () => item && item.name;

    // Load subreseller item
    useEffectAsync(async () => {
        if (!item && id) {
            const response = await fetchOrThrow(`/api/subresellers/${id}`);
            setItem(await response.json());
        }
    }, [id, item]);

    // Refresh subresellers list after save
    const onItemSaved = useCatch(async () => {
        const response = await fetchOrThrow("/api/subresellers");
        dispatch(subresellersActions.refresh(await response.json()));
    });

    // Handle save
    const handleSave = useCatch(async () => {
        const url = `/api/subresellers/update/${id}`;
        const response = await fetchOrThrow(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
        });
        await onItemSaved(await response.json());
        navigate(-1);
    });

    // Link to create client form from subreseller page
    const handleCreateClient = () => {
        navigate(`/settings/client?subresellerId=${item.id}`);
    };

    // Link to create User form from subreseller page
    const handleCreateUser = () => {
        navigate(`/settings/user?subresellerId=${item.id}`);
    };

    const handleGoBack =() => {
        navigate(-1);
    }

    // Fetch clients
    useEffect(() => {
        const fetchClients = async () => {
            if (item?.id) {
                const response = await fetchOrThrow(`/api/clients/query?subresellerId=${item.id}`);
                setClients(await response.json());
            }
        };
        fetchClients();
    }, [item]);

    // Fetch users
    useEffect(() => {
        const fetchUsers = async () => {
            if (item?.id) {
                const response = await fetchOrThrow(`/api/users/level/2/${item.id}`);
                setUsers(await response.json());
            }
        };
        fetchUsers();
    }, [item]);

    // Reset pagination when search changes
    useEffect(() => { setClientPage(0); }, [clientSearch]);
    useEffect(() => { setUserPage(0); }, [userSearch]);

    // Filtered and paginated devices
    const filteredClients = clients.filter(filterByKeyword(clientSearch));
    const paginatedClients = filteredClients.slice(
        clientPage * clientRowsPerPage,
        clientPage * clientRowsPerPage + clientRowsPerPage
    );

    // Filtered and paginated users
    const filteredUsers = users.filter(filterByKeyword(userSearch));
    const paginatedUsers = filteredUsers.slice(
        userPage * userRowsPerPage,
        userPage * userRowsPerPage + userRowsPerPage
    );

    // Handle showing snackbar
    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };

    // Handle closing snackbar
    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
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
                        <Tab label="Clients" />
                        <Tab label="Users" />
                        <Tab label="Subreseller Settings" />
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
                                        onClick={handleCreateClient}
                                    >
                                        Add a Client
                                    </Button>


                                    <SearchHeader
                                        value={clientSearch}
                                        onChange={setClientSearch}
                                        placeholder={"search Clients"}
                                    />
                                    <Typography variant="subtitle1" sx={{ mt: 3 }} >
                                        {t("settingsClients")}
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
                                            {paginatedClients.length > 0 ? (
                                                paginatedClients.map((client) => (
                                                    <TableRow key={client.id}>
                                                        <TableCell>
                                                            <Link
                                                                to={`/settings/client/details/${client.id}`}
                                                                style={{ textDecoration: 'none', cursor:'pointer', color:'black' }}
                                                                variant="body2"
                                                            >
                                                                {client.name}
                                                            </Link>
                                                        </TableCell>
                                                        <TableCell>{client.id}</TableCell>
                                                        <TableCell className={classes.columnAction} padding="none">
                                                            <CollectionActions
                                                                itemId={client.id}
                                                                editPath="/settings/client"
                                                                endpoint="client"
                                                                setTimestamp={setTimestamp}
                                                                readonly={deviceReadonly}
                                                                onRemove={(deletedClientId) => {
                                                                    setClients(prev => prev.filter(c => c.id !== deletedClientId));
                                                                    showSnackbar('Client deleted successfully');
                                                                    setTimestamp(Date.now());
                                                                }}
                                                            />
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={7}>
                                                        {"No Clients"}
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>

                                    {/* Pagination for devices */}
                                    <TablePagination
                                        component="div"
                                        count={filteredClients.length}
                                        page={clientPage}
                                        onPageChange={(_, newPage) => setClientPage(newPage)}
                                        rowsPerPage={clientRowsPerPage}
                                        onRowsPerPageChange={(e) => {
                                            setClientRowsPerPage(parseInt(e.target.value, 10));
                                            setClientPage(0);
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

                            {/* Client Settings Tab */}
                            {tab === 2 && (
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

export default SubresellerDetailsPage;
