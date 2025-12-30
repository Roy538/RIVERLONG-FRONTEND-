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
import { devicetypesActions } from "../store/index.js";
import CollectionActions from "./components/CollectionActions.jsx";
import { useDeviceReadonly } from "../common/util/permissions.js";
import SearchHeader, { filterByKeyword } from './components/SearchHeader';
import KeyboardBackspaceIcon from '@mui/icons-material/KeyboardBackspace';

const DeviceTypeDetails = () => {
    const [tab, setTab] = useState(0);
    const [item, setItem] = useState();
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });


    const [, setTimestamp] = useState(Date.now());



    const { classes } = useSettingsStyles();
    const t = useTranslation();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id } = useParams();

    const validate = () => item && item.model;

    // Load client item
    useEffectAsync(async () => {
        if (!item && id) {
            const response = await fetchOrThrow(`/api/devicetypes/${id}`);
            setItem(await response.json());
        }
    }, [id, item]);

    // Refresh devicetypes list after save
    const onItemSaved = useCatch(async () => {
        const response = await fetchOrThrow("/api/devicetypes");
        dispatch(devicetypesActions.refresh(await response.json()));
    });

    // Handle save
    const handleSave = useCatch(async () => {
        const url = `/api/devicetypes/update/${id}`;
        const response = await fetchOrThrow(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
        });
        await onItemSaved(await response.json());
        navigate(-1);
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
                        {item ? `${item.model}` : t('loading')}
                    </Typography>

                    <Tabs value={tab} onChange={(_, v) => setTab(v)}>

                        <Tab label="Device type Settings" />
                    </Tabs>
                </Box>

                {item && (
                    <Paper sx={{ p: 2, m: 2, boxShadow: 3 }}>
                        <Box mt={3}>


                            {(
                                <>
                                    <Accordion defaultExpanded>
                                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                            <Typography variant="subtitle1">
                                                {t("sharedRequired")}
                                            </Typography>
                                        </AccordionSummary>
                                        <AccordionDetails className={classes.details}>
                                            <TextField
                                                value={item.model || ""}
                                                onChange={(event) =>
                                                    setItem({ ...item, model: event.target.value })
                                                }
                                                label={t("sharedName")}
                                            />
                                            <TextField
                                                value={item.manufacturer || ""}
                                                onChange={(event) =>
                                                    setItem({ ...item, manufacturer: event.target.value })
                                                }
                                                label={("Manufacturer")}
                                            />
                                            <TextField
                                                value={item.deviceclass || ""}
                                                onChange={(event) =>
                                                    setItem({ ...item, deviceclass: event.target.value })
                                                }
                                                label={("Device Class")}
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

export default DeviceTypeDetails;
