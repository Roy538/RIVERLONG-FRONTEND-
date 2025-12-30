import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import TextField from '@mui/material/TextField';
import {
    Accordion, AccordionSummary, AccordionDetails, Typography, Table, TableHead, TableRow, TableCell, TableBody, Paper,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import EditItemView from './components/EditItemView';
import EditAttributesAccordion from './components/EditAttributesAccordion';
import SelectField from '../common/components/SelectField';
import { useTranslation } from '../common/components/LocalizationProvider';
import SettingsMenu from './components/SettingsMenu';
import useCommonDeviceAttributes from '../common/attributes/useCommonDeviceAttributes';
import useGroupAttributes from '../common/attributes/useGroupAttributes';
import { useCatch } from '../reactHelper';
import { groupsActions } from '../store';
import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../common/util/fetchOrThrow';

const GroupPage = () => {
    const { classes } = useSettingsStyles();
    const dispatch = useDispatch();
    const t = useTranslation();

    const commonDeviceAttributes = useCommonDeviceAttributes(t);
    const groupAttributes = useGroupAttributes(t);

    const [item, setItem] = useState();
    const [drivers, setDrivers] = useState([]);

    const onItemSaved = useCatch(async () => {
        const response = await fetchOrThrow('/api/groups');
        dispatch(groupsActions.refresh(await response.json()));
    });

    const validate = () => item && item.name;

    // Fetch drivers when group item changes
    useEffect(() => {
        const fetchDrivers = async () => {
            if (item?.id) {
                try {
                    const response = await fetchOrThrow(`/api/devices?groupId=${item.id}`);
                    const data = await response.json();
                    setDrivers(data);
                } catch (err) {
                    console.error('Failed to fetch devices', err);
                    setDrivers([]);
                }
            }
        };
        fetchDrivers();
    }, [item]);

    return (
        <EditItemView
            endpoint="groups"
            item={item}
            setItem={setItem}
            validate={validate}
            onItemSaved={onItemSaved}
            menu={<SettingsMenu />}
            breadcrumbs={['adminTitle', 'groupDialog']}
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
                    <Accordion>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="subtitle1">
                                {t('sharedExtra')}
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails className={classes.details}>
                            <SelectField
                                value={item.groupId}
                                onChange={(event) => setItem({ ...item, groupId: Number(event.target.value) })}
                                endpoint="/api/groups"
                                label={t('groupParent')}
                            />
                        </AccordionDetails>
                    </Accordion>
                    <EditAttributesAccordion
                        attributes={item.attributes}
                        setAttributes={(attributes) => setItem({ ...item, attributes })}
                        definitions={{ ...commonDeviceAttributes, ...groupAttributes }}
                    />

                    {/* Drivers Table */}

                </>
            )}
        </EditItemView>
    );
};

export default GroupPage;
