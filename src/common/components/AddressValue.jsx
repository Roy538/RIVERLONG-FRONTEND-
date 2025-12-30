
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from './LocalizationProvider';
import fetchOrThrow from '../util/fetchOrThrow';

const AddressValue = ({ latitude, longitude, originalAddress }) => {
    const t = useTranslation();
    const addressEnabled = useSelector((state) => state.session.server.geocoderEnabled);

    const [address, setAddress] = useState(originalAddress || 'fetching...');

    useEffect(() => {
        // If we already have an address use it
        if (originalAddress) {
            setAddress(originalAddress);
            return;
        }

        // If no originalAddress but we have coordinates and geocoder is enabled → fetch it silently
        if (addressEnabled && latitude != null && longitude != null) {
            const fetchAddress = async () => {
                try {
                    const query = new URLSearchParams({ latitude, longitude });
                    const response = await fetchOrThrow(`/api/server/geocode?${query.toString()}`);
                    const text = await response.text();
                    setAddress(text || 'Unknown location');
                } catch (error) {
                    setAddress('Location unavailable');
                }
            };

            fetchAddress();
        } else if (!addressEnabled) {
            setAddress('Geocoding disabled');
        }
    }, [latitude, longitude, originalAddress, addressEnabled]);

    // Always return the address — never a link
    return address || '—';
};

export default AddressValue;