CREATE TABLE IF NOT EXISTS icons(
  slug TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  emoji TEXT DEFAULT '📁',
  icon TEXT,                   -- chave do .ico/png no R2 (se vazio, usa o emoji)
  type TEXT NOT NULL DEFAULT 'shelf',  -- shelf | trash | sys
  mode TEXT DEFAULT 'nota',    -- nota (nota + crítica) | status
  statuses TEXT DEFAULT '',    -- ex.: jogando,zerado,pretendo
  target TEXT,                 -- sys: id da janela
  startup INTEGER DEFAULT 0,   -- 1 = abre ao entrar no site
  sort INTEGER DEFAULT 0
);
INSERT OR IGNORE INTO icons(slug,label,emoji,type,mode,statuses,target,startup,sort) VALUES
 ('filme','Filmes','🎬','shelf','nota','',NULL,0,1),
 ('jogo','Jogos','🎮','shelf','status','jogando,zerado,platinado,pretendo,pausado,abandonado',NULL,0,2),
 ('lei','Lei Narry','📜','sys','nota','','w-lei',0,3),
 ('oi','Bem-vindo','👋','sys','nota','','w-oi',1,4),
 ('lixo','Lixeira','🗑️','trash','nota','',NULL,0,5);
CREATE TABLE IF NOT EXISTS items(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,          -- slug do ícone/prateleira (filme, jogo, serie...)
  title TEXT NOT NULL,
  status TEXT,
  score INTEGER,               -- 0 a 10 (Lei Narry)
  review TEXT DEFAULT '',
  cover TEXT,                  -- chave da imagem no R2
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS posts(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT DEFAULT '',
  media TEXT DEFAULT '[]',     -- JSON: [{t:"img",k:"chave-r2"},{t:"yt",id:"VIDEOID"}]
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS scraps(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  body TEXT NOT NULL,
  approved INTEGER DEFAULT 0,  -- 0 = aguardando aprovação do admin
  ip_hash TEXT,                -- hash do IP (só para limitar spam)
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
INSERT OR IGNORE INTO icons(slug,label,emoji,type,mode,statuses,target,startup,sort) VALUES
 ('blog','Internet','🌐','sys','nota','','w-blog',0,6),
 ('orkut','Orkut','👥','sys','nota','','w-orkut',0,7);
