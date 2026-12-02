import { getStore } from '@netlify/blobs';
import { randomUUID } from 'node:crypto';

const storeName='christmas-cards';
export default async (request) => {
  try {
    const store=getStore(storeName);
    if (request.method==='POST') {
      const raw=await request.text();
      if(raw.length>7_000_000)return Response.json({error:'Card is too large. Try a smaller photograph.'},{status:413});
      let data;
      try {data=JSON.parse(raw);} catch {return Response.json({error:'Invalid card data.'},{status:400});}
      const html=data?.html;
      if(typeof html!=='string'||html.length<100||html.length>6_000_000||!html.startsWith('<!doctype html>'))return Response.json({error:'Invalid or oversized card.'},{status:400});
      const id=randomUUID();
      await store.set(id,html,{metadata:{created:new Date().toISOString()}});
      return Response.json({url:`/.netlify/functions/card?id=${id}`},{status:201,headers:{'Cache-Control':'no-store'}});
    }
    if(request.method==='GET'){
      const id=new URL(request.url).searchParams.get('id');
      if(!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))return new Response('Invalid card link',{status:400});
      const html=await store.get(id,{type:'text'});
      if(!html)return new Response('This Christmas card could not be found.',{status:404});
      return new Response(html,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'public, max-age=60','Content-Security-Policy':"sandbox allow-scripts allow-modals",'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
    }
    return new Response('Method not allowed',{status:405,headers:{Allow:'GET, POST'}});
  }catch(error){console.error('Card storage:',error);return Response.json({error:'Unable to store or retrieve the card right now.'},{status:500});}
};
