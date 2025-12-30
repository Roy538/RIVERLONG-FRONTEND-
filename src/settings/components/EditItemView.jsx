import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
    Container, Button, Accordion, AccordionSummary, AccordionDetails,
    Skeleton, Typography, TextField,
} from '@mui/material';
import { useCatch, useEffectAsync } from '../../reactHelper';
import { useTranslation } from '../../common/components/LocalizationProvider';
import PageLayout from '../../common/components/PageLayout';
import useSettingsStyles from '../common/useSettingsStyles';
import fetchOrThrow from '../../common/util/fetchOrThrow';

const EditItemView = ({
                          children, endpoint, item, setItem, defaultItem, validate, onItemSaved, menu, breadcrumbs, showFooter = true,
                      }) => {
    const navigate = useNavigate();
    const { classes } = useSettingsStyles();
    const t = useTranslation();
    const { id } = useParams();
    const location = useLocation();

    const query = new URLSearchParams(location.search);

    // Determine accesslevelid and levelid from query params
    let accesslevelid = null;
    let levelid = null;

    if (query.has('resellerId')) {
        accesslevelid = 1;
        levelid = query.get('resellerId');
    } else if (query.has('subresellerId')) {
        accesslevelid = 2;
        levelid = query.get('subresellerId');
    } else if (query.has('clientId')) {
        accesslevelid = 3;
        levelid = query.get('clientId');
    }

    const isNew = !id || id === 'new';

    // Load item when editing
    useEffectAsync(async () => {
        if (!item) {
            if (id && id !== 'new') {
                const response = await fetchOrThrow(`/api/${endpoint}/${id}`);
                setItem(await response.json());
            } else {
                setItem(defaultItem || {});
            }
        }
    }, [id, item, defaultItem]);

    // Save handler
    const handleSave = useCatch(async () => {
        let url;
        const method = isNew ? 'POST' : 'PUT';

        // USERS
        if (endpoint === 'users') {
            if (isNew) {
                if (!accesslevelid || !levelid) {
                    throw new Error('You can only create a user under reseller, subreseller, or client');
                }
                url = `/api/users/create/${accesslevelid}/${levelid}`;
            } else {
                if (!id) {
                    throw new Error('User ID is required to update a user');
                }
                url = `/api/users/${id}`;
            }
        }

        // DEVICES
        else if (endpoint === 'devices') {
            const clientId = query.get('clientId');
            url = isNew && clientId ? `/api/devices/create/${clientId}` : `/api/devices${id ? `/${id}` : ''}`;
        }

        // SUBRESELLERS
        else if (endpoint === 'subresellers') {
            const resellerId = query.get('resellerId');
            url = isNew && resellerId
                ? `/api/subresellers/create/${resellerId}`
                : `/api/subresellers${isNew ? '/create' : `/update/${id}`}`;
        }

        // CLIENTS
        else if (endpoint === 'clients') {
            const subresellerId = query.get('subresellerId');
            url = isNew && subresellerId
                ? `/api/clients/create/${subresellerId}`
                : `/api/clients${isNew ? '/create' : `/update/${id}`}`;
        }

        // SIMCARDS
        else if (endpoint === 'simcards') {
            const resellerId = query.get('resellerId');
            url = isNew && resellerId
                ? `/api/simcards/create/${resellerId}`
                : `/api/simcards${isNew ? '/create' : `/update/${id}`}`;
        }

        // GROUPS & ASSETS
        else if (endpoint === 'groups' || endpoint === 'assets') {
            const clientId = query.get('clientId');
            url = isNew && clientId
                ? `/api/${endpoint}/create/${clientId}`
                : `/api/${endpoint}${isNew ? '' : `/${id}`}`;
        }

        // Generic fallback
        else {
            url = `/api/${endpoint}${isNew ? '/create' : `/update/${id}`}`;
        }

        const response = await fetchOrThrow(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item),
        });

        if (onItemSaved) {
            onItemSaved(await response.json());
        }

        navigate(-1);
    });

    return (
        <PageLayout menu={menu} breadcrumbs={breadcrumbs}>
            <Container maxWidth="md" className={classes.container}>
                {item ? (
                    children
                ) : (
                    <Accordion defaultExpanded>
                        <AccordionSummary>
                            <Typography variant="subtitle1">
                                <Skeleton width="10em" />
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            {[...Array(3)].map((_, i) => (
                                <Skeleton key={i} width="100%">
                                    <TextField />
                                </Skeleton>
                            ))}
                        </AccordionDetails>
                    </Accordion>
                )}

                {showFooter && (
                    <div className={classes.buttons}>
                        <Button
                            color="primary"
                            variant="outlined"
                            onClick={() => navigate(-1)}
                            disabled={!item}
                        >
                            {t('sharedCancel')}
                        </Button>

                        <Button
                            color="primary"
                            variant="contained"
                            onClick={handleSave}
                            disabled={!item || !validate()}
                        >
                            {t('sharedSave')}
                        </Button>
                    </div>
                )}
            </Container>
        </PageLayout>
    );
};

export default EditItemView;