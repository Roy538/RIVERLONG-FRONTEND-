import { useState, useEffect, useCallback } from "react";
import {
    Tabs, Tab, Box, Table, TableHead, TableRow, TableCell, TableBody,
    Typography, Paper, Container, TablePagination, Snackbar, Alert, Button,
    FormControl, InputLabel, Select, MenuItem
} from "@mui/material";
import { useTranslation } from "../common/components/LocalizationProvider.jsx";
import { Link, useNavigate } from "react-router-dom";
import KeyboardBackspaceIcon from '@mui/icons-material/KeyboardBackspace';
import useSettingsStyles from "./common/useSettingsStyles";
import SettingsMenu from "./components/SettingsMenu.jsx";
import fetchOrThrow from "../common/util/fetchOrThrow.js";
import PageLayout from "../common/components/PageLayout";
import { useDeviceReadonly } from "../common/util/permissions.js";
import SearchHeader from "./components/SearchHeader.jsx";
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { useTheme } from '@mui/material/styles';
import StatusChip from "./components/StatusChip.jsx";

const CompanyDevices = () => {
    const t = useTranslation();
    const theme = useTheme();
    const { classes } = useSettingsStyles();
    const navigate = useNavigate();
    const deviceReadonly = useDeviceReadonly();

    const [tab, setTab] = useState(0);

    // DATA
    const [devices, setDevices] = useState([]);
    const [assets, setAssets] = useState([]);
    const [simcards, setSimcards] = useState([]);
    const [deviceTypes, setDeviceTypes] = useState([]);
    const [assetTypes, setAssetTypes] = useState([]);
    const [networkProviders, setNetworkProviders] = useState([]);

    // FILTERS
    const [deviceFilter, setDeviceFilter] = useState("all");
    const [assetFilter, setAssetFilter] = useState("all");
    const [simFilter, setSimFilter] = useState("all");

    // SEARCH
    const [deviceSearch, setDeviceSearch] = useState("");
    const [assetSearch, setAssetSearch] = useState("");
    const [simSearch, setSimSearch] = useState("");

    // PAGINATION
    const [devicePage, setDevicePage] = useState(0);
    const [deviceRowsPerPage, setDeviceRowsPerPage] = useState(10);
    const [assetPage, setAssetPage] = useState(0);
    const [assetRowsPerPage, setAssetRowsPerPage] = useState(10);
    const [simPage, setSimPage] = useState(0);
    const [simRowsPerPage, setSimRowsPerPage] = useState(10);

    // MAPPINGS - THESE ARE NOW 100% CORRECT
    const [assetsMap, setAssetsMap] = useState({});      // deviceId → asset name
    const [simcardsMap, setSimcardsMap] = useState({});  // deviceId → phone number
    const [deviceTypesMap, setDeviceTypesMap] = useState({});
    const [assetTypesMap, setAssetTypesMap] = useState({});
    const [networkMap, setNetworkMap] = useState({});

    // SNACKBAR
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
    const showSnackbar = (msg, severity = "success") => setSnackbar({ open: true, message: msg, severity });
    const handleCloseSnackbar = () => setSnackbar(p => ({ ...p, open: false }));

    const handleGoBack = () => navigate(-1);
    const paginate = (arr, page, rows) => arr.slice(page * rows, page * rows + rows);

    // SEARCH FILTERS
    const filteredDevices = devices.filter(d => {
        if (!deviceSearch) return true;
        const term = deviceSearch.toLowerCase();
        const imei = (d.uniqueId || "").toLowerCase();
        const asset = (assetsMap[d.id] || "").toLowerCase();
        const sim = (simcardsMap[d.id] || "").toLowerCase();
        return imei.includes(term) || asset.includes(term) || sim.includes(term);
    });

    const filteredAssets = assets.filter(a => !assetSearch || a.name?.toLowerCase().includes(assetSearch.toLowerCase()));
    const filteredSimcards = simcards.filter(s => !simSearch || s.phonenumber?.toLowerCase().includes(simSearch.toLowerCase()));

    // LOAD DEVICES
    const loadDevices = useCallback(async () => {
        let url = "/api/devices?all=true";
        if (deviceFilter === "linked") url = "/api/stock/linkeddevices";
        if (deviceFilter === "unlinked") url = "/api/stock/unlinkeddevices";

        try {
            const res = await fetchOrThrow(url);
            const data = await res.json();
            setDevices(data);
            setDevicePage(0);
        } catch (err) {
            showSnackbar("Failed to load devices", "error");
        }
    }, [deviceFilter]);

    // LOAD ASSETS
    const loadAssets = useCallback(async () => {
        let url = "/api/assets?all=true";
        if (assetFilter === "linked") url = "/api/stock/linkedassets";
        if (assetFilter === "unlinked") url = "/api/stock/unlinkedassets";

        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error();
            const data = await res.json();
            setAssets(data);
            setAssetPage(0);
        } catch { }
    }, [assetFilter]);

    // LOAD SIMCARDS
    const loadSimcards = useCallback(async () => {
        let url = "/api/simcards?all=true";
        if (simFilter === "linked") url = "/api/stock/linkedsimcards";
        if (simFilter === "unlinked") url = "/api/stock/unlinkedsimcards";

        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error();
            const data = await res.json();
            setSimcards(data);
            setSimPage(0);
        } catch { }
    }, [simFilter]);

    useEffect(() => { loadDevices(); }, [loadDevices]);
    useEffect(() => { loadAssets(); }, [loadAssets]);
    useEffect(() => { loadSimcards(); }, [loadSimcards]);

    // SUPPORT DATA
    useEffect(() => {
        const fetchTypes = async () => {
            try { setDeviceTypes(await (await fetchOrThrow("/api/devicetypes")).json()); } catch { }
        };
        fetchTypes();
    }, []);

    useEffect(() => {
        fetch("/api/assettypes").then(r => r.json()).then(setAssetTypes).catch(() => { });
        fetch("/api/networkproviders").then(r => r.json()).then(setNetworkProviders).catch(() => { });
    }, []);

    // MAPPINGS: Asset Types & Network Providers
    useEffect(() => {
        const map = {};
        assetTypes.forEach(t => { map[t.id] = t.name || "Unknown"; });
        setAssetTypesMap(map);
    }, [assetTypes]);

    useEffect(() => {
        const map = {};
        simcards.forEach(s => {
            const prov = networkProviders.find(p => p.id === Number(s.networkproviderid));
            map[s.id] = prov?.name || "Unknown";
        });
        setNetworkMap(map);
    }, [simcards, networkProviders]);

    useEffect(() => {
        const map = {};
        devices.forEach(d => {
            const dt = deviceTypes.find(t => t.id === Number(d.devicetypeid));
            map[d.id] = dt ? `${dt.manufacturer} ${dt.model}` : "Unknown";
        });
        setDeviceTypesMap(map);
    }, [devices, deviceTypes]);

    //  MAPPING OF ASSET & SIMCARD TO DEVICES
    useEffect(() => {
        if (!devices.length) return;

        const fetchAssignments = async () => {
            const assetPromises = devices.map(d =>
                fetch(`/api/assets/query?deviceId=${d.id}`)
                    .then(r => r.json())
                    .then(data => ({ deviceId: d.id, name: data[0]?.name || null }))
                    .catch(() => ({ deviceId: d.id, name: null }))
            );

            const simPromises = devices.map(d =>
                fetch(`/api/simcards/query?deviceid=${d.id}`)
                    .then(r => r.json())
                    .then(data => ({ deviceId: d.id, phone: data[0]?.phonenumber || null }))
                    .catch(() => ({ deviceId: d.id, phone: null }))
            );

            try {
                const [assetResults, simResults] = await Promise.all([
                    Promise.all(assetPromises),
                    Promise.all(simPromises)
                ]);

                const aMap = {};
                assetResults.forEach(r => { aMap[r.deviceId] = r.name || "No Asset assigned"; });

                const sMap = {};
                simResults.forEach(r => { sMap[r.deviceId] = r.phone || "No Simcard assigned"; });

                setAssetsMap(aMap);
                setSimcardsMap(sMap);
            } catch (err) {
                console.error("Failed to fetch assignments", err);
            }
        };

        fetchAssignments();
    }, [devices]); // Re-run whenever devices change

    // EXCEL EXPORT (Beautiful & Translated)
    const handleExcelExport = async (data, title, filename) => {
        if (!data.length) {
            showSnackbar(t('reportNoData') || "No data to export", "warning");
            return;
        }

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet(title);

        const headers = Object.keys(data[0]);
        const titleRow = worksheet.addRow([title]);
        worksheet.mergeCells(`A1:${String.fromCharCode(65 + headers.length - 1)}1`);
        titleRow.font = { bold: true, size: 16 };
        titleRow.getCell(1).alignment = { horizontal: 'center' };

        const headerRow = worksheet.addRow(headers);
        const color = theme.palette.primary.main.replace('#', '');
        headerRow.eachCell(cell => {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${color}` } };
            cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
            cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        });

        data.forEach(item => {
            const row = worksheet.addRow(headers.map(h => item[h] || ""));
            row.eachCell(cell => {
                cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
            });
        });

        worksheet.columns.forEach(col => col.width = 25);

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(blob, `${filename}_${new Date().toISOString().slice(0,10)}.xlsx`);
    };

    const exportDevices = () => handleExcelExport(
        filteredDevices.map(d => ({
            [t('deviceIdentifier') || "IMEI"]: d.uniqueId,
            [t('sharedAsset') || "Assigned Asset"]: assetsMap[d.id] || "-",
            [t('sharedPhone') || "Simcard"]: simcardsMap[d.id] || "-",
            [t('deviceModel') || "Device Type"]: deviceTypesMap[d.id] || "-",
            [t('deviceStatus') || "Status"]: d.status
        })),
        t('deviceTitle') || "Devices",
        "Devices"
    );

    const exportAssets = () => handleExcelExport(
        filteredAssets.map(a => ({
            [t('sharedName') || "Name"]: a.name,
            [t('sharedType') || "Type"]: assetTypesMap[a.assettypeid] || "-"
        })),
        t('assetTitle') || "Assets",
        "Assets"
    );

    const exportSimcards = () => handleExcelExport(
        filteredSimcards.map(s => ({
            [t('sharedPhone') || "Phone Number"]: s.phonenumber,
            [t('networkProvider') || "Network"]: networkMap[s.id] || "-"
        })),
        "Simcards",
        "Simcards"
    );

    const FilterSelect = ({ value, onChange, label }) => (
        <FormControl size="small" sx={{ minWidth: 210 }}>
            <InputLabel>{label}</InputLabel>
            <Select value={value} label={label} onChange={e => onChange(e.target.value)}>
                <MenuItem value="all">{t('sharedAll') || "All"}</MenuItem>
                <MenuItem value="linked">{t('sharedAssigned') || "Assigned Only"}</MenuItem>
                <MenuItem value="unlinked">{t('sharedUnassigned') || "Unassigned Only"}</MenuItem>
            </Select>
        </FormControl>
    );

    return (
        <PageLayout menu={<SettingsMenu />} breadcrumbs={["Devices"]}>
            <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={handleCloseSnackbar}
                      anchorOrigin={{ vertical: "top", horizontal: "center" }}>
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
                    {snackbar.message}
                </Alert>
            </Snackbar>

            <Container maxWidth="" className={classes.container}>
                <Box sx={{ p: 2, m: 2, boxShadow: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        <Button variant="outlined" startIcon={<KeyboardBackspaceIcon />} onClick={handleGoBack} sx={{ mr: 2 }} />
                        {t('stockManagement') || "Company Devices & Stock"}
                    </Typography>

                    <Tabs value={tab} onChange={(_, v) => setTab(v)}>
                        <Tab label={t('deviceTitle') || "Devices"} />
                        <Tab label={t('assetTitle') || "Assets"} />
                        <Tab label="Simcards" />
                    </Tabs>
                </Box>

                <Paper sx={{ p: 3, m: 2, boxShadow: 3 }}>

                    {/* DEVICES TAB */}
                    {tab === 0 && (
                        <>
                            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, alignItems: "flex-end", mb: 3, justifyContent: "space-between" }}>
                                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, alignItems: "flex-end" }}>
                                    <FilterSelect value={deviceFilter} onChange={setDeviceFilter} label={t('deviceAssignment') || "Device Assignment"} />
                                    <Box sx={{ minWidth: 300 }}>
                                        <SearchHeader value={deviceSearch} onChange={setDeviceSearch} placeholder={t('searchHint') || "Search by IMEI, Asset or Simcard"} />
                                    </Box>
                                </Box>
                                <Button variant="contained" color="primary" onClick={exportDevices}>
                                    {t('reportExportExcel') || "Export Excel"}
                                </Button>
                            </Box>

                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>{t('deviceIdentifier') || "IMEI"}</TableCell>
                                        <TableCell>{t('sharedAsset') || "Assigned Asset"}</TableCell>
                                        <TableCell>{t('sharedPhone') || "Simcard"}</TableCell>
                                        <TableCell>{t('deviceModel') || "Device Type"}</TableCell>
                                        <TableCell>{t('deviceStatus') || "Status"}</TableCell>

                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {filteredDevices.length ? paginate(filteredDevices, devicePage, deviceRowsPerPage).map(d => (
                                        <TableRow key={d.id}>
                                            <TableCell>
                                                <Link to={`/settings/device/details/${d.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                                                    {d.uniqueId}
                                                </Link>
                                            </TableCell>
                                            <TableCell>{assetsMap[d.id] || "-"}</TableCell>
                                            <TableCell>{simcardsMap[d.id] || "-"}</TableCell>
                                            <TableCell>{deviceTypesMap[d.id] || "-"}</TableCell>
                                            <TableCell><StatusChip status={d.status} size="small"/></TableCell>

                                        </TableRow>
                                    )) : (
                                        <TableRow><TableCell colSpan={6} align="center">No devices found</TableCell></TableRow>
                                    )}
                                </TableBody>
                            </Table>

                            <TablePagination
                                component="div"
                                count={filteredDevices.length}
                                page={devicePage}
                                onPageChange={(_, p) => setDevicePage(p)}
                                rowsPerPage={deviceRowsPerPage}
                                onRowsPerPageChange={e => { setDeviceRowsPerPage(+e.target.value); setDevicePage(0); }}
                                rowsPerPageOptions={[5, 10, 25, 50]}
                            />
                        </>
                    )}

                    {/*  ASSETS TAB  */}
                    {tab === 1 && (
                        <>
                            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, alignItems: "flex-end", mb: 3, justifyContent: "space-between" }}>
                                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, alignItems: "flex-end" }}>
                                    <FilterSelect value={assetFilter} onChange={setAssetFilter} label={t('assetAssignment') || "Asset Assignment"} />
                                    <Box sx={{ minWidth: 300 }}>
                                        <SearchHeader value={assetSearch} onChange={setAssetSearch} placeholder={t('searchAssets') || "Search Assets"} />
                                    </Box>
                                </Box>
                                <Button variant="contained" color="primary" onClick={exportAssets}>
                                    {t('reportExportExcel') || "Export Excel"}
                                </Button>
                            </Box>

                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Name</TableCell>
                                        <TableCell>Type</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {filteredAssets.length ? paginate(filteredAssets, assetPage, assetRowsPerPage).map(a => (
                                        <TableRow key={a.id}>
                                            <TableCell>{a.name}</TableCell>
                                            <TableCell>{assetTypesMap[a.assettypeid] || "-"}</TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={2} align="center">No assets found</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>

                            <TablePagination
                                component="div"
                                count={filteredAssets.length}
                                page={assetPage}
                                onPageChange={(_, p) => setAssetPage(p)}
                                rowsPerPage={assetRowsPerPage}
                                onRowsPerPageChange={e => {
                                    setAssetRowsPerPage(+e.target.value);
                                    setAssetPage(0);
                                }}
                                rowsPerPageOptions={[5, 10, 25, 50]}
                            />
                        </>
                    )}

                    {/* SIMCARDS TAB*/}
                    {tab === 2 && (
                        <>
                            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, alignItems: "flex-end", mb: 3, justifyContent: "space-between" }}>
                                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, alignItems: "flex-end" }}>
                                    <FilterSelect value={simFilter} onChange={setSimFilter} label={t('simcardAssignment') || "Simcard Assignment"} />
                                    <Box sx={{ minWidth: 300 }}>
                                        <SearchHeader value={simSearch} onChange={setSimSearch} placeholder={t('searchSimcards') || "Search Simcards"} />
                                    </Box>
                                </Box>
                                <Button variant="contained" color="primary" onClick={exportSimcards}>
                                    {t('reportExportExcel') || "Export Excel"}
                                </Button>
                            </Box>

                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Phone Number</TableCell>
                                        <TableCell>Network Provider</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {filteredSimcards.length ? paginate(filteredSimcards, simPage, simRowsPerPage).map(s => (
                                        <TableRow key={s.id}>
                                            <TableCell>{s.phonenumber}</TableCell>
                                            <TableCell>{networkMap[s.id] || "-"}</TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={2} align="center">No simcards found</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>

                            <TablePagination
                                component="div"
                                count={filteredSimcards.length}
                                page={simPage}
                                onPageChange={(_, p) => setSimPage(p)}
                                rowsPerPage={simRowsPerPage}
                                onRowsPerPageChange={e => {
                                    setSimRowsPerPage(+e.target.value);
                                    setSimPage(0);
                                }}
                                rowsPerPageOptions={[5, 10, 25, 50]}
                            />
                        </>
                    )}


                </Paper>
            </Container>
        </PageLayout>
    );
};

export default CompanyDevices;