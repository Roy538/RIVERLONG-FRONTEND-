import { useState } from 'react';
import {
    AppBar,
    Breadcrumbs,
    Divider,
    Drawer,
    IconButton,
    Toolbar,
    Typography,
    useMediaQuery,
    useTheme,
    // Add Paper import
    Paper,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import MenuIcon from '@mui/icons-material/Menu';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from './LocalizationProvider';
import BackIcon from './BackIcon';
import SideMenu from './SideMenu'; // Your new sidebar component


const NEW_SIDEBAR_WIDTH = 240;

const useStyles = makeStyles()((theme, { miniVariant }) => ({
    root: {
        height: '100%',
        display: 'flex',
        [theme.breakpoints.down('md')]: {
            flexDirection: 'column',
        },
    },

    desktopDrawer: {
        width: miniVariant ? `calc(${theme.spacing(8)} + 1px)` : theme.dimensions.drawerWidthDesktop,
        transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
        }),
        '@media print': {
            display: 'none',
        },
    },
    mobileDrawer: {
        width: theme.dimensions.drawerWidthTablet,
        '@media print': {
            display: 'none',
        },
    },
    mobileToolbar: {
        zIndex: 1,
        '@media print': {
            display: 'none',
        },
    },
    content: {
        flexGrow: 1,
        alignItems: 'stretch',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',

        // Apply the margin only on desktop
        [theme.breakpoints.up('md')]: {

            transition: theme.transitions.create('margin', {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
            }),
        },
    },

    secondaryMenuContainer: {

        width: miniVariant ? `calc(${theme.spacing(8)} + 1px)` : theme.dimensions.drawerWidthDesktop, // Maintain old width
        flexShrink: 0,
        height: '100%',
        backgroundColor: theme.palette.background.paper, // Typical paper background
        borderRight: `1px solid ${theme.palette.divider}`, // Separator line
        display: 'flex',
        flexDirection: 'column',
        margin: '10px',

    },
}));

const PageTitle = ({ breadcrumbs }) => {
    const theme = useTheme();
    const t = useTranslation();
    const desktop = useMediaQuery(theme.breakpoints.up('md'));

    if (desktop) {
        return (
            <Typography variant="h6" noWrap>{t(breadcrumbs[0])}</Typography>
        );
    }
    return (
        <Breadcrumbs>
            {breadcrumbs.slice(0, -1).map((breadcrumb) => (
                <Typography variant="h6" color="inherit" key={breadcrumb}>{t(breadcrumb)}</Typography>
            ))}
            <Typography variant="h6" color="textPrimary">{t(breadcrumbs[breadcrumbs.length - 1])}</Typography>
        </Breadcrumbs>
    );
};

const PageLayout = ({ menu, breadcrumbs, children }) => {
    const [miniVariant, setMiniVariant] = useState(false);
    const { classes } = useStyles({ miniVariant });
    const theme = useTheme();
    const navigate = useNavigate();

    const desktop = useMediaQuery(theme.breakpoints.up('md'));

    const [openDrawer, setOpenDrawer] = useState(false);

    const toggleDrawer = () => setMiniVariant(!miniVariant);

    return (
        <div className={classes.root}>

            {desktop && <SideMenu />}

            <div className={classes.content}>
                {desktop ? (
                    <div style={{ display: 'flex', flexGrow: 1 }}>

                        <Paper
                            className={classes.secondaryMenuContainer}
                        >
                            <Toolbar>
                                {!miniVariant && (
                                    <>
                                        <IconButton color="inherit" edge="start" sx={{ mr: 2 }} onClick={() => navigate("/")}>
                                            <BackIcon />
                                        </IconButton>
                                        <PageTitle breadcrumbs={breadcrumbs} />
                                    </>
                                )}
                                {/*<IconButton color="inherit" edge="start" sx={{ ml: miniVariant ? -2 : 'auto' }} onClick={toggleDrawer}>*/}
                                {/*    {(miniVariant !== (theme.direction === 'rtl')) ? <ChevronRightIcon /> : <ChevronLeftIcon />}*/}
                                {/*</IconButton>*/}
                            </Toolbar>
                            <Divider />
                            {menu}
                        </Paper>

                        {/* Main Children Area */}
                        <div style={{ flexGrow: 1 }}>
                            {children}
                        </div>
                    </div>
                ) : (

                    <>
                        <Drawer
                            variant="temporary"
                            open={openDrawer}
                            onClose={() => setOpenDrawer(false)}
                            classes={{ paper: classes.mobileDrawer }}
                        >
                            {menu}
                        </Drawer>

                        <AppBar className={classes.mobileToolbar} position="static" color="inherit">
                            <Toolbar>
                                <IconButton color="inherit" edge="start" sx={{ mr: 2 }} onClick={() => setOpenDrawer(true)}>
                                    <MenuIcon />
                                </IconButton>
                                <PageTitle breadcrumbs={breadcrumbs} />
                            </Toolbar>
                        </AppBar>

                        <div style={{ flexGrow: 1 }}>
                            {children}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
};

export default PageLayout;