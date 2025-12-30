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
import { devicetypesActions} from "../store/devicetypes.js";
import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../common/util/fetchOrThrow';


const DeviceType = () => {
    const { classes } = useSettingsStyles();
    const dispatch = useDispatch();
    const t = useTranslation();

    const commonDeviceAttributes = useCommonDeviceAttributes(t);
    const groupAttributes = useGroupAttributes(t);

    const [item, setItem] = useState();


    const onItemSaved = useCatch(async () => {
        const response = await fetchOrThrow('/api/devicetypes');
        dispatch(devicetypesActions.refresh(await response.json()));
    });

    const validate = () => item && item.model;


    return (

        <EditItemView
            endpoint="devicetypes"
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
                                    value={item.model || ''}
                                    onChange={(event) => setItem({ ...item, model: event.target.value })}
                                    label={('Model')}
                                />
                                <TextField
                                    value={item.manufacturer || ''}
                                    onChange={(event) => setItem({ ...item, manufacturer: event.target.value })}
                                    label={('Manufacturer')}
                                />
                                <TextField
                                    value={item.deviceclass || ''}
                                    onChange={(event) => setItem({ ...item, deviceclass: event.target.value })}
                                    label={('Device Class')}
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

export default DeviceType;
