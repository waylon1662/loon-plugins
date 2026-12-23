const urls=["http://www.ctrip.com/","http://www.baidu.com/","http://neverssl.com/","http://aurorlab.com/","http://example.com/","http://www.qq.com/"];
console.log("multi-probe start");
setTimeout(()=>{
  let done=0; const out=[];
  urls.forEach((u,i)=>{
    $httpClient.get({url:u,node:"DIRECT","auto-redirect":false,"auto-cookie":false,timeout:8000},function(err,res,body){
      const h=(res&&res.headers)||{}; const loc=h.Location||h.location||"";
      const line=u.replace("http://","")+" err="+(err?"Y":"N")+" status="+(res&&res.status)+" loc="+loc.slice(0,80);
      out[i]=line; console.log(line+" body="+String(body||"").slice(0,120));
      if(++done===urls.length){
        $notification.post("多探针诊断","",out.join("\n"));
        $done();
      }
    });
  });
},2000);
