const probes=["http://www.ctrip.com/","http://aurorlab.com/"];
const key="captive-portal-last";
function notify(url){
  const now=Date.now(); const last=parseInt($persistentStore.read(key)||"0");
  if(now-last<120000){$done();return;}
  $persistentStore.write(String(now),key);
  $notification.post("当前 WiFi 需要验证","点击通知前往验证",url,url);
  $done();
}
function tryProbe(i){
  if(i>=probes.length){$done();return;}
  $httpClient.get({url:probes[i],timeout:10000,node:"DIRECT","auto-redirect":false},function(err,resp,data){
    if(!err&&resp){
      const loc=(resp.headers&&(resp.headers.Location||resp.headers.location))||"";
      if(loc && loc.indexOf("ctrip.com")===-1 && loc.indexOf("aurorlab.com")===-1){ notify(loc); return; }
      if(resp.status>=200&&resp.status<400){$done();return;}
    }
    tryProbe(i+1);
  });
}
tryProbe(0);
