# Testes de segurança das regras do Firestore

Roda 19 tentativas de acesso (visitante, outra conta logada, admin com dados inválidos/XSS)
contra `firestore.rules` no emulador oficial do Firebase. Não usa o projeto real.

Requer Node e Java instalados.

```
cd ferramentas/testes-seguranca
npm install
npm test
```

Resultado esperado: `19/19 corretos`.
