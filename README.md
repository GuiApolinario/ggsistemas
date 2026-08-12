# GG Sistemas — site institucional

Sites, lojas virtuais e sistemas sob medida.
Site em **HTML, CSS e JavaScript puro** (sem build, sem npm), publicado no
**GitHub Pages** com domínio próprio.

🌐 **https://ggsistemas.dev.br**

---

## 📁 Estrutura

```
.
├── index.html          # Estrutura e conteúdo do site
├── privacidade.html    # Política de Privacidade (LGPD)
├── style.css           # Estilos (preto + azul, mobile-first)
├── script.js           # Animações, cena 3D, login e modo de edição (ES Module)
├── theme-init.js       # Aplica o tema salvo antes da tela pintar
├── fonts.css           # @font-face da Inter auto-hospedada
├── fonts/              # Arquivos .woff2 da Inter
├── vendor/             # three.js e motion auto-hospedados
├── supabase-config.js  # URL e chave pública do backend
├── supabase/setup.sql  # Tabela + regras de segurança (RLS) do Supabase
├── content.json        # (opcional) conteúdo gerado pelo botão "Exportar"
├── CNAME               # Domínio próprio para o GitHub Pages
├── .nojekyll           # Evita o Jekyll do GitHub Pages interferir
└── assets/             # Imagens e ilustrações dos projetos
```

---

## 🖥️ Testando na sua máquina

O `script.js` é um **ES Module**, então abrir o `index.html` com dois cliques
(`file://`) **não funciona** — o navegador bloqueia módulos nesse protocolo.
Suba um servidor local:

```bash
python -m http.server 5500   # ou: npx serve .
```

Depois acesse `http://localhost:5500`.
No VS Code, a extensão **Live Server** também resolve.

---

## 🚀 Publicação

O deploy é automático: todo push na branch `main` republica o site.

Configuração no GitHub: **Settings → Pages → Deploy from a branch → `main` / `root`**,
com *Custom domain* `ggsistemas.dev.br` (vem do arquivo `CNAME`) e
**Enforce HTTPS** marcado.

No DNS (Registro.br), o domínio aponta para os quatro IPs do GitHub Pages:
`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.

---

## ✏️ Modo de edição

Clique no **cadeado** no canto superior direito da navbar e entre com o e-mail
e a senha cadastrados no Supabase Auth.

Com o login ativo dá para reescrever textos direto na página, trocar imagens e
adicionar/editar/excluir cards de projeto. As alterações valem **para todos os
visitantes**, na hora.

O login é validado **no servidor** (Supabase Auth) — não existe modo local com
senha no código. Quem decide o que pode ser gravado são as políticas RLS do
banco (`supabase/setup.sql`), que exigem o `auth.uid()` exato do admin: forçar
o modo de edição pelo DevTools não permite gravar nada.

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

---

## 🔒 Segurança

- **CSP** restritiva via `<meta>`, sem `unsafe-inline` em `script-src`
  (o import map é liberado por hash)
- **SRI** (`integrity`) nas bibliotecas servidas por CDN
- **three.js e motion auto-hospedados** — import map não suporta `integrity`
- Conteúdo editável passa por sanitização (só tags de formatação sobrevivem) e
  links por uma allowlist de esquemas, bloqueando `javascript:`/`data:`
- Escrita no banco protegida por **RLS**, não pela interface

Detalhes em [`supabase/setup.sql`](supabase/setup.sql) e nos comentários do
[`script.js`](script.js).

---

## 🌗 Tema claro / escuro

O botão **sol ⇄ lua** fica na navbar. A escolha é gravada no `localStorage`;
enquanto o visitante não escolher, o site segue o tema do sistema operacional.

O [`theme-init.js`](theme-init.js) aplica o tema **antes** da tela pintar, então
não há "flash" branco no carregamento. As cores da cena 3D trocam junto — no
tema claro o blending aditivo é desligado, senão o azul sumiria no fundo branco.

---

## ↔️ Scroll lateral

Duas seções usam trilho horizontal: **Serviços** e **Projetos**.

- **Desktop (≥1024px, mouse):** o GSAP prende a seção (`pin`) e desloca o trilho
  no eixo X conforme você rola, com barra de progresso embaixo.
- **Mobile / tablet / `prefers-reduced-motion`:** o pin não é criado. O trilho
  vira swipe nativo com `scroll-snap`, a interação natural no toque.

Para aplicar em outra seção, adicione `data-hscroll` nela com a estrutura
`.h-scroll__viewport > .h-track`.

---

## 📖 Estabilidade de leitura no celular

Duas decisões de projeto que existem para o texto **nunca** se mexer durante a
leitura — ambas vieram de bugs reais reportados por visitantes:

- **Animações de entrada não deslocam texto em tela de toque.** Em telas
  estreitas ou com `prefers-reduced-motion`, os *reveals* viram fade puro e o
  parallax do hero é desligado (ver `leituraEstavel()` no `script.js`).
  Deslizar um bloco 56px é discreto num monitor, mas num celular acontece
  embaixo dos olhos de quem lê.
- **A largura da coluna de texto é congelada** (`overflow-y: scroll` +
  `scrollbar-gutter: stable` no `html`). Sem isso, a barra de rolagem aparecendo
  ou sumindo mudava a largura em ~15px e re-quebrava o parágrafo inteiro no meio
  da leitura.

---

## 🧩 Bibliotecas

| Biblioteca | Uso | Origem |
|------------|-----|--------|
| [GSAP + ScrollTrigger](https://gsap.com) | Timeline do hero, scroll reveal, contadores | CDN + SRI |
| [anime.js](https://animejs.com) | Cascata dos badges de habilidades | CDN + SRI |
| [Boxicons](https://boxicons.com) | Ícones | CDN + SRI |
| [Three.js](https://threejs.org) | Cena 3D do topo | `vendor/` |
| [Motion One](https://motion.dev) | `inView()` das animações de entrada | `vendor/` |
| [Inter](https://rsms.me/inter/) | Tipografia | `fonts/` |

---

## ⚡ Performance e acessibilidade

- Cena 3D **pausa** quando sai da tela ou a aba perde o foco
- `devicePixelRatio` limitado e menos partículas no mobile
- Fonte auto-hospedada com `font-display: optional` e fallback com métricas
  ajustadas — elimina reflow por troca de fonte
- Imagens com `loading="lazy"` e fallback quando o arquivo não existe
- Respeita `prefers-reduced-motion` (desliga animações e o canvas 3D)
- HTML semântico, navegação por teclado e `:focus-visible` visível

---

## 🎨 Personalização rápida

Todas as cores estão em variáveis CSS no topo do [`style.css`](style.css):

```css
:root{
  --bg-900:#04060d;      /* preto de fundo   */
  --blue-cobalt:#0047ff; /* azul cobalto     */
  --blue-royal:#2563eb;  /* azul royal       */
  --blue-neon:#22d3ee;   /* azul neon (hover)*/
}
```

Skills, serviços e projetos ficam em arrays no topo do [`script.js`](script.js)
(`DEFAULT_SKILLS`, `DEFAULT_SERVICES`, `DEFAULT_PROJECTS`) — edite lá se preferir
mexer no código em vez de usar o modo de edição.

---

## 📞 Contato

- WhatsApp: [15 99736-5401](https://wa.me/5515997365401)
- Site: [ggsistemas.dev.br](https://ggsistemas.dev.br)
