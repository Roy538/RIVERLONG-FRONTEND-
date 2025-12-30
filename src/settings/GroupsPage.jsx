import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Table, TableRow, TableCell, TableHead, TableBody, Paper,
    TablePagination
} from '@mui/material';
import LinkIcon from '@mui/icons-material/Link';
import PublishIcon from '@mui/icons-material/Publish';
import { useEffectAsync } from '../reactHelper';
import { useTranslation } from '../common/components/LocalizationProvider';
import PageLayout from '../common/components/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import CollectionFab from './components/CollectionFab';
import CollectionActions from './components/CollectionActions';
import TableShimmer from '../common/components/TableShimmer';
import SearchHeader, { filterByKeyword } from './components/SearchHeader';
import { useRestriction } from '../common/util/permissions';
import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../common/util/fetchOrThrow';

const GroupsPage = () => {
    const { classes } = useSettingsStyles();
    const navigate = useNavigate();
    const t = useTranslation();

    const limitCommands = useRestriction('limitCommands');

    const [timestamp, setTimestamp] = useState(Date.now());
    const [items, setItems] = useState([]);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [loading, setLoading] = useState(false);

    // Pagination state
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);

    useEffectAsync(async () => {
        setLoading(true);
        try {
            const response = await fetchOrThrow('/api/groups');
            setItems(await response.json());
        } finally {
            setLoading(false);
        }
    }, [timestamp]);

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

    const actionCommand = {
        key: 'command',
        title: t('deviceCommand'),
        icon: <PublishIcon fontSize="small" />,
        handler: (groupId) => navigate(`/settings/group/${groupId}/command`),
    };

    const actionConnections = {
        key: 'connections',
        title: t('sharedConnections'),
        icon: <LinkIcon fontSize="small" />,
        handler: (groupId) => navigate(`/settings/group/${groupId}/connections`),
    };

    return (
        <PageLayout menu={<SettingsMenu />} breadcrumbs={['adminTitle', 'settingsGroups']}>

            <Paper sx={{ p: 2, m: 2, boxShadow: 2 }}>
                <SearchHeader keyword={searchKeyword} setKeyword={setSearchKeyword} />
                <Table className={classes.table}>
                    <TableHead>
                        <TableRow>
                            <TableCell>{t('sharedName')}</TableCell>
                            <TableCell>{t('groupId')}</TableCell>
                            <TableCell className={classes.columnAction} >{t('sharedActionType')}</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {!loading ? paginatedItems.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell>{item.name}</TableCell>
                                <TableCell>{item.id}</TableCell>
                                <TableCell className={classes.columnAction} padding="none">
                                    <CollectionActions
                                        itemId={item.id}
                                        editPath="/settings/group"
                                        endpoint="groups"
                                        setTimestamp={setTimestamp}
                                        customActions={limitCommands ? [actionConnections] : [actionConnections, actionCommand]}
                                    />
                                </TableCell>
                            </TableRow>
                        )) : (<TableShimmer columns={2} endAction />)}
                    </TableBody>
                </Table>

                {/* Pagination Component */}
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25,50,100]}
                    component="div"
                    count={filteredItems.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    labelRowsPerPage={t('sharedRowsPerPage')}
                    labelDisplayedRows={({ from, to, count }) =>
                        `${from}-${to} ${t('sharedOf')} ${count}`
                    }
                />
            </Paper>

            <CollectionFab editPath="/settings/group" />
        </PageLayout>
    );
};

export default GroupsPage;