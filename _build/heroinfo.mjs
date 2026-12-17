import puppeteer from 'puppeteer';
const url = process.argv[2];
const b = await puppeteer.launch({args:['--no-sandbox']});
for (const [w,h] of [[390,844],[768,1024],[1440,900]]) {
  const p = await b.newPage();
  await p.setViewport({width:w,height:h,deviceScaleFactor:1});
  await p.goto(url,{waitUntil:'networkidle0'});
  const info = await p.evaluate(() => {
    const el = document.querySelector('.solb-hero');
    if (!el) return {err:'no hero'};
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const m = cs.backgroundImage.match(/url\("([^"]+)"\)/);
    return {rect:{w:Math.round(r.width),h:Math.round(r.height),top:Math.round(r.top)},size:cs.backgroundSize,pos:cs.backgroundPosition,img:m?m[1]:null};
  });
  console.log(w, JSON.stringify(info));
  await p.close();
}
await b.close();
