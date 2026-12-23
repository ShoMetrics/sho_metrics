import assert from "node:assert/strict";
import childProcess from "node:child_process";
import { createRequire } from "node:module";
import os from "node:os";
import { afterEach, test, vi } from "vitest";
import type { Systeminformation } from "systeminformation";
import { buildNetworkStatsQuery } from "./node-system-network";

interface UpstreamUtilModule {
    powerShell(command: string): Promise<string>;
}

interface UpstreamNetworkModule {
    networkInterfaces(): Promise<Systeminformation.NetworkInterfacesData[]>;
    networkStats(query: string): Promise<Systeminformation.NetworkStatsData[]>;
}

const requireFromTest = createRequire(import.meta.url);

// These names become identical when systeminformation strips spaces from the query.
const adapters = [
    { name: "Ethernet 2", description: "First Adapter", mac: "02:00:00:00:00:01", receivedBytes: 1000, sentBytes: 2000 },
    { name: "Ethernet2", description: "Second Adapter", mac: "02:00:00:00:00:02", receivedBytes: 3000, sentBytes: 4000 },
];

afterEach(() => {
    vi.restoreAllMocks();
});

// Other tests replace networkStats, so only this one fails if an upgrade stops accepting MAC queries.
test("systeminformation resolves Windows MAC queries to the enumerated interface names", async () => {
    const network = loadWindowsNetworkModule();
    const interfaces = await network.networkInterfaces();

    const stats = await network.networkStats(buildNetworkStatsQuery(interfaces, "win32"));

    assert.deepEqual(
        stats.map(({ iface, rx_bytes, tx_bytes }) => ({ iface, rx_bytes, tx_bytes })),
        adapters.map(({ name, receivedBytes, sentBytes }) => ({
            iface: name,
            rx_bytes: receivedBytes,
            tx_bytes: sentBytes,
        })),
    );
});

function loadWindowsNetworkModule(): UpstreamNetworkModule {
    // Load util before overriding the platform so its shared module instance keeps the host platform.
    const util = requireFromTest("systeminformation/lib/util.js") as UpstreamUtilModule;
    vi.spyOn(util, "powerShell").mockImplementation(async command => buildPowerShellOutput(command));
    vi.spyOn(childProcess, "execSync").mockReturnValue("");
    vi.spyOn(os, "networkInterfaces").mockImplementation(buildOperatingSystemInterfaces);

    const modulePath = requireFromTest.resolve("systeminformation/lib/network.js");
    const cachedModule = requireFromTest.cache[modulePath];
    const hostPlatform = process.platform;
    delete requireFromTest.cache[modulePath];
    Object.defineProperty(process, "platform", { value: "win32" });
    try {
        return requireFromTest(modulePath) as UpstreamNetworkModule;
    } finally {
        Object.defineProperty(process, "platform", { value: hostPlatform });
        delete requireFromTest.cache[modulePath];
        if (cachedModule) {
            requireFromTest.cache[modulePath] = cachedModule;
        }
    }
}

function buildOperatingSystemInterfaces(): NodeJS.Dict<os.NetworkInterfaceInfo[]> {
    return Object.fromEntries(adapters.map(({ name, mac }, adapterIndex) => {
        const address = `192.0.2.${adapterIndex + 1}`;
        return [name, [{
            address,
            netmask: "255.255.255.0",
            family: "IPv4",
            mac,
            internal: false,
            cidr: `${address}/24`,
        }]];
    }));
}

function buildPowerShellOutput(command: string): string {
    if (command.includes("Get-NetAdapterStatistics")) {
        return adapters.map(adapter => [
            `Name : ${adapter.name}`,
            `InterfaceDescription : ${adapter.description}`,
            `ReceivedBytes : ${adapter.receivedBytes}`,
            `SentBytes : ${adapter.sentBytes}`,
        ].join("\r\n")).join("\r\n\r\n");
    }
    if (command.includes("Win32_NetworkAdapter")) {
        return adapters.map(adapter => [
            `Name : ${adapter.description}`,
            `NetConnectionID : ${adapter.name}`,
            `MACAddress : ${adapter.mac}`,
            "NetEnabled : TRUE",
            "NetConnectionStatus : 2",
        ].join("\r\n")).join("\r\n\r\n");
    }
    throw new Error(`Unexpected PowerShell command: ${command}`);
}
