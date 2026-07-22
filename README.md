# Portfólio — Guilherme Apolinário Gonçalves

Site de portfólio profissional em **HTML, CSS e JavaScript puro** (sem build,
sem npm), pronto para publicar no **GitHub Pages**.

Desenvolvedor de sites, sistemas e automações — foco em captação de clientes.

---

## 📁 Estrutura

```
.
├── index.html        # Estrutura e conteúdo
├── style.css         # Estilos (preto + azul, mobile-first)
├── script.js         # Animações, cena 3D e modo de edição
├── content.json      # (opcional) conteúdo salvo, gerado pelo botão "Exportar"
├── .nojekyll         # Evita o Jekyll do GitHub Pages interferir
└── assets/           # Suas imagens (foto e prints dos projetos)
```

---

## 🚀 Publicando no GitHub Pages

Repositório: **https://github.com/GuiApolinario/ggsistemas**
Site publicado: **https://guiapolinario.github.io/ggsistemas/**

```bash
git add .
git commit -m "feat: portfólio"
git push -u origin main
```

Depois, no GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / `root`**.
Em 1–2 minutos o site está no ar.

### Ainda falta

| Onde | O quê |
|------|-------|
| `assets/` | Adicionar `perfil.jpg` e os prints dos projetos |

---

## 🌗 Tema claro / escuro

O botão **sol ⇄ lua** fica na navbar. A escolha é gravada no `localStorage`;
enquanto o visitante não escolher, o site segue o tema do sistema operacional dele.

Um script inline no `<head>` aplica o tema **antes** da tela pintar, então não há
o "flash" branco no carregamento. As cores da cena 3D também trocam junto — no
tema claro o blending aditivo é desligado, senão o azul sumiria no fundo branco.

---

## ↔️ Scroll lateral

Duas seções usam trilho horizontal: **Serviços** e **Projetos**.

- **Desktop (≥1024px, mouse):** o GSAP prende a seção (`pin`) e desloca o trilho
  no eixo X conforme você rola — com barra de progresso embaixo.
- **Mobile / tablet / `prefers-reduced-motion`:** o pin não é criado. O trilho
  vira swipe nativo com `scroll-snap`, que é a interação natural no toque.

A troca acontece sozinha no `resize`. Se quiser aplicar em outra seção, basta
adicionar `data-hscroll` nela e a estrutura `.h-scroll__viewport > .h-track`.

> O WhatsApp **15 99736-5401** já está configurado em todos os botões
> (`https://wa.me/5515997365401`).

---

## 🖥️ Testando na sua máquina

O `script.js` é um **ES Module**, então abrir o `index.html` com dois cliques
(`file://`) **não funciona** — o navegador bloqueia módulos nesse protocolo.
Suba um servidor local:

```bash
# Python (já vem instalado na maioria das máquinas)
python -m http.server 5500

# ou Node
npx serve .
```

Depois acesse `http://localhost:5500`.
No VS Code, a extensão **Live Server** também resolve.

---

## ✏️ Modo de edição (login)

Clique no **cadeado** no canto superior direito da navbar.

- **Usuário:** `Z750`
- **Senha:** `Z750`

Com o login ativo você pode:

- Clicar em qualquer texto destacado e reescrever direto na página
- Clicar na sua foto para trocar a imagem
- **Adicionar, editar e excluir** cards de projeto
- **Exportar** → baixa o `content.json`

### ⚠️ Importante sobre o login

O GitHub Pages serve apenas arquivos estáticos — **não existe servidor**. Portanto
essa verificação roda no navegador do visitante e é apenas uma **trava de
conveniência**, não segurança real: alguém com conhecimento técnico consegue
contornar lendo o código-fonte. No arquivo fica só o hash SHA-256, nunca a senha
em texto puro, mas **não guarde nada sensível aqui**.

Para segurança de verdade seria necessário um backend (Node + banco) ou um
serviço como Netlify Identity / Firebase Auth.

### 💾 Como as alterações são salvas

As edições vão para o `localStorage` — ou seja, ficam **só no seu navegador**.
Para publicar de verdade:

1. Edite o conteúdo com o login ativo
2. Clique em **Exportar** → baixa `content.json`
3. Coloque esse arquivo na raiz do repositório e faça `git push`

O site carrega o `content.json` automaticamente na inicialização.
O botão **Restaurar** limpa as edições locais e volta ao conteúdo original.

Para trocar a senha: gere o SHA-256 da nova senha e substitua `passHash` em
[`script.js`](script.js) (constante `CONFIG.auth`).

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

Ícones: [Boxicons](https://boxicons.com) — basta usar a classe, ex.: `bxl-docker`.

---

## 🧩 Bibliotecas (via CDN, nada para instalar)

| Biblioteca | Uso |
|------------|-----|
| [GSAP + ScrollTrigger](https://gsap.com) | Timeline do hero, scroll reveal, contadores |
| [Three.js](https://threejs.org) | Cena 3D do topo (icosaedro + partículas) |
| [anime.js](https://animejs.com) | Cascata dos badges de habilidades |
| [Motion One](https://motion.dev) | Micro-interações (botões magnéticos) |
| [Boxicons](https://boxicons.com) | Ícones |
| Google Fonts — Inter | Tipografia |

---

## ⚡ Performance e acessibilidade

- Cena 3D **pausa** quando sai da tela ou a aba perde o foco
- `devicePixelRatio` limitado a 2 e menos partículas no mobile
- Imagens com `loading="lazy"` e fallback quando o arquivo não existe
- Respeita `prefers-reduced-motion` (desliga animações e o canvas 3D)
- HTML semântico, navegação por teclado e `:focus-visible` visível

---

## 🌐 Domínio próprio (opcional)

1. Crie um arquivo `CNAME` na raiz com o domínio: `guilhermegoncalves.com.br`
2. No seu provedor de DNS, aponte um `CNAME` para `guiapolinario.github.io`
3. Em **Settings → Pages**, marque **Enforce HTTPS**

---

## 📞 Contato

- WhatsApp: [15 99736-5401](https://wa.me/5515997365401)
- E-mail: guilhermeapolinario1001@gmail.com
