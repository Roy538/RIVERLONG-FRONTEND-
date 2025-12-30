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
import useFeatures from '../common/util/useFeatures';
import useSettingsStyles from './common/useSettingsStyles';

const ResellerConnectionsPage = () => {
    const { classes } = useSettingsStyles();
    const t = useTranslation();

    const { id } = useParams();

    const features = useFeatures();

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


                        {!features.disableDrivers && (
                            <LinkField
                                endpointAll="/api/subresellers?all=true"
                                endpointLinked={`/api/subresellers/query?resellerId=${id}`}
                                baseId={id}
                                keyBase="resellerId"
                                keyLink="subresellerId"
                                titleGetter={(it) => `${it.name}`}
                                label={t('settingsSubresellers')}
                            />
                        )}

                    </AccordionDetails>
                </Accordion>
            </Container>
        </PageLayout>
    );
};

export default ResellerConnectionsPage;
