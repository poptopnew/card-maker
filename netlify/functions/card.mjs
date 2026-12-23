
import { getStore } from '@netlify/blobs';
import { randomUUID } from 'node:crypto';

const storeName = 'christmas-cards';
const CARD_LIFETIME = 90 * 24 * 60 * 60 * 1000;

export default async (request) => {
  try {
    const store = getStore(storeName);

    // CREATE A NEW SHARED CARD
    if (request.method === 'POST') {
      const raw = await request.text();

      if (raw.length > 7_000_000) {
        return Response.json(
          { error: 'Card is too large. Try a smaller photograph.' },
          { status: 413 }
        );
      }

      let data;

      try {
        data = JSON.parse(raw);
      } catch {
        return Response.json(
          { error: 'Invalid card data.' },
          { status: 400 }
        );
      }

      const html = data?.html;

      if (
        typeof html !== 'string' ||
        html.length < 100 ||
        html.length > 6_000_000 ||
        !html.startsWith('<!doctype html>')
      ) {
        return Response.json(
          { error: 'Invalid or oversized card.' },
          { status: 400 }
        );
      }

      const id = randomUUID();
      const created = new Date().toISOString();

      await store.set(id, html, {
        metadata: { created }
      });

      return Response.json(
        { url: `/.netlify/functions/card?id=${id}` },
        {
          status: 201,
          headers: { 'Cache-Control': 'no-store' }
        }
      );
    }

    // OPEN AN EXISTING SHARED CARD
    if (request.method === 'GET') {
      const id = new URL(request.url).searchParams.get('id');

      if (
        !id ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
      ) {
        return new Response('Invalid card link', { status: 400 });
      }

      // Retrieve card and its creation date
      const entry = await store.getWithMetadata(id, {
        type: 'text',
        consistency: 'strong'
      });

      if (!entry) {
        return new Response(
          'This Christmas card could not be found.',
          { status: 404 }
        );
      }

      const html = entry.data;
      const created = Date.parse(entry.metadata?.created);

      // Check the 90-day expiry
      if (
        Number.isFinite(created) &&
        Date.now() - created >= CARD_LIFETIME
      ) {
        await store.delete(id);

        return new Response(
          'This Christmas card has expired. Shared cards are available for 90 days.',
          {
            status: 410,
            headers: { 'Cache-Control': 'no-store' }
          }
        );
      }

      // Return the original card
      const page=!html.includes("#recipientSheet{display:block!important") && html.includes('id="openSaved"') && html.includes('const card=') ?
      html.replace('</body>',()=>"<style>#printSheet{display:none}@media print{@page{size:A4 landscape;margin:0}body>*:not(#printSheet){display:none!important}body,html{padding:0!important;margin:0!important;background:white!important}#printSheet{display:block!important;position:relative;width:297mm;height:209.9mm;overflow:hidden}#printSheet>*{position:absolute;inset:0;width:100%;height:100%;max-width:none}}</style><div id=\"printSheet\"></div><script>document.addEventListener('DOMContentLoaded',()=>{if(typeof card==='undefined'||!document.getElementById('openSaved'))return;\n\nconst find=r=>[...document.querySelectorAll('button,a,[role=button]')].find(b=>r.test(b.textContent));\nconst a=find(/replay\\s+animation/i),b=find(/back\\s+to\\s+greeting/i),v=find(/view\\s+entire\\s+card/i),o=document.getElementById('openSaved');\nif(!a||!b||!v)return;\nconst row=document.createElement('div'),n=document.createElement('div'),t=document.createElement('button');\nt.type='button';t.id='printCard';t.className=b.className;t.textContent='Print my card';\nn.id='saveStatus';n.setAttribute('role','status');\na.before(row);row.append(a,b,t);row.after(n);\nrow.style.cssText='flex-flow:row nowrap;align-items:center;justify-content:safe center;gap:6px;max-width:100%;min-width:0;overflow-x:auto;margin:auto';\nfor(const x of [a,b,t])x.style.cssText+=';width:max-content!important;min-width:0!important;flex:0 0 auto!important;margin:0!important;white-space:nowrap!important;padding-inline:clamp(4px,1.5vw,10px)!important;font-size:clamp(11px,3vw,14px)!important';\nconst st=document.createElement('style');st.textContent='[data-acm-off]{display:none!important}';document.head.append(st);\nfunction stage(i){o.toggleAttribute('data-acm-off',i!==0);v.toggleAttribute('data-acm-off',i!==1);row.style.display=i===2?'flex':'none';n.hidden=i!==2||!n.textContent;}\nnew MutationObserver(()=>n.hidden=row.style.display==='none'||!n.textContent).observe(n,{childList:true});\nstage(0);v.addEventListener('click',()=>stage(2));for(const x of [o,a,b])x.addEventListener('click',()=>stage(1));\nconst {beach,photo:url,zoom,dx,dy,mode}=card,design={value:card.design},composedGreeting=()=>card.greeting,signoffText=()=>card.from;\nconst template='/backgrounds/print-template.jpg';\nconst load=src=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Card image could not load'));i.src=src;});\n\nfunction cover(ctx,i,x,y,w,h){const k=Math.max(w/i.width,h/i.height);ctx.drawImage(i,x+(w-i.width*k)/2,y+(h-i.height*k)/2,i.width*k,i.height*k);}\nfunction wrap(ctx,text,width){return text.split('\\n').flatMap(line=>{let out=[],row='';for(const word of line.split(/\\s+/)){let t=row?row+' '+word:word;if(row&&ctx.measureText(t).width>width){out.push(row);row=word;}else row=t;while(ctx.measureText(row).width>width&&row.length>1){let j=row.length-1;while(j>1&&ctx.measureText(row.slice(0,j)).width>width)j--;out.push(row.slice(0,j));row=row.slice(j);}}out.push(row);return out;});}\ndocument.getElementById('printCard').onclick=async()=>{const btn=document.getElementById('printCard'),status=document.getElementById('saveStatus');status.textContent='Preparing printable PDF\u2026';btn.disabled=true;try{const bg=await load(beach),base=await load(template),photoImage=url?await load(url):null;const c=document.createElement('canvas');c.width=base.width;c.height=base.height;const ctx=c.getContext('2d');ctx.scale(c.width/841.8898,c.height/595.2756);const x=421,y=341,w=392,h=182;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();cover(ctx,bg,x,y,w,h);if(photoImage){const el=document.querySelector('#finalBook .portrait'),im=el.querySelector('img');const pct=(v,f)=>parseFloat(v)/100*f;const fw=pct(el.style.width,w),fh=pct(el.style.height,h),fx=x+pct(el.style.left,w),fy=y+h-fh;if(design.value==='bbq'){const k=(mode==='cover'?Math.max:Math.min)(fw/photoImage.width,fh/photoImage.height)*zoom;const pw=photoImage.width*k,ph=photoImage.height*k;ctx.drawImage(photoImage,fx+(fw-pw)/2+dx*fw/100,fy+(fh-ph)/2+dy*fh/100,pw,ph);}else{ctx.drawImage(photoImage,fx+pct(im.style.left,fw),fy+pct(im.style.top,fh),pct(im.style.width,fw),pct(im.style.height,fh));}}ctx.textAlign='center';ctx.textBaseline='top';ctx.font='bold 23px Georgia';ctx.fillStyle='white';ctx.shadowColor='#07334c';ctx.shadowBlur=4;/* Cover title intentionally omitted from printable card. */ctx.restore();ctx.fillStyle='white';ctx.fillRect(45,48,350,225);ctx.save();ctx.translate(224,150);ctx.rotate(Math.PI);ctx.textAlign='center';ctx.textBaseline='middle';let size=15,lines;const text=composedGreeting(),from=signoffText();do{ctx.font='italic '+size+'px Georgia';lines=wrap(ctx,text,315);if((lines.length+(from?wrap(ctx,from,315).length+1:0))*size*1.4<=190)break;size--;}while(size>5);const fromLines=from?wrap(ctx,from,315):[],step=size*1.4;let yy=-(lines.length+fromLines.length)*step/2;ctx.fillStyle='#222';for(const line of lines){ctx.fillText(line,0,yy);yy+=step;}yy+=step*.5;ctx.fillStyle='#1765b3';for(const line of fromLines){ctx.fillText(line,0,yy);yy+=step;}ctx.restore();const sheet=document.getElementById('printSheet');sheet.replaceChildren(base,c);status.textContent='Print A4 landscape at Actual Size (100%).';window.print();}catch(e){status.textContent='Could not create printable card: '+e.message;alert(status.textContent);}finally{btn.disabled=false;}};\n},{once:true});</script>"+'</body>') : html;
    return new Response(page, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'Content-Security-Policy': 'sandbox allow-scripts allow-modals',
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'no-referrer'
        }
      });
    }

    return new Response(
      'Method not allowed',
      {
        status: 405,
        headers: { Allow: 'GET, POST' }
      }
    );

  } catch (error) {
    console.error('Card storage:', error);

    return Response.json(
      { error: 'Unable to store or retrieve the card right now.' },
      { status: 500 }
    );
  }
};
