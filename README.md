# GG Sistemas — site

Sites, sistemas, aplicativos, automações e inteligência artificial sob medida.
Site em **HTML, CSS e JavaScript puro** (sem build, sem npm, sem CDN),
publicado no **GitHub Pages** com domínio próprio.

🌐 **https://ggsistemas.dev.br**

---

## 🧭 A experiência

O site é uma narrativa em cinco atos — o visitante chega com uma ideia, vê a
GG Sistemas trabalhando por trás do código, conhece projetos reais, descobre
tudo o que dá para criar e chama no WhatsApp.

| # | Seção | O que acontece | Arquivos |
|---|-------|----------------|----------|
| 1 | **Hero** | Conversa no estilo WhatsApp: o cliente digita, envia (✓ → ✓✓ azul), a GG fica "digitando…" e responde "Deixa comigo! 🚀". Abaixo, título, subtítulo e o botão para o WhatsApp. | `css/hero.css`, `js/secoes/hero.js` |
| 2 | **Por trás do código** | Transição cinematográfica sincronizada com a rolagem: a câmera atravessa um universo 3D de janelas de código sendo escritas (HTML, CSS, TypeScript, terminal, IA, API, SQL, Kotlin) até o site "ir ao ar". Só visual. | `css/codigo.css`, `js/secoes/codigo.js`, `js/dados/codigos.js` |
| 3 | **Projetos** | Projetos reais com capturas reais, molduras de navegador/app, inclinação 3D, "passeio" pela página inteira e galeria. | `css/projetos.css`, `js/secoes/projetos.js`, `js/dados/projetos.js` |
| 4 | **O que dá para criar** | Campo "Quero criar ___" (fixo no alto durante a rolagem; no celular, embaixo) e 12 exemplos clicáveis em layout bento: IA personalizada em destaque com uma rede neural animada, cartões com miniaturas e chips. A escolha (ou o texto digitado) vira a mensagem do WhatsApp. | `css/solucoes.css`, `js/secoes/solucoes.js` |
| 5 | **Contato** | Chamada final com globo em wireframe (canvas 2D) e os dois botões. | `css/contato.css`, `js/secoes/contato.js`, `js/fx/globo.js` |

---

## 📁 Estrutura

```
.
├── index.html            # Página principal (conteúdo, SEO, CSP)
├── privacidade.html      # Política de Privacidade (LGPD)
├── 404.html              # Página de endereço inexistente (GitHub Pages)
├── css/
│   ├── base.css          # Cores, tipografia, botões, navegação, rodapé (meteoros)
│   ├── hero.css · codigo.css · projetos.css · solucoes.css · contato.css
│   └── admin.css         # Só carrega no modo de edição
├── js/
│   ├── inicio.js         # Marca <html class="js"> antes da 1ª pintura
│   ├── main.js           # Liga as seções (cada uma isolada em try/catch)
│   ├── config.js         # Número e mensagens do WhatsApp
│   ├── core/             # Utilitários: DOM, rolagem/animação, WhatsApp
│   ├── secoes/           # Um módulo por seção
│   ├── dados/            # projetos.js (portfólio) e codigos.js (seção 2)
│   ├── fx/               # Efeitos: globo e brilho que segue o cursor
│   └── admin/            # Modo de edição (carregado só ao clicar no cadeado)
├── fonts.css · fonts/    # Geist e Geist Mono auto-hospedadas
├── vendor/supabase.js    # SDK do Supabase (baixado só no login do admin)
├── assets/marca/         # Logos, avatar, ícones e imagem de compartilhamento
├── assets/projetos/      # Capturas dos projetos (WebP)
├── supabase-config.js    # URL e chave pública do backend
├── supabase/setup.sql    # Tabela + regras de segurança (RLS) do Supabase
├── content.json          # (opcional) conteúdo gerado pelo botão "Exportar"
├── robots.txt · sitemap.xml · site.webmanifest
├── favicon-32.png · apple-touch-icon.png
├── CNAME                 # Domínio próprio para o GitHub Pages
└── .nojekyll             # Evita o Jekyll do GitHub Pages interferir
```

---

## 🖥️ Testando na sua máquina

Os scripts são **ES Modules**, então abrir o `index.html` com dois cliques
(`file://`) **não funciona** — o navegador bloqueia módulos nesse protocolo.
Suba um servidor local:

```bash
python -m http.server 5500   # ou: npx serve .
```

Depois acesse `http://localhost:5500`. No VS Code, a extensão **Live Server**
também resolve.

---

## 🚀 Publicação

O deploy é automático: todo push na branch `main` republica o site.

Configuração no GitHub: **Settings → Pages → Deploy from a branch → `main` / `root`**,
com *Custom domain* `ggsistemas.dev.br` (vem do arquivo `CNAME`) e
**Enforce HTTPS** marcado.

