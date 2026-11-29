# Impertisi Design System

Abra index.html no navegador para consultar a galeria completa.

## Instalação local (sem alterar a interface)

Execute no terminal, dentro desta pasta: 

```cmd
node instalar.cjs "%USERPROFILE%\impertisi-app" "%USERPROFILE%\impertisi-equipe" "%USERPROFILE%\impertisi-orcamento"
```

O instalador copia a biblioteca para design-system/ de cada projeto, sem sobrescrever arquivos existentes diferentes. Não edita arquivos de aplicação, não faz commit e não publica. Confirme os caminhos dos seus projetos locais antes de executar.

Para usar o componente React posteriormente, importe src/Icon.tsx e tokens/tokens.css com cuidado: os tokens incluem variáveis globais da galeria. Nenhuma migração de componentes existentes foi realizada.
