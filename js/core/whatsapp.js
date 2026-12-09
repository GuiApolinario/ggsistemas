/* ============================================================================
   Links do WhatsApp comercial.
   Os botões do HTML já vêm com o link completo (funcionam sem JavaScript);
   este módulo só monta os links dinâmicos (ex.: campo "Quero criar ___").
   ============================================================================ */
import { WHATSAPP } from '../config.js';

export const linkWhatsApp = (mensagem = '') =>
  `https://wa.me/${WHATSAPP}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ''}`;
