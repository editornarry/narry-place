const J=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{"content-type":"application/json"}});
const TIPOS=["image/png","image/jpeg","image/webp","image/gif","image/x-icon","image/vnd.microsoft.icon","audio/mpeg","audio/wav","audio/x-wav","audio/ogg","audio/mp4","audio/webm"];

export async function onRequest({request,env,params}){
  const p=(params.path||[]).join("/"),m=request.method,db=env.DB;

  if(p==="data"&&m==="GET"){
    const items=(await db.prepare("SELECT id,kind,title,status,score,review,cover FROM items ORDER BY id DESC").all()).results;
    const settings={};
    (await db.prepare("SELECT key,value FROM settings").all()).results.forEach(r=>settings[r.key]=r.value);
    const icons=(await db.prepare("SELECT slug,label,emoji,icon,type,mode,statuses,target,startup,sort FROM icons ORDER BY sort,slug").all()).results;
    return J({items,settings,icons,imgBase:(env.IMG_BASE||"").replace(/\/$/,"")});
  }

  if(p==="hit"&&m==="POST"){
    await db.prepare("INSERT INTO settings(key,value) VALUES('visits','1') ON CONFLICT(key) DO UPDATE SET value=CAST(value AS INTEGER)+1").run();
    const r=await db.prepare("SELECT value FROM settings WHERE key='visits'").first();
    return J({n:+r.value});
  }

  if(p==="posts"&&m==="GET"){
    const r=(await db.prepare("SELECT id,title,body,media,created_at FROM posts ORDER BY id DESC LIMIT 30").all()).results;
    return J(r.map(x=>({...x,media:(()=>{try{return JSON.parse(x.media)}catch{return[]}})()})));
  }

  if(p==="scraps"&&m==="GET"){
    return J((await db.prepare("SELECT id,name,body,created_at FROM scraps WHERE approved=1 ORDER BY id DESC LIMIT 50").all()).results);
  }

  if(p==="scraps"&&m==="POST"){
    const b=await request.json().catch(()=>null);
    if(!b||b.hp)return J({ok:1}); // campo isca: finge que deu certo
    const name=String(b.name||"").trim().slice(0,30),body=String(b.body||"").trim().slice(0,300);
    if(!name||!body)return J({error:"preencha seu nome e o recado"},400);
    const ip=request.headers.get("CF-Connecting-IP")||"x";
    const h=[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(ip+"|"+(env.ADMIN_TOKEN||""))))].map(x=>x.toString(16).padStart(2,"0")).join("");
    const rc=await db.prepare("SELECT COUNT(*) n FROM scraps WHERE ip_hash=? AND created_at>datetime('now','-1 hour')").bind(h).first();
    const pend=await db.prepare("SELECT COUNT(*) n FROM scraps WHERE approved=0").first();
    if(rc.n>=3||pend.n>=200)return J({error:"muitos recados por agora, tente de novo mais tarde"},429);
    await db.prepare("INSERT INTO scraps(name,body,ip_hash) VALUES(?,?,?)").bind(name,body,h).run();
    return J({ok:1});
  }

  if(p.startsWith("img/")&&m==="GET"){
    const o=await env.IMGS.get(p.slice(4));
    if(!o)return new Response("não encontrada",{status:404});
    return new Response(o.body,{headers:{"content-type":o.httpMetadata?.contentType||"image/webp","cache-control":"public,max-age=31536000,immutable","x-content-type-options":"nosniff"}});
  }

  if(p.startsWith("admin/")){
    const t=env.ADMIN_TOKEN;
    if(!t||t.length<12||request.headers.get("authorization")!=="Bearer "+t)return J({error:"não autorizado"},401);
    const a=p.slice(6).split("/");

    if(a[0]==="upload"&&m==="POST"){
      const f=(await request.formData()).get("file");
      if(!f||!TIPOS.includes(f.type)||f.size>8e6)return J({error:"arquivo inválido (imagem, gif, ico ou áudio, até 8 MB)"},400);
      const key=crypto.randomUUID();
      await env.IMGS.put(key,f.stream(),{httpMetadata:{contentType:f.type}});
      return J({key});
    }

    if(a[0]==="items"){
      if(m==="DELETE"){await db.prepare("DELETE FROM items WHERE id=?").bind(a[1]).run();return J({ok:1});}
      if(m==="POST"){
        const b=await request.json().catch(()=>null);
        if(!b||!b.title||!(await db.prepare("SELECT 1 FROM icons WHERE slug=? AND type IN ('shelf','trash')").bind(String(b.kind)).first()))return J({error:"título e tipo são obrigatórios"},400);
        const s=b.score==null?null:Math.max(0,Math.min(10,Math.round(+b.score)));
        const v=[b.kind,b.title,b.status||null,s,b.review||"",b.cover||null];
        if(b.id){
          await db.prepare("UPDATE items SET kind=?,title=?,status=?,score=?,review=?,cover=? WHERE id=?").bind(...v,b.id).run();
          return J({id:b.id});
        }
        const r=await db.prepare("INSERT INTO items(kind,title,status,score,review,cover) VALUES(?,?,?,?,?,?)").bind(...v).run();
        return J({id:r.meta.last_row_id});
      }
    }

    if(a[0]==="posts"){
      if(m==="DELETE"){await db.prepare("DELETE FROM posts WHERE id=?").bind(a[1]).run();return J({ok:1});}
      if(m==="POST"){
        const b=await request.json().catch(()=>null);
        if(!b||!String(b.title||"").trim())return J({error:"título obrigatório"},400);
        const media=(Array.isArray(b.media)?b.media:[]).filter(x=>x&&((x.t==="img"&&/^[\w-]{8,64}$/.test(x.k||""))||(x.t==="yt"&&/^[\w-]{11}$/.test(x.id||"")))).slice(0,20).map(x=>x.t==="img"?{t:"img",k:x.k}:{t:"yt",id:x.id});
        const v=[String(b.title).trim().slice(0,120),String(b.body||"").slice(0,8000),JSON.stringify(media)];
        if(b.id){await db.prepare("UPDATE posts SET title=?,body=?,media=? WHERE id=?").bind(...v,b.id).run();return J({id:b.id});}
        const r=await db.prepare("INSERT INTO posts(title,body,media) VALUES(?,?,?)").bind(...v).run();
        return J({id:r.meta.last_row_id});
      }
    }

    if(a[0]==="scraps"){
      if(m==="GET")return J((await db.prepare("SELECT id,name,body,approved,created_at FROM scraps ORDER BY approved,id DESC LIMIT 200").all()).results);
      if(m==="POST"&&a[2]==="approve"){await db.prepare("UPDATE scraps SET approved=1 WHERE id=?").bind(a[1]).run();return J({ok:1});}
      if(m==="DELETE"){await db.prepare("DELETE FROM scraps WHERE id=?").bind(a[1]).run();return J({ok:1});}
    }

    if(a[0]==="icons"){
      if(m==="DELETE"){await db.prepare("DELETE FROM icons WHERE slug=?").bind(a[1]).run();return J({ok:1});}
      if(m==="POST"){
        const b=await request.json().catch(()=>null);
        if(!b||!/^[a-z0-9-]{1,24}$/.test(b.slug||"")||!b.label)return J({error:"nome inválido"},400);
        const type=["shelf","trash","sys"].includes(b.type)?b.type:"shelf";
        const target=b.target&&/^[\w-]+$/.test(b.target)?b.target:null;
        if(type==="sys"&&!target)return J({error:"ícones do sistema não podem ser criados"},400);
        await db.prepare("INSERT INTO icons(slug,label,emoji,icon,type,mode,statuses,target,startup,sort) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(slug) DO UPDATE SET label=excluded.label,emoji=excluded.emoji,icon=excluded.icon,type=excluded.type,mode=excluded.mode,statuses=excluded.statuses,target=excluded.target,startup=excluded.startup,sort=excluded.sort")
          .bind(b.slug,b.label,b.emoji||"📁",b.icon||null,type,b.mode==="status"?"status":"nota",b.statuses||"",target,b.startup?1:0,+b.sort||0).run();
        return J({ok:1});
      }
    }

    if(a[0]==="settings"&&m==="PUT"){
      const b=await request.json().catch(()=>({}));
      const ok=["boot_ms","login_user","login_side","login_hint","login_footer","avatar","wp_desktop","wp_mobile","startup_sound","orkut_name","orkut_bio","orkut_photo"];
      const st=Object.entries(b).filter(([k])=>ok.includes(k)).map(([k,v])=>
        db.prepare("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(k,String(v)));
      if(st.length)await db.batch(st);
      return J({ok:1});
    }
  }
  return J({error:"não encontrado"},404);
}
