import { useMediaQuery, Paper, Typography, Box } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useTheme } from '@mui/material/styles';
import LogoImage from './LogoImage';




const useStyles = makeStyles()((theme) => ({
    root: {
        display: 'flex',
        height: '100vh',
        background: '#f8f9fa',
    },
    sidebar: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        background: `url('https://riverlong.com/wp-content/uploads/2021/10/Asset-tracking-service.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        position: 'relative',
        width: '45%',
        [theme.breakpoints.down('md')]: {
            width: '45%',
        },
        [theme.breakpoints.down('sm')]: {
            display: 'none',
        },
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(30, 61, 89, 0.6)', // Riverlong's primary blue
        zIndex: 1,
    },
    sidebarContent: {
        textAlign: 'center',
        color: '#ffffff',
        padding: theme.spacing(8, 4),
        maxWidth: '80%',
        position: 'relative',
        zIndex: 2,
        '& > *': {
            maxWidth: '100%',
        },
    },
    logo: {
        marginBottom: theme.spacing(6),
    },
    title: {
        fontSize: '2.8rem',
        fontWeight: 700,
        marginBottom: theme.spacing(2),
        textShadow: '2px 2px 4px rgba(30, 61, 89, 0.3)',
        lineHeight: 1.2,
        letterSpacing: '-0.5px',
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    },
    subtitle: {
        fontSize: '1.3rem',
        opacity: 0.95,
        marginBottom: theme.spacing(4),
        lineHeight: 1.6,
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
        fontWeight: 400,
    },
    paper: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1,
        background: '#ffffff',
        boxShadow: 'none',
        [theme.breakpoints.up('lg')]: {
            padding: theme.spacing(0, 8),
        },
    },
    form: {
        maxWidth: theme.spacing(52),
        padding: theme.spacing(5),
        width: '100%',
        background: '#ffffff',
    },
    welcomeText: {
        marginBottom: theme.spacing(4),
        textAlign: 'center',
        color: '#1e3d59', // Riverlong's primary blue
    },
}));

const LoginLayout = ({ children }) => {
    const { classes } = useStyles();
    const theme = useTheme();
    const isLargeScreen = useMediaQuery(theme.breakpoints.up('sm'));
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    return (
        <main className={classes.root}>
            {!isMobile && (
                <div className={classes.sidebar}>
                    <div className={classes.overlay} />
                    <div className={classes.sidebarContent}>
                        {/*<LogoImage className={classes.logo} color="#ffffff" />*/}
                        {isLargeScreen && (
                            <>
                                <Typography variant="h4" className={classes.title}>
                                    Welcome to Nanofleet
                                </Typography>
                                <Typography variant="body1" className={classes.subtitle}>
                                    Leading wolrdwide telematic solutions provider.
                                </Typography>
                            </>
                        )}
                    </div>
                </div>
            )}
            <Paper className={classes.paper}>
                <Box className={classes.form}>
                    <div className={classes.welcomeText}>
                        <Typography variant="h5" color="primary" gutterBottom fontWeight={600}>
                            Sign in to your account
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Enter your credentials to access your account
                        </Typography>
                    </div>
                    {children}
                </Box>
            </Paper>
        </main>
    );
};

export default LoginLayout;
