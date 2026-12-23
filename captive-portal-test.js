// Minimal trigger test: no probing. If this notification appears on
// reconnect, network-changed DOES fire and the probe logic is at fault.
// If it never appears, the plugin/trigger layer is at fault.
var now = new Date().toISOString();
console.log("network-changed fired at " + now + " runtime=" + $loon);
$persistentStore.write(now, "captive-portal-trigger-test-last");
$notification.post("WiFi验证页提醒·触发测试", "network-changed 已触发", now);
$done();
