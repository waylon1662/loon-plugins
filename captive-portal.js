// Captive portal detector v3: probe own portal (DIRECT, not gateway-whitelisted)
const probe = "http://aurorlab.com/";
const key = "captive-portal-last";
function notify(url){
  const now=Date.now(); const last=parseInt($persistentStore.read(key)||"0");
  if(now-last<120000){$done();return;}
  $persistentStore.write(String(now),key);
  $notification.post("WiFi 需要验证","点开完成认证",url,url);
  $done();
}
$httpClient.get({url:probe,timeout:4000,node:"DIRECT","auto-redirect":false},function(err,resp,data){
  if(!err&&resp){
    const loc=(resp.headers&&(resp.headers.Location||resp.headers.location))||"";
    if(loc && loc.indexOf("aurorlab.com")===-1){ notify(loc); return; }
    $done(); return;
  }
  $done();
});
