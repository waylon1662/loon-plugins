const DEBUG=true;
console.log("portal: start");
setTimeout(()=>{
  $httpClient.get({url:"http://connect.rom.miui.com/generate_204",node:"DIRECT","auto-redirect":false,"auto-cookie":false,timeout:5000},function(err,res,body){
    const status=res&&res.status; const h=(res&&res.headers)||{}; const loc=h.Location||h.location;
    const info="err="+err+" status="+status+" loc="+loc;
    console.log(info+" body="+String(body||"").slice(0,200));
    if(err||status!==204){
      $notification.post("当前 WiFi 需要验证",err?"探测失败，疑似需要验证":"","点击打开验证页",{openUrl:loc||"http://neverssl.com"});
    }else if(DEBUG){
      $notification.post("探针调试","",info);
    }
    $done();
  });
},3000);
