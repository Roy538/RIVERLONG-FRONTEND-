import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import dayjs from 'dayjs';

export default (keyword, filter, filterSort, filterMap, positions, setFilteredDevices, setFilteredPositions) => {

    const groups = useSelector((state) => state.groups.items);
    const devices = useSelector((state) => state.devices.items);

    // Only one filter: filter.client
    const [clientDeviceIds, setClientDeviceIds] = useState(null);

    // FETCH client devices
    useEffect(() => {
        if (!filter.client) {
            setClientDeviceIds(null);
            return;
        }

        fetch(`/api/devices?clientId=${filter.client}`)
            .then((res) => res.json())
            .then((data) => setClientDeviceIds(data.map((d) => d.id)))
            .catch(() => setClientDeviceIds([]));

    }, [filter.client]);

    useEffect(() => {
        const deviceGroups = (device) => {
            const groupIds = [];
            let { groupId } = device;
            while (groupId) {
                groupIds.push(groupId);
                groupId = groups[groupId]?.groupId || 0;
            }
            return groupIds;
        };

        const filtered = Object.values(devices)
            .filter((device) => !filter.statuses.length || filter.statuses.includes(device.status))
            .filter((device) => !filter.groups.length || deviceGroups(device).includes(filter.groups))
            .filter((device) => {
                if (clientDeviceIds === null) return true;
                return clientDeviceIds.includes(device.id);
            })
            .filter((device) => {
                const q = keyword.toLowerCase();
                return [device.name, device.uniqueId, device.phone, device.model, device.contact]
                    .some((s) => s?.toLowerCase().includes(q));
            });

        if (filterSort === "name") {
            filtered.sort((a, b) => a.name.localeCompare(b.name));
        }
        if (filterSort === "lastUpdate") {
            filtered.sort((a, b) => {
                const t1 = a.lastUpdate ? dayjs(a.lastUpdate).valueOf() : 0;
                const t2 = b.lastUpdate ? dayjs(b.lastUpdate).valueOf() : 0;
                return t2 - t1;
            });
        }

        setFilteredDevices(filtered);
        setFilteredPositions(
            filterMap
                ? filtered.map((d) => positions[d.id]).filter(Boolean)
                : Object.values(positions)
        );

    }, [keyword, filter, filterSort, filterMap, devices, positions, clientDeviceIds]);
};
