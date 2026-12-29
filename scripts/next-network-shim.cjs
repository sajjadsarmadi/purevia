// Environment-only workaround for sandboxes where libuv cannot enumerate interfaces.
// Do not use this shim as an application security control or in production.
const os = require("node:os");
os.networkInterfaces = () => ({
  lo: [{ address: "127.0.0.1", netmask: "255.0.0.0", family: "IPv4", mac: "00:00:00:00:00:00", internal: true, cidr: "127.0.0.1/8" }]
});
