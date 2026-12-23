const probes=["http://www.ctrip.com/","http://neverssl.com/"];
const key="captive-portal-last";
function notify(url){
  const now=Date.now(); const last=parseInt($persistentStore.read(key)||"0");
  if(now-last<120000){$done();return;}
  $persistentStore.write(String(now),key);
  $notification.post("当前 WiFi 需要验证","点击通知前往验证","",{openUrl:url});
  $done();
}
function extract(res,body){
  const h=(res&&res.headers)||{}; const loc=h.Location||h.location;
  if(loc) return loc;
  const m=String(body||"").match(/location\.href\s*=\s*['"]([^'"]+)['"]/i);
  return m?m[1]:null;
}
function tryProbe(i){
  if(i>=probes.length){$done();return;}
  $httpClient.get({url:probes[i],node:"DIRECT","auto-redirect":false,"auto-cookie":false,timeout:8000},function(err,res,body){
    if(!err&&res){
      const url=extract(res,body);
      console.log(probes[i]+" status="+res.status+" url="+url);
      if(url && url.indexOf("ctrip.com")===-1 && url.indexOf("neverssl.com")===-1){notify(url);return;}
      if(res.status>=200&&res.status<400){$done();return;}
    }
    tryProbe(i+1);
  });
}
setTimeout(()=>tryProbe(0),2000);
