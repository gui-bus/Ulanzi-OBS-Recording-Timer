# OBS Recording Timer para Ulanzi

[English](README.md) | [Português (Brasil)](README.pt-BR.md)

Veja o tempo de gravação do OBS diretamente em um botão do Ulanzi D200X, sem precisar alternar de janela durante vídeos e sessões longas.

**O botão funciona apenas como visor. Pressioná-lo não inicia, encerra, pausa nem retoma a gravação.** Continue usando seus controles atuais.

## Como aparece no botão

| Estado do OBS | Exemplo de tempo | Texto | Indicador |
| --- | --- | --- | --- |
| Conectado, sem gravar | `00:00:00` | Em espera | Cinza |
| Gravando | `01:20:23` | Gravando | Vermelho |
| Gravação pausada | `01:20:23` | Pausado | Amarelo |
| Desconectado | `--:--:--` | Sem conexão | Cinza |
| Autenticação recusada | `--:--:--` | Senha inválida | Cinza |

A interface de configuração e os textos do botão estão em português nesta versão.

## Funcionalidades

- Tempo em `HH:MM:SS`, consultado diretamente no OBS, sem cronômetro independente.
- Consulta do estado a cada segundo e atualização solicitada quando o OBS informa mudanças na gravação.
- Indicadores de gravação e pausa com cores personalizáveis.
- Tentativas de reconexão automática a cada três segundos após uma desconexão.
- Autenticação compatível com OBS WebSocket v5.
- Personalização de fonte, tamanho, fundo, texto e cores dos estados.
- Ajuste automático do texto à largura do botão.
- Configurações e conexão com o OBS independentes para cada instância do botão.
- Sem assinatura, serviço externo ou programa adicional rodando em segundo plano.

Ao encerrar a gravação, o visor volta a `00:00:00`. Quando perde a conexão, mostra traços para não deixar um tempo antigo parecendo atualizado. Os milissegundos do OBS são omitidos; um pequeno atraso de atualização é normal devido à consulta a cada segundo.

## Requisitos e compatibilidade

| Componente | Requisito / situação |
| --- | --- |
| Dispositivo | Funcionamento confirmado pelo usuário no Ulanzi D200X |
| Ulanzi Studio | Mínimo declarado no manifesto: 3.0.11, conforme a base de compatibilidade do SDK |
| OBS | Servidor WebSocket v5 habilitado; porta padrão `4455` |
| Instalação | Instalador para Windows incluído |
| Node.js / npm | Necessários apenas para os comandos de desenvolvimento |

O manifesto não restringe outros dispositivos Ulanzi, mas eles ainda não foram validados. Ele também declara suporte a macOS; porém, o projeto não inclui instalador para macOS e essa plataforma não foi testada. O caminho de instalação confirmado abaixo é do Windows.

## Instalação no Windows

### Opção A: baixar o código do projeto

1. No GitHub, use **Code → Download ZIP** e extraia o arquivo. Se preferir, clone o repositório com Git.
2. Feche completamente o Ulanzi Studio, inclusive pelo ícone na bandeja perto do relógio do Windows.
3. Abra o PowerShell na pasta extraída do projeto.
4. Execute:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\install.ps1
```

O instalador copia o plugin para:

```text
%APPDATA%\Ulanzi\UlanziDeck\Plugins\com.ulanzi.obsrecordingtimer.ulanziPlugin
```

Ele não atribui um botão físico nem altera os botões existentes. Se a pasta desse plugin já existir, cria uma cópia de segurança com data e hora antes de copiar os arquivos novos.

### Opção B: baixar uma versão empacotada

Se o mantenedor tiver publicado arquivos em uma release, baixe **os dois arquivos**, `OBS-Recording-Timer-1.0.0.zip` e `install.ps1`, para a mesma pasta. Abra o PowerShell nessa pasta e execute:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1
```

Não é necessário extrair o ZIP do plugin antes. Esse arquivo é um ZIP comum, acompanhado de um instalador por cópia de pasta, e não um pacote do Ulanzi Marketplace. Não dependa da opção de importar extensões dentro do aplicativo para instalar esse ZIP.

### Opção C: instalação manual

