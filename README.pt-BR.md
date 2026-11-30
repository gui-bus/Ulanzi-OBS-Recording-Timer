# OBS Recording Timer para Ulanzi

![Capa do projeto OBS Recording Timer para Ulanzi](docs/images/obs-recording-timer-cover.png)

[English](README.md) | [Português](README.pt-BR.md)

Acompanhe o tempo de gravação do OBS em um botão do Ulanzi D200X, sem precisar alternar de janela durante seus vídeos.

O botão funciona como visor do tempo. Seus botões atuais de gravar e pausar continuam controlando o OBS.

## Baixar e instalar

**[Baixar OBS Recording Timer para Windows](https://github.com/gui-bus/Ulanzi-OBS-Recording-Timer/releases/latest/download/OBS-Recording-Timer-1.1.0.zip)**

Você precisa do **Ulanzi Studio 3.0.11 ou superior** e do **OBS com o servidor WebSocket v5 habilitado**.

1. Baixe o ZIP pelo link acima e extraia o arquivo.
2. Feche completamente o Ulanzi Studio, inclusive pelo ícone perto do relógio do Windows.
3. Pressione **Win + R**, cole o caminho abaixo e pressione **Enter**:

   ```text
   %APPDATA%\Ulanzi\UlanziDeck\Plugins
   ```

4. Copie a pasta extraída **`com.ulanzi.obsrecordingtimer.ulanziPlugin`** para dentro dessa pasta `Plugins`.
5. Abra o Ulanzi Studio. Procure **OBS Recording Timer** na lista de ações e arraste a ação do timer para um botão vazio.
6. Siga a configuração do OBS abaixo para conectar o timer.

A pasta instalada deve conter o arquivo `manifest.json` diretamente dentro dela:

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

Use o ZIP disponível em [Releases](https://github.com/gui-bus/Ulanzi-OBS-Recording-Timer/releases). A instalação é feita por cópia da pasta; esse ZIP não é um pacote de importação do Marketplace.

### Instalar pelo PowerShell

Se preferir, baixe também o [install.ps1](https://github.com/gui-bus/Ulanzi-OBS-Recording-Timer/releases/latest/download/install.ps1) para a mesma pasta do ZIP. Feche o Ulanzi Studio, abra o PowerShell nessa pasta e execute:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1
```

O script extrai e copia o plugin automaticamente. Ao atualizar uma instalação existente, também cria um backup com data e hora. Abra novamente o Ulanzi Studio depois da instalação.

## Conectar ao OBS

1. No OBS, abra **Ferramentas → Configurações do servidor WebSocket**.
2. Habilite o servidor WebSocket. Confira a **porta** e a **senha** nas informações de conexão.
3. Selecione o botão do timer no Ulanzi Studio. Em **Language**, escolha **Português (Brasil)** e preencha:

   | Campo | Valor |
   | --- | --- |
   | **Endereço do OBS** | `127.0.0.1` se o OBS estiver no mesmo computador |
   | **Porta** | A porta do servidor WebSocket, normalmente `4455` |
   | **Senha do WebSocket** | A senha do servidor WebSocket do OBS |

4. Clique em **Salvar e conectar**.
5. Inicie uma gravação pelo OBS ou pelos seus controles atuais. O botão passará a mostrar o tempo de gravação.

Informe apenas o nome ou IP do computador no endereço, sem `ws://` e sem a porta. Para conectar ao OBS em outro computador, use o endereço dele e permita o acesso à porta do WebSocket na rede local.

## Estados do visor

| Estado | Exibição | Indicador |
| --- | --- | --- |
| Pronto | `00:00:00` · Em espera | Cinza |
| Gravando | `01:20:23` · Gravando | Vermelho |
| Pausado | `01:20:23` · Pausado | Amarelo |
| Desconectado | `--:--:--` · Sem conexão | Cinza |
| Senha incorreta | `--:--:--` · Senha inválida | Cinza |

A tabela acima mostra os textos em português. Os textos do visor acompanham o idioma escolhido em cada botão.

O timer consulta o tempo diretamente no OBS a cada segundo. Ele acompanha o estado de pausa fornecido pelo OBS e volta a `00:00:00` quando a gravação termina. A reconexão após uma desconexão é automática.

Pressionar o botão do timer não altera a gravação.

## Idioma

Selecione **English** ou **Português (Brasil)** no campo de idioma das configurações do botão. A interface muda imediatamente. Clique em **Salvar e conectar** para salvar a escolha e atualizar os textos do visor.

O idioma é salvo separadamente para cada botão. Botões já configurados na versão 1.0.0 continuam em português e mantêm conexão e aparência. Novos botões começam em inglês. O nome da ação na lista do Ulanzi Studio acompanha o idioma do aplicativo quando disponível; o seletor controla o visor e as configurações do botão.

## Aparência

Selecione o botão no Ulanzi Studio para personalizar:

- **Idioma:** inglês ou português do Brasil.
- **Fonte:** monoespaçada, Arial ou Verdana.
- **Tamanho do contador:** tamanho do tempo, entre 16 e 34.
- **Fundo / Texto:** cores do fundo e do tempo.
- **Gravando / Pausado / Em espera:** cores de cada estado.

Clique em **Salvar e conectar** para aplicar. O texto diminui automaticamente quando necessário para caber no botão.

## Solução de problemas

| Problema | Solução |
| --- | --- |
| O plugin não aparece na lista | Feche totalmente e reabra o Ulanzi Studio. Confira se `manifest.json` está diretamente dentro da pasta instalada e se a versão do Studio é 3.0.11 ou superior. |
| A pasta `Plugins` não existe | Instale e abra o Ulanzi Studio primeiro, depois confira o caminho novamente. |
| **Sem conexão** | Confira se o OBS está aberto, se o servidor WebSocket está habilitado e se endereço e porta correspondem às configurações do OBS. |
| **Senha inválida** | Copie novamente a senha do WebSocket no OBS e clique em **Salvar e conectar**. |
| **Erro no OBS** | Confira as configurações do servidor WebSocket e aguarde a reconexão automática. |
| Pequeno atraso na atualização | O visor é atualizado a cada segundo. |
| Apertar o botão não faz nada | O timer serve como visor; use seus botões atuais para controlar o OBS. |

## Atualizar ou remover

**Atualizar:** feche o Ulanzi Studio, substitua a pasta do plugin pela versão mais recente e abra o aplicativo novamente. Você também pode usar o instalador PowerShell da nova versão. Confira as configurações do timer depois da atualização.

**Remover:** retire a ação de timer dos seus botões, feche o Ulanzi Studio e exclua `com.ulanzi.obsrecordingtimer.ulanziPlugin` da pasta `Plugins`.

## Compatibilidade e privacidade

Desenvolvido para o **Ulanzi D200X no Windows**. Outros dispositivos Ulanzi e macOS não foram testados. Não é necessário instalar Node.js para usar o plugin.

As configurações são armazenadas localmente pelo Ulanzi Studio. O plugin se conecta ao servidor OBS configurado e à ponte local do Ulanzi Studio. Não possui analytics nem backend externo. Não compartilhe sua senha do OBS em perfis exportados, imagens ou logs. As conexões usam `ws://`.

## Desenvolvimento

Clone o repositório:

```powershell
git clone https://github.com/gui-bus/Ulanzi-OBS-Recording-Timer.git
cd Ulanzi-OBS-Recording-Timer
```

As traduções do visor e das configurações ficam em `plugin/i18n.js`.

O plugin usa HTML e JavaScript. O SDK Ulanzi já está incluído em `libs/`; não é necessário instalar dependências.

| Caminho | Função |
| --- | --- |
| `com.ulanzi.obsrecordingtimer.ulanziPlugin/plugin/obs.js` | Autenticação, conexão e consultas ao OBS |
| `com.ulanzi.obsrecordingtimer.ulanziPlugin/plugin/app.js` | Eventos Ulanzi e desenho do botão |
| `com.ulanzi.obsrecordingtimer.ulanziPlugin/property-inspector/` | Interface de configuração |
| `scripts/install.ps1` | Instalador Windows |
| `scripts/package.ps1` | Empacotamento da release |
| `tests/obs.test.cjs` | Testes de protocolo e do visor |

Com uma versão atual do Node.js instalada, execute:

```powershell
npm test
npm run build
```

O build funciona no Windows e gera `dist/OBS-Recording-Timer-1.1.0.zip` e `dist/install.ps1`. Para instalar a partir do código-fonte:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\install.ps1
```

Os testes utilizam WebSocket simulado para verificar autenticação, formatação, estados, reconexão, limites de espera e comportamento do botão. Para conferir alterações no dispositivo, grave, pause, retome e encerre pelo OBS; depois reinicie o OBS para verificar a reconexão.

## Contribuir

Issues e pull requests são bem-vindos. Informe dispositivo, versão do Windows, Ulanzi Studio, OBS e passos para reproduzir ao relatar um problema. Execute `npm test` antes de enviar alterações de comportamento. Mantenha a ação apenas como visor.

## Licença

[Apache 2.0](LICENSE). Inclui o [SDK oficial Ulanzi](https://github.com/UlanziTechnology/UlanziDeckPlugin-SDK); consulte os [avisos de terceiros](THIRD_PARTY_NOTICES.md). Utiliza o [protocolo OBS WebSocket v5](https://github.com/obsproject/obs-websocket/blob/master/docs/generated/protocol.md).

Plugin independente da comunidade para Ulanzi e OBS Studio.
