/* ============================================================================
   GGSistemas — Configuração do Supabase
   ----------------------------------------------------------------------------
   É ESTE arquivo que faz as edições valerem PARA TODOS os visitantes.

   Enquanto url/anonKey estiverem vazios, o site funciona normalmente, mas
   as edições ficam salvas só no SEU navegador (localStorage). Isso não é
   limitação do código: o GitHub Pages serve arquivos estáticos, não tem
   banco de dados. Sem um backend, não existe "salvar para todos".

   COMO PREENCHER (5 minutos, plano gratuito):
   ---------------------------------------------------------------------------
   1. Crie um projeto em https://supabase.com  (New project)
   2. Vá em Settings → API e copie:
        • Project URL          → cole em `url`
        • Publishable/anon key → cole em `anonKey`
   3. Em Authentication → Users → Add user, crie:
        e-mail: guilhermeapolinario1001@gmail.com
        senha:  (a senha real de administrador — NÃO precisa ser Z750)
        marque "Auto Confirm User"
   4. Copie o UID que aparece na lista de usuários e cole em `adminUid`
   5. No SQL Editor, rode o conteúdo de `supabase/setup.sql`
   6. Faça commit destes valores e dê push

   SOBRE A CHAVE: a `anonKey` é PÚBLICA por natureza — foi feita para ficar
   no site. Quem protege o banco são as regras RLS do setup.sql, que só
   deixam escrever quem estiver autenticado como o `adminUid` abaixo.
   NUNCA coloque aqui a chave `service_role` / `sb_secret_...`.
   ============================================================================ */

window.GG_SUPABASE = {
  url:      '',   // ex.: 'https://xxxxxxxxxxxx.supabase.co'
  anonKey:  '',   // ex.: 'sb_publishable_...'
  adminUid: ''    // ex.: 'c272362d-f5d6-4a01-b88c-70ffaf102084'
};