Copie a pasta inteira `com.ulanzi.obsrecordingtimer.ulanziPlugin` para `%APPDATA%\Ulanzi\UlanziDeck\Plugins`.

A estrutura final deve ficar assim:

```text
Plugins/
└── com.ulanzi.obsrecordingtimer.ulanziPlugin/
    ├── manifest.json
    ├── plugin/
    ├── property-inspector/
    ├── resources/
    ├── libs/
    └── SDK-LICENSE.txt
```

O arquivo `manifest.json` precisa ficar diretamente dentro da pasta do plugin, sem uma segunda pasta de mesmo nome aninhada.

## Configurar o OBS e adicionar o botão

1. Abra o OBS e acesse **Ferramentas → Configurações do servidor WebSocket**. Em inglês: **Tools → WebSocket Server Settings**.
2. Habilite o servidor WebSocket, confira a porta e obtenha a senha nas informações de conexão. Mantenha a autenticação habilitada se estiver usando senha.
3. Abra novamente o Ulanzi Studio.
4. Na lista de ações, procure a categoria **OBS Recording Timer**.
5. Arraste **Tempo de gravação** para um botão vazio.
6. Selecione esse botão e preencha:

| Campo | O que informar | Exemplo com OBS no mesmo computador |
| --- | --- | --- |
| Endereço do OBS | Somente o nome ou IP do computador | `127.0.0.1` |
| Porta | Porta do servidor WebSocket do OBS | `4455` |
| Senha do WebSocket | Senha obtida no OBS | Sua senha do servidor WebSocket |

7. Clique em **Salvar e conectar**.
8. Inicie uma gravação pelo OBS ou pelos seus botões atuais. O visor deve mudar de **Em espera** para **Gravando**.

No endereço, não inclua `ws://` nem a porta. Para conectar a um OBS em outro computador, informe o endereço desse computador e verifique se a porta está acessível na sua rede confiável. O cliente utiliza `ws://`; não existe opção de conexão por `wss://` nesta versão.

## Personalização

Selecione o botão no Ulanzi Studio para ajustar:

- **Fonte:** monoespaçada, Arial ou Verdana.
- **Tamanho do contador:** entre 16 e 34 pixels na imagem interna de 144 × 144. O desenho reduz a fonte quando necessário para caber.
- **Fundo / Texto:** cores do fundo e do tempo.
- **Gravando / Pausado / Em espera:** cores do indicador e do texto de cada estado.

Clique em **Salvar e conectar** para aplicar. Salvar as configurações reconecta o cliente do OBS daquele botão. Não existe opção de ação ao pressionar.

## Solução de problemas

| Sintoma | O que verificar |
| --- | --- |
| O plugin não aparece | Feche totalmente e reabra o Ulanzi Studio. Confira o caminho de instalação, a posição do `manifest.json` e a versão do aplicativo. |
| `Sem conexão` | Abra o OBS, habilite o servidor WebSocket e confira endereço, porta e possíveis bloqueios do firewall local. |
| `Senha inválida` | Copie novamente a senha do WebSocket no OBS e salve as configurações do botão. |
| `Erro no OBS` | Ocorreu um erro de protocolo ou de consulta. Confira o servidor WebSocket v5 e aguarde a reconexão. |
| O tempo demora um pouco para atualizar | As consultas ocorrem a cada segundo. Uma perda persistente de comunicação acaba substituindo o tempo por traços após o limite de espera da consulta. |
| A gravação está pausada | O visor segue o tempo e o estado de pausa fornecidos pelo OBS. Se não conseguir pausar no próprio OBS, confira o suporte a pausa nas configurações de gravação. |
| Apertar o botão não faz nada | É o comportamento esperado: o botão serve apenas como visor. |

## Atualização e remoção

Para atualizar, feche o Ulanzi Studio, execute o instalador da versão nova e abra o aplicativo novamente. Confira o botão e suas configurações depois da atualização.

Para remover, retire a ação de timer dos seus botões, feche o Ulanzi Studio e exclua apenas a pasta `com.ulanzi.obsrecordingtimer.ulanziPlugin` de seu diretório `Plugins`. As pastas de backup com data e hora criadas pelo instalador podem ser removidas separadamente quando não forem mais necessárias.

## Privacidade

