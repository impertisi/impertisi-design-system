# Acesso próprio ao DS (prévia)

Configurar duas variáveis sensíveis na Vercel, Preview e Production:

- DS_ACCESS_PASSWORD: senha exclusiva (8 caracteres no mínimo; recomendados 12 ou mais, não reutilizar senhas dos apps).
- DS_SESSION_KEY: 32 bytes aleatórios em base64url (43 caracteres). No CMD, gere e copie com `node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('base64url'))" | clip`. Cole diretamente na Vercel. Nunca versionar valores.

O servidor falha fechado sem ambas as variáveis. Sessão assinada de 14 dias; cookie Secure, HttpOnly, SameSite=Strict. A rotação de qualquer variável invalida as sessões. Logout remove o cookie deste navegador. Apenas as duas galerias são servidas. O firewall deve limitar todas as requisições POST por IP a 5 por janela de 600 segundos, incluindo acesso direto à função e logout, para impedir contornar o limite via rota alternativa. O limite conta todas as tentativas, inclusive bem-sucedidas; não equivale a contador de falhas consecutivas. Validar a regra em ambiente de teste. Manter autenticação Vercel até validar novas rotas e proteção de deploys históricos. Galerias e ícones originais inalterados.
