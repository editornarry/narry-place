# Narry’s Place

Site estilo Windows XP com jogos, filmes, blog e Orkut. Cloudflare Pages + Functions + D1 + R2.

## 1. Colocar no GitHub
```
git init
git add .
git commit -m "primeira versão"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/narry-place.git
git push -u origin main
```
(crie antes o repositório vazio `narry-place` no GitHub)

## 2. Criar banco e bucket na Cloudflare
```
npx wrangler login
npx wrangler d1 create narry-place
```
Copie o `database_id` que aparecer para o `wrangler.toml` (troque `COLE_O_ID_AQUI`), faça commit e push. Depois:
```
npx wrangler d1 execute narry-place --remote --file=schema.sql
npx wrangler r2 bucket create narry-place-imgs
```

## 3. Publicar o site
Painel da Cloudflare → Workers & Pages → Create → Pages → Connect to Git → escolha o repositório.
- Framework preset: None
- Build command: (vazio)
- Build output directory: `public`

## 4. Senha do admin
Em Settings → Variables and Secrets do projeto, crie o **Secret** `ADMIN_TOKEN` com um texto longo e aleatório (guarde num lugar seguro). Faça um novo deploy (Deployments → Retry/Redeploy). Depois entre em `/admin` e digite o token.

## 5. Opcional
- **Domínio próprio**: projeto → Custom domains.
- **Imagens mais rápidas e sem gastar chamadas de Functions**: no bucket do R2, conecte um domínio (Settings → Custom Domains) e coloque a URL em `IMG_BASE` no `wrangler.toml`.
- **Anti-spam extra** nos scraps: Cloudflare Turnstile.

## Testar no PC
```
echo ADMIN_TOKEN=teste-local-123456 > .dev.vars
npx wrangler d1 execute narry-place --local --file=schema.sql
npx wrangler pages dev public
```

## No painel (`/admin`)
- **Itens**: escolha a prateleira, nota (Lei Narry), texto e capa.
- **Blog**: texto, várias imagens/gifs (gifs sobem sem conversão, continuam animados) e links do YouTube (um por linha).
- **Recados do Orkut**: os scraps enviados ficam pendentes até você aprovar. Anti-spam: campo isca, máximo de 3 por hora por pessoa (guardamos só um hash do IP) e 200 pendentes no total.
- **Ícones da área de trabalho**: crie prateleiras (séries, animes, livros), suba o `.ico`, escolha o modo, a ordem e se abre ao entrar.
- **Configurações**: textos e foto do login, planos de fundo (PC 16:9 e celular 9:16), som de inicialização, duração da tela preta, perfil do Orkut.
