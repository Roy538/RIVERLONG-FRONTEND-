import { useState,useEffect } from 'react';
import { useDispatch } from 'react-redux';
import TextField from '@mui/material/TextField';

import {
  Accordion, AccordionSummary, AccordionDetails, Typography, Paper,
  Table, TableHead, TableRow, TableCell, TableBody,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import EditItemView from './components/EditItemView';
import EditAttributesAccordion from './components/EditAttributesAccordion';
import { useTranslation } from '../common/components/LocalizationProvider';
import SettingsMenu from './components/SettingsMenu';
import useCommonDeviceAttributes from '../common/attributes/useCommonDeviceAttributes';
import useGroupAttributes from '../common/attributes/useGroupAttributes';
import { useCatch } from '../reactHelper';
import { subresellersActions } from '../store';
import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../common/util/fetchOrThrow';
import CollectionFab from './components/CollectionFab';

const SubresellerPage = () => {
    const { classes } = useSettingsStyles();
    const dispatch = useDispatch();
    const t = useTranslation();

    const commonDeviceAttributes = useCommonDeviceAttributes(t);
    const groupAttributes = useGroupAttributes(t);

    const [item, setItem] = useState();
    const [clients, setClient] = useState([]);

    const onItemSaved = useCatch(async () => {
        const response = await fetchOrThrow('/api/subresellers');
        dispatch(subresellersActions.refresh(await response.json()));
      });

    const validate = () => item && item.name;

    
    return (
        <EditItemView
              endpoint="subresellers"
              item={item}
              setItem={setItem}
              validate={validate}
              onItemSaved={onItemSaved}
              menu={<SettingsMenu />}
              breadcrumbs={['adminTitle',]}
            >

            {item && (
                    <>
                    <Accordion defaultExpanded>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="subtitle1">
                            {t('sharedRequired')}
                        </Typography>
                        </AccordionSummary>
                        <AccordionDetails className={classes.details}>
                        <TextField
                            value={item.name || ''}
                            onChange={(event) => setItem({ ...item, name: event.target.value })}
                            label={t('sharedName')}
                        />
                        </AccordionDetails>
                    </Accordion>
                    
                    <EditAttributesAccordion
                        attributes={item.attributes}
                        setAttributes={(attributes) => setItem({ ...item, attributes })}
                        definitions={{ ...commonDeviceAttributes, ...groupAttributes }}
                    />

                    </>
                )}    
        </EditItemView>

    )

}
export default SubresellerPage;