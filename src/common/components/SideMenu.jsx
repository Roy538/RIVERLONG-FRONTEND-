import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Drawer,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Typography,
    Badge,
    Toolbar,
    Divider,
    Box,
    IconButton,
} from '@mui/material';

import DescriptionIcon from '@mui/icons-material/Description';
import SettingsIcon from '@mui/icons-material/Settings';
import MapIcon from '@mui/icons-material/Map';
import PersonIcon from '@mui/icons-material/Person';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import InfoIcon from '@mui/icons-material/Info';

import { sessionActions } from '../../store';
import { useTranslation } from './LocalizationProvider';
import { useRestriction } from '../util/permissions';
import { nativePostMessage } from './NativeInterface';

const drawerWidth = 240;
const collapsedWidth = 100; // bigger so text fits under icons

const SideMenu = ({ onCollapseChange }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const t = useTranslation();

    const readonly = useRestriction('readonly');
    const disableReports = useRestriction('disableReports');
    const user = useSelector((state) => state.session.user);
    const socket = useSelector((state) => state.session.socket);

    const [anchorEl, setAnchorEl] = useState(null);
    const [collapsed, setCollapsed] = useState(true);

    const toggleDrawer = () => {
        setCollapsed((prev) => {
            const next = !prev;
            if (onCollapseChange) onCollapseChange(next);
            return next;
        });
    };

//     const toggleCollapse = () => {
//     setCollapsed(!collapsed);
// };

    const currentSelection = () => {
        if (location.pathname === `/settings/user/${user?.id}`) return 'account';
        if (location.pathname.startsWith('/settings')) return 'settings';
        if (location.pathname.startsWith('/reports')) return 'reports';
        if (location.pathname === '/') return 'map';
        return null;
    };

    const handleAccount = () => {
        setAnchorEl(null);
        navigate(`/settings/user/${user.id}`);
    };

    const handleLogout = async () => {
        setAnchorEl(null);
        await fetch('/api/session', { method: 'DELETE' });
        nativePostMessage('logout');
        navigate('/login');
        dispatch(sessionActions.updateUser(null));
    };

    const handleSelection = (value, event) => {
        switch (value) {
            case 'map':
                navigate('/');
                break;
            case 'assetinfo':
                navigate('/assetinfo');
                break;
            case 'reports':
                navigate('/reports/combined');
                break;
            case 'settings':
                navigate('/settings/resellers');
                break;
            case 'account':
                setAnchorEl(event.currentTarget);
                break;
            case 'logout':
                handleLogout();
                break;
            default:
                break;
        }
    };

    // Reusable list item
    const renderItem = (key, icon, text, onClick, selected) => (
        <ListItem
            button
            onClick={onClick}
            selected={selected}
            sx={{
                cursor: 'pointer',
                flexDirection: collapsed ? 'column' : 'row',
                justifyContent: 'center',
                alignItems: 'center',
                py: collapsed ? 2 : 1,
                '&.Mui-selected': {
                    backgroundColor: (theme) => theme.palette.primary.dark,
                    color: (theme) => theme.palette.primary.contrastText,
                    '& .MuiListItemIcon-root': {
                        color: (theme) => theme.palette.primary.contrastText,
                    },
                },
            }}
        >
            <ListItemIcon
                sx={{
                    minWidth: 'auto',
                    mb: collapsed ? 0.5 : 0,
                    justifyContent: '',
                    color: 'white !important'
                }}
            >
                {icon}
            </ListItemIcon>
            <ListItemText
                primary={text}
                primaryTypographyProps={{
                    variant: collapsed ? 'caption' : 'body2',
                    align: 'center',
                }}
                sx={{
                    textAlign: collapsed ? 'center' : 'left',
                }}
            />
        </ListItem>
    );

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: collapsed ? collapsedWidth : drawerWidth,
                flexShrink: 0,
                transition: 'width 0.3s',
                '& .MuiDrawer-paper': {
                    width: collapsed ? collapsedWidth : drawerWidth,
                    boxSizing: 'border-box',
                    backgroundColor: (theme) => theme.palette.primary.main,
                    color: (theme) => theme.palette.primary.contrastText,
                    transition: 'width 0.3s',
                },
            }}
        >
            <Toolbar
                sx={{
                    display: 'flex',
                    justifyContent: collapsed ? 'center' : 'flex-end',
                }}
            >
                {collapsed ? (

                    <Typography variant="h5" sx={{ fontWeight: 'bold', margin: '1px' }}>
                        NF
                    </Typography>

                ) : (

                    <Typography variant="h5" noWrap component="div" sx={{ fontWeight: 'bold' , margin: '1px'}}>
                        NANOFLEET
                    </Typography>
                )}
                <IconButton onClick={toggleDrawer} sx={{ color: 'inherit' }}>
                    {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
                </IconButton>
            </Toolbar>

            <Divider />

            <List>
                {renderItem(
                    'map',
                    <Badge
                        color="error"
                        variant="dot"
                        overlap="circular"
                        invisible={socket !== false}
                    >
                        <MapIcon />
                    </Badge>,
                    t('mapTitle'),
                    () => handleSelection('map'),
                    currentSelection() === 'map'
                )}


                {!disableReports &&
                renderItem(
                    'assetinfo',
                    <InfoIcon />,
                    ('Asset info'),
                    () => handleSelection('assetinfo'),
                    currentSelection() === 'assetinfo'
                )}
                {renderItem(
                        'reports',
                        <DescriptionIcon />,
                        t('reportTitle'),
                        () => handleSelection('reports'),
                        currentSelection() === 'reports'
                    )}

                {renderItem(
                    'settings',
                    <SettingsIcon />,
                    t('adminTitle'),
                    () => handleSelection('settings'),
                    currentSelection() === 'settings'
                )}
            </List>

            <Box sx={{ mt: 'auto' }}>
                <Divider />
                <List>
                    {readonly
                        ? renderItem(
                            'logout',
                            <ExitToAppIcon />,
                            t('loginLogout'),
                            () => handleSelection('logout'),
                            false
                        )
                        : renderItem(
                            'account',
                            <PersonIcon />,
                            t('settingsUser'),
                            (e) => handleSelection('account', e),
                            currentSelection() === 'account'
                        )}
                </List>
            </Box>

            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
            >
                <MenuItem onClick={handleAccount}>
                    <Typography color="textPrimary">{t('settingsUser')}</Typography>
                </MenuItem>
                <MenuItem onClick={handleLogout}>
                    <Typography color="error">{t('loginLogout')}</Typography>
                </MenuItem>
            </Menu>
        </Drawer>
    );
};

export default SideMenu;
