import { useParams } from 'react-router-dom';
import {
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Typography,
    Container,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LinkField from '../common/components/LinkField';
import { useTranslation } from '../common/components/LocalizationProvider';
import SettingsMenu from './components/SettingsMenu';

import PageLayout from '../common/components/PageLayout';
// import useFeatures from '../common/util/useFeatures';
import useSettingsStyles from './common/useSettingsStyles';

const ClientConnectionsPage = () => {
    const { classes } = useSettingsStyles();
    const t = useTranslation();

    const { id } = useParams();

    // const features = useFeatures();

    return (
        <PageLayout
            menu={<SettingsMenu />}
            breadcrumbs={['adminTitle', 'sharedConnections']}
        >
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
                                endpointAll="/api/devices?all=true"
                                endpointLinked={`/api/devices?clientId=${id}`}
                                baseId={id}
                                keyBase="clientId"
                                keyLink="deviceId"
                                titleGetter={(it) => `${it.name}. (${it.uniqueId})`}
                                label={t('sharedDevices')}
                            />
                        {/* )} */}

                    </AccordionDetails>
                </Accordion>
            </Container>
        </PageLayout>
    );
};

export default ClientConnectionsPage;
