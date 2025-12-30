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
import { formatNotificationTitle } from '../common/util/formatter';
import PageLayout from '../common/components/PageLayout';
import useFeatures from '../common/util/useFeatures';
import useSettingsStyles from './common/useSettingsStyles';

const DeviceConnectionsPage = () => {
  const { classes } = useSettingsStyles();
  const t = useTranslation();

  const { id } = useParams();

  const features = useFeatures();

  return (
    <PageLayout
      menu={<SettingsMenu />}
      breadcrumbs={['adminTitle', 'sharedDevice', 'sharedConnections']}
    >
      <Container maxWidth="xs" className={classes.container}>
        <Accordion defaultExpanded>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="subtitle1">
              {t('sharedConnections')}
            </Typography>
          </AccordionSummary>
          <AccordionDetails className={classes.details}>


              <LinkField
                  endpointAll={`/api/simcards`}
                  endpointLinked={`/api/simcards/query?deviceid=${id}`}
                  baseId={id}
                  keyBase="deviceId"
                  keyLink="simcardId"
                  titleGetter={(it) => `${it.phonenumber}`}
                  label={(' Simcard')}

              />
              <LinkField
                  endpointAll={`/api/assets`}
                  endpointLinked={`/api/assets/query?deviceId=${id}`}
                  baseId={id}
                  keyBase="assetId"
                  keyLink="deviceId"
                  titleGetter={(it) => `${it.name}`}
                  label={(' Asset')}

              />

          </AccordionDetails>
        </Accordion>
      </Container>
    </PageLayout>
  );
};

export default DeviceConnectionsPage;
