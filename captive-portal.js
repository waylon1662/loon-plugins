// Captive portal detector: on network change, probe a generate_204 URL.
// If redirected / non-204, notify with tap-to-open portal URL.
const probe = "http://connectivitycheck.gstatic.com/generate_204";
const key = "captive-portal-last";
$httpClient.get({url: probe, timeout: 5000, "auto-redirect": false}, function(err, resp, data){
  if (!err && resp && resp.status === 204) { $done(); return; }
  let loc = "";
  if (resp && resp.headers) {
    loc = resp.headers["Location"] || resp.headers["location"] || "";
  }
  const now = Date.now();
  const last = parseInt($persistentStore.read(key) || "0");
  if (now - last < 60000) { $done(); return; }
  $persistentStore.write(String(now), key);
  const url = loc || probe;
  $notification.post("WiFi 需要验证", "点开完成认证", url, url);
  $done();
});
