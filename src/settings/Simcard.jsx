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
import { simcardsActions} from "../store/simcards.js";
import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../common/util/fetchOrThrow';
import SelectField from "../common/components/SelectField.jsx";


const Simcard = () => {
    const { classes } = useSettingsStyles();
    const dispatch = useDispatch();
    const t = useTranslation();

    const commonDeviceAttributes = useCommonDeviceAttributes(t);
    const groupAttributes = useGroupAttributes(t);

    const [item, setItem] = useState();


    const onItemSaved = useCatch(async () => {
        const response = await fetchOrThrow('/api/simcards');
        dispatch(simcardsActions.refresh(await response.json()));
    });

    const validate = () => item && item.phonenumber && item.iccid;


    return (

        <EditItemView
            endpoint="simcards"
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
                                    value={item.phonenumber || ''}
                                    onChange={(event) => setItem({ ...item, phonenumber: event.target.value })}
                                    label={('Simcard Number')}
                                />
                                <TextField
                                    value={item.iccid || ''}
                                    onChange={(event) => setItem({ ...item, iccid: event.target.value })}
                                    label={('Simcard ICCID')}
                                />
                                <SelectField
                                    value={item.networkproviderid}
                                    onChange={(event) => setItem({ ...item, networkproviderid: Number(event.target.value) })}
                                    endpoint="/api/networkproviders"
                                    label={('Network Provider')}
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
            </Paper>

        </EditItemView>
    );
};

export default Simcard;