As configurações de conexão, incluindo a senha do OBS, são enviadas ao Ulanzi Studio para armazenamento local. O campo de senha é mascarado, mas o plugin não criptografa as configurações por conta própria. Não publique exportações de perfil do Ulanzi nem capturas de tela que exponham credenciais.

O timer se comunica com o endereço do OBS configurado e com a ponte local do Ulanzi Studio. O código próprio do plugin não possui analytics nem backend externo. O log de depuração do SDK é desabilitado em tempo de execução para evitar que esses registros incluam configurações de conexão.

## Desenvolvimento

O plugin utiliza HTML, JavaScript, Canvas, WebSocket e Web Crypto dentro do Ulanzi Studio. O SDK oficial já está incluído, portanto não é necessário executar `npm install`.

```text
com.ulanzi.obsrecordingtimer.ulanziPlugin/
├── manifest.json                 # Cadastro do plugin e da ação
├── plugin/
│   ├── app.html                  # Entrada da WebView principal
│   ├── app.js                    # Eventos Ulanzi e desenho do botão
│   └── obs.js                    # Conexão, autenticação e consultas ao OBS
├── property-inspector/           # Interface de configuração do botão
├── resources/                    # Ícone padrão
├── libs/                         # SDK oficial Ulanzi incluído
└── SDK-LICENSE.txt
scripts/
├── install.ps1                   # Instalador Windows por cópia de pasta
└── package.ps1                   # Gerador do ZIP de distribuição
tests/
└── obs.test.cjs                  # Testes com WebSocket simulado
```

Use uma versão atual do Node.js com suporte a `node --test`, Web Crypto e aos recursos globais utilizados pelos testes. A suíte foi executada com Node.js 26.13.0.

```powershell
npm test
npm run build
```

O comando de build precisa do Windows PowerShell e gera:

```text
dist/
├── OBS-Recording-Timer-1.0.0.zip
└── install.ps1
```

Os testes verificam formatação, pausa, espera, desconexão, autenticação, consultas, eventos de gravação, reconexão, limites de espera, limpeza de recursos e ausência de ação ao pressionar. O WebSocket é simulado: os testes não controlam o OBS nem um dispositivo físico.

Para conferir no hardware, compare o visor com o OBS durante uma gravação, pause e retome pelos controles existentes, encerre a gravação e feche/reabra o OBS para verificar a reconexão.

## Como contribuir

Issues e pull requests são bem-vindos. Ao relatar um problema, informe dispositivo, sistema operacional, versões do Ulanzi Studio e do OBS, comportamento observado e passos para reproduzir. Remova senhas e dados privados de imagens e logs.

Mantenha a ação apenas como visor, execute `npm test` ao alterar comportamentos e explique quais dispositivos ou sistemas operacionais você testou.

## Publicar uma versão no GitHub

1. Inclua o código, os dois READMEs, `LICENSE` e `THIRD_PARTY_NOTICES.md` no repositório.
2. Execute `npm test` e `npm run build`.
3. Crie uma release no GitHub correspondente à versão e anexe os dois arquivos gerados em `dist/`.
4. Ao alterar a versão, atualize juntos o `package.json`, o manifesto do plugin, os nomes de ZIP nos scripts e a documentação.

As pastas `dist/`, `vendor/` e `node_modules/` ficam fora do Git. A pasta `libs/` incluída no plugin deve ser publicada junto com o código. O campo `private` do `package.json` impede publicação acidental no npm; ele não impede publicar o repositório no GitHub.

## Licença e créditos

Este projeto é distribuído sob a [licença Apache 2.0](LICENSE). O [SDK oficial UlanziDeckPlugin-SDK](https://github.com/UlanziTechnology/UlanziDeckPlugin-SDK) está incluído sob sua licença Apache-2.0, preservada em [SDK-LICENSE.txt](com.ulanzi.obsrecordingtimer.ulanziPlugin/SDK-LICENSE.txt). A revisão exata está nos [avisos de terceiros](THIRD_PARTY_NOTICES.md).

A integração com o OBS segue o [protocolo OBS WebSocket v5](https://github.com/obsproject/obs-websocket/blob/master/docs/generated/protocol.md).

Este é um projeto independente da comunidade, não um plugin oficial da Ulanzi ou do OBS Studio.
