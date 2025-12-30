import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import TextField from '@mui/material/TextField';
import {
    Accordion, AccordionSummary, AccordionDetails, Typography,
    Table, TableHead, TableRow, TableCell, TableBody, Paper,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import EditItemView from './components/EditItemView';
import EditAttributesAccordion from './components/EditAttributesAccordion';
import { useTranslation } from '../common/components/LocalizationProvider';
import SettingsMenu from './components/SettingsMenu';
import useCommonDeviceAttributes from '../common/attributes/useCommonDeviceAttributes';
import useGroupAttributes from '../common/attributes/useGroupAttributes';
import { useCatch } from '../reactHelper';
import { assetsActions} from "../store/assets.js";
import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../common/util/fetchOrThrow';
import SelectField from "../common/components/SelectField.jsx";
import LinkField from "../common/components/LinkField.jsx";


const Asset = () => {
    const { classes } = useSettingsStyles();
    const dispatch = useDispatch();
    const t = useTranslation();

    const commonDeviceAttributes = useCommonDeviceAttributes(t);
    const groupAttributes = useGroupAttributes(t);

    const [item, setItem] = useState();


    const onItemSaved = useCatch(async () => {
        const response = await fetchOrThrow('/api/assets');
        dispatch(assetsActions.refresh(await response.json()));
    });

    const validate = () => item && item.name;


    return (

        <EditItemView
            endpoint="assets"
            item={item}
            setItem={setItem}
            validate={validate}
            onItemSaved={onItemSaved}
            menu={<SettingsMenu />}
            breadcrumbs={['adminTitle']}
            maxWidth="md"
        >
            <Paper sx={{ p: 2, m: 2, boxShadow: 3 }}>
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
                                <SelectField
                                    value={item.assettypeid || ''}
                                    onChange={(event) => setItem({ ...item, assettypeid: Number(event.target.value) })}
                                    endpoint="/api/assettypes"
                                    label={('Asset Type')}
                                />

                            </AccordionDetails>

                        </Accordion>


                    </>

                )}
            </Paper>

        </EditItemView>
    );
};

export default Asset;
