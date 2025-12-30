import 'react';
import { Box } from '@mui/material';


const StatusChip = ({ status, size = 'medium', showLabel = true }) => {


    const getStatusConfig = (status) => {
        switch (status) {
            case 'online':
                return {
                    color: '#4caf50',
                    backgroundColor: '#e8f5e9',
                    label:  'Online',
                    dotPulse: true,
                };
            case 'offline':
                return {
                    color: '#f44336',
                    backgroundColor: '#ffebee',
                    label:  'Offline',
                    dotPulse: false,
                };
            case 'unknown':
            default:
                return {
                    color: '#ff9800',
                    backgroundColor: '#fff3e0',
                    label:  'Unknown',
                    dotPulse: false,
                };
        }
    };

    const config = getStatusConfig(status);

    return (
        <Box
            sx={{
                display: 'inline-flex',
                alignItems: 'center',     // ← this is the key
                justifyContent: 'center',
                gap: size === 'small' ? 0.5 : 0.8,
                color: config.color,
                px: size === 'small' ? 1 : 1.5,
                py: size === 'small' ? 0.4 : 0.6,
                borderRadius: '12px',
                height: size === 'small' ? '18px' : '22px',
                minWidth: size === 'small' ? '64px' : '84px',

            }}
        >
            {/* Pulsing dot for online */}
            {config.dotPulse && (
                <Box
                    sx={{
                        width: size === 'small' ? 7 : 9,
                        height: size === 'small' ? 7 : 9,
                        borderRadius: '50%',
                        backgroundColor: config.color,

                    }}
                />
            )}

            {/* Static dot for offline/unknown */}
            {!config.dotPulse && (
                <Box
                    sx={{
                        width: size === 'small' ? 7 : 9,
                        height: size === 'small' ? 7 : 9,
                        borderRadius: '50%',
                        backgroundColor: config.color,
                    }}
                />
            )}

            {/* Label */}
            {showLabel && <span>{config.label}</span>}
        </Box>
    );
};


export default StatusChip;