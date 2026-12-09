/* ============================================================================
   GG Sistemas — Configuração do Supabase
   ----------------------------------------------------------------------------
   É ESTE arquivo que faz as edições do modo de edição valerem PARA TODOS os
   visitantes (lido por js/config.js).

   Sem url/anonKey o site funciona normalmente com o conteúdo do código, mas
   o modo de edição fica indisponível: o login é sempre validado no servidor
   (Supabase Auth) — não existe senha guardada no código.

   COMO PREENCHER (plano gratuito):
   ---------------------------------------------------------------------------
   1. Crie um projeto em https://supabase.com  (New project)
   2. Vá em Settings → API e copie:
        • Project URL          → cole em `url`
        • Publishable/anon key → cole em `anonKey`
   3. Em Authentication → Users → Add user, crie o administrador
      (e-mail + senha forte) e marque "Auto Confirm User"
   4. Copie o UID que aparece na lista de usuários e cole em `adminUid`
   5. No SQL Editor, rode o conteúdo de `supabase/setup.sql`
   6. Faça commit destes valores e dê push

   SOBRE A CHAVE: a `anonKey` é PÚBLICA por natureza — foi feita para ficar
   no site. Quem protege o banco são as regras RLS do setup.sql, que só
   deixam escrever quem estiver autenticado como o `adminUid` abaixo.
   NUNCA coloque aqui a chave `service_role` / `sb_secret_...`.

   Se trocar a `url`, atualize também o connect-src da Content-Security-Policy
   no <head> do index.html.
   ============================================================================ */

window.GG_SUPABASE = {
  url:      'https://nhwjkaayifqjjohijrub.supabase.co',
  anonKey:  'sb_publishable_mPVmjTjyl3N9eb62xBi0AQ_mHr-eevg',
  adminUid: 'f797ed44-1611-4092-a084-17e6c0deb8c8'
};