No DNS (Registro.br), o domínio aponta para os quatro IPs do GitHub Pages:
`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.

---

## ➕ Adicionando um projeto

**Pelo site (sem código):** entre no modo de edição e clique em **+ Projeto**.
As imagens precisam já estar na pasta `assets/` (envie pelo GitHub antes) —
o formulário confere se o arquivo existe.

**Pelo código:** copie um bloco em [`js/dados/projetos.js`](js/dados/projetos.js)
e troque os dados (os campos estão documentados no topo do arquivo). A seção se
monta sozinha: numeração, ordem alternada, galeria e botão "Quero algo assim".
Coloque as imagens em `assets/projetos/` seguindo o padrão de
[`assets/README.md`](assets/README.md).

> Só entram projetos reais, com capturas reais.

---

## 📱 WhatsApp

- Número e mensagens prontas: [`js/config.js`](js/config.js).
- O `index.html` também traz os links completos (`wa.me/5515997365401?text=…`)
  para funcionarem **sem JavaScript** — ao trocar o número, procure e substitua
  `5515997365401` em todo o projeto.
- Os 12 exemplos da seção 4 ficam no `index.html`, dentro de `<div class="ideias">`:
  o cartão da IA personalizada (`.ia`), os cartões (`.ideias__cartoes`) e os
  chips (`.ideias__chips`). Cada botão tem um `data-frase`, o trecho que entra
  em "Quero criar ___".

---

## ✏️ Modo de edição

Clique no **cadeado** no rodapé e entre com o e-mail e a senha cadastrados no
Supabase Auth.

Com o login ativo dá para reescrever textos direto na página (Enter salva),
trocar imagens e adicionar, editar ou remover projetos. As alterações valem
**para todos os visitantes**, na hora.

- O login é validado **no servidor** (Supabase Auth) e confere o UID do admin;
  não existe senha no código. Após 5 tentativas erradas, o formulário espera 30 s.
- A sessão fica só na memória da aba: fechou ou recarregou, saiu.
- **Restaurar** apaga apenas o conteúdo publicado por esta versão do site
  (chaves `v2.`). Edições feitas na versão anterior continuam no banco, mas não
  são aplicadas — os textos mudaram de lugar.
- **Exportar** baixa um `content.json` com tudo o que foi editado (backup).
- Quem decide o que pode ser gravado são as políticas RLS do banco
  (`supabase/setup.sql`): forçar o modo de edição pelo DevTools não grava nada.

### Configurando o Supabase do zero

1. Crie um projeto em [supabase.com](https://supabase.com)
2. **Settings → API** → copie *Project URL* e a chave **publishable/anon**
   (nunca a `service_role`)
3. **Authentication → Users → Add user**: e-mail do admin, senha forte,
   marque *Auto Confirm User*
4. Copie o **User UID** que aparece na lista
5. Cole os três valores em [`supabase-config.js`](supabase-config.js)
6. **SQL Editor** → rode [`supabase/setup.sql`](supabase/setup.sql), trocando o
   UUID pelo UID do passo 4 (aparece três vezes)
7. Se o endereço do projeto mudar, atualize o `connect-src` da CSP no `index.html`

---

## 🔒 Segurança

- **Nada de CDN**: fontes, ícones (sprite SVG embutido) e scripts são servidos
  pelo próprio domínio.
- **CSP** restritiva via `<meta>`: `script-src 'self'` (sem scripts inline), e a
  única conexão externa é a leitura do conteúdo no Supabase.
- Conteúdo editável passa por sanitização (só tags de formatação sobrevivem),
  links por uma allowlist de esquemas (bloqueia `javascript:`/`data:`) e
  caminhos de imagem por uma regra que só aceita arquivos dentro de `assets/`.
- Escrita no banco protegida por **RLS**, não pela interface.

---

## ⚡ Performance

- Sem bibliotecas de animação: um único laço de `requestAnimationFrame` para a
  rolagem, `IntersectionObserver` para as entradas e CSS 3D (`transform`) para
  a profundidade — nada de WebGL.
- Primeira visita ≈ 285 KB (antes da compressão do GitHub Pages), sem layout
  shift; o maior texto da primeira dobra é pintado já no primeiro quadro.
- Imagens WebP em dois tamanhos (`srcset`), carregadas sob demanda.
- O SDK do Supabase (~220 KB) só é baixado quando o admin faz login; visitantes
  leem o conteúdo com uma chamada REST simples e ganham uma cópia local para a
  próxima visita abrir mais rápido.
- Efeitos pausam fora da tela (globo, universo de código, rede da IA, meteoros
  do rodapé) e na aba em segundo plano. A rede da IA e os meteoros animam só
  `transform` e `opacity`, que a GPU compõe sem pesar na rolagem.

---

## ♿ Acessibilidade e compatibilidade

- Respeita **`prefers-reduced-motion`**: a conversa já aparece pronta, o
  universo de código vira uma composição estática e nada se move sozinho.
- **Leitura estável no celular** (decisão herdada da versão anterior, por bug
  real): em telas de toque o texto não desliza ao aparecer, só surge; e a
  largura da coluna é congelada com `scrollbar-gutter: stable`.
- Funciona **sem JavaScript**: conversa pronta, lista de projetos, formulário
  "Quero criar" enviando direto ao WhatsApp.
- HTML semântico, link "pular para o conteúdo", foco visível, diálogos nativos
  (`<dialog>`) com retorno do foco, textos alternativos e contraste AA
  (auditoria axe-core sem violações).
- Navegadores modernos (Chrome, Edge, Firefox, Safari 15.4+); recursos mais
  novos (`overflow: clip`, `color-mix`) têm alternativa ou degradam com elegância.

---

## 🎨 Personalização rápida

Cores, fontes e espaçamentos estão em variáveis CSS no topo do
[`css/base.css`](css/base.css):

```css
:root{
  --bg:   #05070c;   /* preto-grafite de fundo */
  --blue: #3366ff;   /* azul elétrico          */
  --cyan: #22d3ee;   /* ciano de destaque       */
  --wa:   #25d366;   /* verde do WhatsApp       */
}
```

O conteúdo das janelas de código da seção 2 fica em
[`js/dados/codigos.js`](js/dados/codigos.js).

---

## 📞 Contato

- WhatsApp: [15 99736-5401](https://wa.me/5515997365401)
- Site: [ggsistemas.dev.br](https://ggsistemas.dev.br)
