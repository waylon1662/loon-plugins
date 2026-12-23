// Captive portal detector v2: on network change, probe generate_204 DIRECT
// (node:"DIRECT" so the probe itself hits the portal instead of a proxy).
// Domestic probe first: gstatic direct is often unreachable in CN and would
// false-alarm. Only notify on an actual redirect / non-204 interception;
// pure errors (dead network, cellular switch) stay silent.
const probe1 = "http://connect.rom.miui.com/generate_204";
const probe2 = "http://captive.apple.com/hotspot-detect.html";
const key = "captive-portal-last";

function notify(url) {
  const now = Date.now();
  const last = parseInt($persistentStore.read(key) || "0");
  if (now - last < 120000) { $done(); return; }
  $persistentStore.write(String(now), key);
  $notification.post("WiFi 需要验证", "点开完成认证", url, url);
  $done();
}

function locOf(resp) {
  if (!resp || !resp.headers) return "";
  return resp.headers["Location"] || resp.headers["location"] || "";
}

$httpClient.get({url: probe1, timeout: 4000, node: "DIRECT", "auto-redirect": false}, function(err, resp, data){
  if (!err && resp) {
    if (resp.status === 204) { $done(); return; }
    notify(locOf(resp) || probe1);
    return;
  }
  // Probe1 errored (could be portal dropping packets, or just no network).
  // Confirm with Apple's captive check before deciding.
  $httpClient.get({url: probe2, timeout: 4000, node: "DIRECT", "auto-redirect": false}, function(err2, resp2, data2){
    if (!err2 && resp2) {
      if (resp2.status === 200 && String(data2 || "").indexOf("Success") !== -1) { $done(); return; }
      notify(locOf(resp2) || probe2);
      return;
    }
    console.log("captive-portal: both probes errored, staying silent");
    $done();
  });
});
