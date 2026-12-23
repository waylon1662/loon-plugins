const probes=[
 {url:"http://www.ctrip.com/",brand:"ctrip"},
 {url:"http://neverssl.com/",brand:"neverssl"},
 {url:"http://www.baidu.com/",brand:"baidu"}
];
const key="captive-portal-last";
let notified=false;
function notify(url){
  if(notified)return; notified=true;
  const now=Date.now(); const last=parseInt($persistentStore.read(key)||"0");
  if(now-last<120000){$done();return;}
  $persistentStore.write(String(now),key);
  $notification.post("当前 WiFi 需要验证","点击通知前往验证","",{openUrl:url});
  $done();
}
function extract(res,body){
  const h=(res&&res.headers)||{}; const loc=h.Location||h.location;
  if(loc)return loc;
  const s=String(body||"");
  let m=s.match(/location\.href\s*=\s*['"]([^'"]+)['"]/i);
  if(m)return m[1];
  m=s.match(/http-equiv=["']refresh["'][^>]*url=([^"'>\s]+)/i);
  if(m)return m[1];
  return null;
}
function round(n){
  let done=0, errs=0, normal=0;
  probes.forEach(p=>{
    $httpClient.get({url:p.url,node:"DIRECT","auto-redirect":false,"auto-cookie":false,timeout:6000},function(err,res,body){
      if(notified)return;
      if(err||!res){errs++;}
      else{
        const url=extract(res,body);
        console.log(p.url+" status="+res.status+" url="+url);
        if(url && url.toLowerCase().indexOf(p.brand)===-1){notify(url);return;}
        if(res.status===200 && String(body||"").toLowerCase().indexOf(p.brand)===-1){
          notify(p.url);return;
        }
        if(res.status>=200&&res.status<400)normal++;
        else errs++;
      }
      if(++done===probes.length){
        if(normal>0){$done();return;}
        if(n<1){setTimeout(()=>round(n+1),3000);}
        else if(errs===probes.length){notify("http://neverssl.com/");}
        else $done();
      }
    });
  });
}
setTimeout(()=>round(0),1500);
