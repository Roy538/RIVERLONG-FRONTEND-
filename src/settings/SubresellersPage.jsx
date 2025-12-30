import {useState} from 'react';

import {
    Table, TableRow, TableCell, TableHead, TableBody, Paper, TablePagination, Box , Typography
} from '@mui/material';
import { Link } from 'react-router-dom';
import {useEffectAsync} from '../reactHelper';
import {useTranslation} from '../common/components/LocalizationProvider';
import PageLayout from '../common/components/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import CollectionFab from './components/CollectionFab';
import CollectionActions from './components/CollectionActions';
import TableShimmer from '../common/components/TableShimmer';
import SearchHeader, {filterByKeyword} from './components/SearchHeader';

import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../common/util/fetchOrThrow';
import LinkIcon from "@mui/icons-material/Link";
import {useNavigate} from "react-router-dom";



const SubresellersPage = () => {
    const {classes} = useSettingsStyles();
    const t = useTranslation();
    const navigate = useNavigate();


    const [timestamp, setTimestamp] = useState(Date.now());
    const [items, setItems] = useState([]);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [loading, setLoading] = useState(false);

    // Pagination state
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);


    // Handle page change
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    // Handle rows per page change
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    // Filter items based on search keyword
    const filteredItems = items.filter(filterByKeyword(searchKeyword));

    // Calculate paginated items
    const paginatedItems = filteredItems.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
    );

    useEffectAsync(async () => {
        setLoading(true);
        try {
            const response = await fetchOrThrow('/api/subresellers');
            setItems(await response.json());
        } finally {
            setLoading(false);
        }
    }, [timestamp]);

    const actionConnections = {
        key: 'connections',
        title: t('sharedConnections'),
        icon: <LinkIcon fontSize="small" />,
        handler: (subresellerId) => navigate(`/settings/subreseller/${subresellerId}/connections`),
    };


    return (
        <PageLayout menu={<SettingsMenu/>} breadcrumbs={['adminTitle', 'settingsSubresellers']}>
            <Box sx={{ p: 2, m: 2, boxShadow: 3 }}>
                <Typography variant="h6" gutterBottom>
                    {"Sub-resellers"}
                </Typography>
            </Box>
            <Paper sx={{
                p: 2,
                m: 2,
                boxShadow: 2
            }}>
                <SearchHeader keyword={searchKeyword} setKeyword={setSearchKeyword}/>
                <Table className={classes.table}>
                    <TableHead>
                        <TableRow>
                            <TableCell>{t('sharedName')}</TableCell>
                            <TableCell>{t('subresellerId')}</TableCell>
                            <TableCell className={classes.columnAction}>{t('sharedActionType')}</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {!loading ? paginatedItems.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell>
                                    <Link
                                        to={`/settings/subreseller/details/${item.id}`}
                                        style={{ textDecoration: 'none', cursor:'pointer', color:'black' }}
                                        variant="body2"
                                    >
                                        {item.name}
                                    </Link>
                                </TableCell>
                                <TableCell>{item.id}</TableCell>
                                <TableCell className={classes.columnAction} padding="none">
                                    <CollectionActions
                                        itemId={item.id}
                                        editPath="/settings/subreseller"
                                        detailsPath = "/settings/subreseller/details"
                                        endpoint="subresellers"
                                        setTimestamp={setTimestamp}
                                        customActions={[actionConnections]}
                                    />
                                </TableCell>
                            </TableRow>
                        )) : (<TableShimmer columns={2} endAction/>)}
                    </TableBody>
                </Table>
                {/* Pagination Component */}
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25, 50, 100]}
                    component="div"
                    count={filteredItems.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    labelRowsPerPage={t('sharedRowsPerPage')}
                    labelDisplayedRows={({
                                             from,
                                             to,
                                             count
                                         }) =>
                        `${from}-${to} ${t('sharedOf')} ${count}`
                    }
                />
            </Paper>

            {/*<CollectionFab editPath="/settings/subreseller"/>*/}
        </PageLayout>
    );

}

export default SubresellersPage;