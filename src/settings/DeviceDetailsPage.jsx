import { useState, useEffect } from "react";
import {
    Tabs, Tab, Box, Table, TableHead, TableRow, TableCell, TableBody,
    Typography, Paper, Accordion, AccordionSummary, AccordionDetails,
    TextField, Button, Container, TablePagination, Snackbar, Alert
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTranslation } from "../common/components/LocalizationProvider.jsx";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import AddIcon from '@mui/icons-material/Add';
import useSettingsStyles from "./common/useSettingsStyles";
import SettingsMenu from "./components/SettingsMenu.jsx";
import fetchOrThrow from "../common/util/fetchOrThrow.js";
import { formatTime } from "../common/util/formatter.js";
import PageLayout from "../common/components/PageLayout";
import { useCatch, useEffectAsync } from "../reactHelper.js";
import {clientsActions } from "../store/index.js";
import CollectionActions from "./components/CollectionActions.jsx";
import { useDeviceReadonly } from "../common/util/permissions.js";
import SearchHeader, { filterByKeyword } from './components/SearchHeader';
import KeyboardBackspaceIcon from '@mui/icons-material/KeyboardBackspace';
import LinkField from "../common/components/LinkField.jsx";

const DeviceDetailsPage = () => {
    const [tab, setTab] = useState(0);
    const [item, setItem] = useState();
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });


    const [timestamp, setTimestamp] = useState(Date.now());

    const [devices, setDevices] = useState([]);
    const [deviceSearch, setDeviceSearch] = useState('');
    const [devicePage, setDevicePage] = useState(0);
    const [deviceRowsPerPage, setDeviceRowsPerPage] = useState(5);

    const [clientId, setClientId] = useState(null);
    const [clientName, setClientName] = useState(null);


    const { classes } = useSettingsStyles();
    const t = useTranslation();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id } = useParams();

    const validate = () => item && item.name;

    // Load device item
    useEffectAsync(async () => {
        if (!item && id) {
            const response = await fetchOrThrow(`/api/devices/${id}`);
            setItem(await response.json());
        }
    }, [id, item]);


    const handleSave = useCatch(async () => {
        const url = `/api/groups/update/${id}`;
        const response = await fetchOrThrow(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
        });
        await onItemSaved(await response.json());
        navigate(-1);
    });

    // Refresh devices list after save
    const onItemSaved = useCatch(async () => {
        const response = await fetchOrThrow("/api/devices");
        dispatch(clientsActions.refresh(await response.json()));
    });

    const handleGoBack = () => {
        navigate(-1);
    }

    // Handle showing snackbar
    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };

    // Handle closing snackbar
    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    useEffect(() => { setDevicePage(0); }, [deviceSearch]);

    // Filtered and paginated devices
    const filteredDevices = devices.filter(filterByKeyword(deviceSearch));
    const paginatedDevices = filteredDevices.slice(
        devicePage * deviceRowsPerPage,
        devicePage * deviceRowsPerPage + deviceRowsPerPage
    );

    // Fetch devices under a group
    useEffect(() => {
        const fetchDevices = async () => {
            if (item?.id) {
                const response = await fetchOrThrow(`/api/devices/bygroup/${item.id}`);
                setDevices(await response.json());
            }
        };
        fetchDevices();
    }, [item,timestamp]);

    // Fetch client linked to this device
    useEffect(() => {
        const fetchClient = async () => {
            if (id) {
                try {
                    const response = await fetchOrThrow(`/api/clients/query?deviceid=${id}`);
                    const data = await response.json();

                    if (Array.isArray(data) && data.length > 0) {
                        setClientId(data[0].id);
                        setClientName(data[0].name || '');
                    } else if (data?.id) {
                        setClientId(data.id);
                        setClientName(data.name || '');
                    } else {
                        setClientId(null);
                        setClientName('');
                    }
                } catch (error) {
                    console.error("Error fetching client for group:", error);
                    setClientId(null);
                    setClientName('');
                }
            }
        };
        fetchClient();
    }, [id]);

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

                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {clientName ? `Device belongs to client: ${clientName}` : 'No linked client'}
                    </Typography>
                    <Typography variant="h6" gutterBottom>
                        <Button
                            variant="outlined"
                            startIcon={<KeyboardBackspaceIcon />}
                            color="primary"
                            onClick={handleGoBack}
                            sx={{ m:2,}}
                        >

                        </Button>
                        {item ? `${item.uniqueId}` : t('loading')}

                    </Typography>

                    <Tabs value={tab} onChange={(_, v) => setTab(v)}>

                        <Tab label="Link Asset & Simcard" />
                        <Tab label="Device Settings" />

                    </Tabs>
                </Box>



                {item && (
                    <Paper sx={{ p: 2, m: 2, boxShadow: 3 }}>
                        <Box mt={3}>

                            {tab === 0 && (
                                <>
                                    <Container maxWidth="md" className={classes.container}>
                                        <Accordion defaultExpanded>
                                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                                <Typography variant="subtitle1">
                                                    {t('sharedConnections')}
                                                </Typography>
                                            </AccordionSummary>
                                            <AccordionDetails className={classes.details}>


                                                {/* {!features.disableDrivers && ( */}
                                                <LinkField
                                                    endpointAll={`/api/simcards`}
                                                    endpointLinked={`/api/simcards/query?deviceid=${id}`}
                                                    baseId={id}
                                                    keyBase="deviceId"
                                                    keyLink="simcardId"
                                                    titleGetter={(it) => `${it.phonenumber}`}
                                                    label={(' Simcard')}
                                                    onLinkChange={() => {
                                                        setTimestamp(Date.now());
                                                        showSnackbar(('Simcard linked successfully'), 'success');
                                                    }}
                                                />
                                                <LinkField
                                                    endpointAll={`/api/assets`}
                                                    endpointLinked={`/api/assets/query?deviceId=${id}`}
                                                    baseId={id}
                                                    keyLink="assetId"
                                                    keyBase="deviceId"
                                                    titleGetter={(it) => `${it.name}`}
                                                    label={(' Asset')}
                                                    onLinkChange={() => {
                                                        setTimestamp(Date.now());
                                                        showSnackbar(('Asset linked successfully'), 'success');
                                                    }}
                                                />
                                                {/* )} */}

                                            </AccordionDetails>
                                        </Accordion>
                                    </Container>


                                </>
                            )}

                            {tab === 1 && (
                                <>
                                    <Accordion defaultExpanded>
                                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                            <Typography variant="subtitle1">
                                                {t("sharedRequired")}
                                            </Typography>
                                        </AccordionSummary>
                                        <AccordionDetails className={classes.details}>
                                            <TextField
                                                value={item.uniqueId || ""}
                                                onChange={(event) =>
                                                    setItem({ ...item, uniqueId: event.target.value })
                                                }
                                                label={("IMEI")}
                                            />
                                            <TextField
                                                value={item.name || ""}
                                                onChange={(event) =>
                                                    setItem({ ...item, name: event.target.value })
                                                }
                                                label={t("sharedName")}
                                            />
                                            <TextField
                                                value={item.devicetypeid || ""}
                                                onChange={(event) =>
                                                    setItem({ ...item, devicetypeid: event.target.value })
                                                }
                                                label={("Device Type")}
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

export default DeviceDetailsPage;
