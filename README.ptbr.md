<div align="center">
  <a href="https://sweettime.site">
    <img src="logo.png" alt="Logo do Sweet Time EQ" width="128">
  </a>

  <h1>Sweet Time EQ</h1>

  <a href="https://sweettime.site">
    <img src="https://img.shields.io/badge/Abrir-sweettime.site-8ecae6?style=for-the-badge" alt="Abrir sweettime.site">
  </a>
  <a href="README.en.md">
    <img src="https://img.shields.io/badge/Read in-English-8ecae6?style=for-the-badge" alt="Read in English">
  </a>
</div>

Sweet Time é um equalizador um pouco mais inteligente do que os demais, com interface inspirada na estética visual do álbum *Nurture*, de Porter Robinson.

> Versão 1.0F.

## Recursos principais

- **Filtros:** até 15 filtros (Peaking, Low Shelf e High Shelf - pois você não precisa de mais do que isso), edição direta no gráfico, tabela paramétrica, preamp automático, bypass rápido e importação/exportação em `filters.txt`.
- **Curvas e alvos:** inclui JM-1 (com ajuste de tilt e shelf de graves), Natural, Em V, Basshead, Energético, Musical, Etymotic, Harman Over-Ear, DF 5128 e a incrível Escolha do criador para o GK Kunten, além de curvas personalizadas e uso de qualquer fone da base como alvo.
- **Catálogo e compatibilidade:** mais de 10.000 modelos (IEMs, over-ears, earbuds e TWS) com detecção automática do sistema de medição (IEC 711 / GRAS RA0045, B&K 5128 / 4620, HEAD HMS II.3, SBAF...), aplicando e adaptando o alvo certo a cada um.
- **Reprodução e integração:** reprodução local com EQ em tempo real, exportação em WAV, app para Windows (via Equalizer APO, equalizando todo o som do sistema) e extensão de navegador (Opera, Chrome, Brave, Firefox) com lista de exceções e proteção anti-estouro.

## Créditos e fontes

- **Motor:** [squiglink/lab](https://github.com/squiglink/lab) e [AutoEq](https://github.com/jaakkopasanen/AutoEq).
- **Referências técnicas:** [Headphones.com (JM-1)](https://forum.headphones.com/t/understanding-the-headphones-com-iem-measurements/23607), [RTINGS (Changelogs 2.1)](https://www.rtings.com/headphones/tests/changelogs/2-1), [Acoustic Today (Spring 2022)](https://acousticstoday.org/issues/2022AT/Spring2022/files/basic-html/page63.html) e [Etymotic ER4SR](https://etymotic.com/product/er4sr-earphones).
- **Bases de medição:** Auriculares Argentina, SBAF, Rtings, Innerfidelity, Legacy, [AutoEq](https://github.com/jaakkopasanen/AutoEq) e medições da comunidade.
- **Direção visual:** inspirada em *Nurture*, de Porter Robinson.
- **Agradecimento especial:** Leonardo Drummond, proprietário do canal [MindTheHeadphone](https://www.youtube.com/mindtheheadphone) - inspiração inicial graças ao EQ da Kuba.

## Como funciona

Mede a resposta do fone em 240 pontos, compara com a curva-alvo escolhida e calcula a diferença entre as duas. Em cima dessa diferença, o motor monta um shelf de graves, um shelf de agudos e picos onde o erro é maior. Ajusta frequência, ganho e Q de todos os filtros juntos, por mínimos quadrados usando [Levenberg-Marquardt Algorithm](https://en.wikipedia.org/wiki/Levenberg–Marquardt_algorithm). Ganhos grandes são penalizados, para um filtro não anular o outro.

É um motor próprio, de cerca de 60 linhas. Do AutoEq (motor inicial) vêm principalmente as medições e os alvos.

### Por que a correção não é total

- Corrige só parte da diferença entre a medição e o alvo.
- Segura mais os picos do que os vales: picos costumam incomodar mais, e encher vales gasta volume desnecessariamente.
- Acima de 6 kHz corrige menos, pois a medição varia muito de unidade para unidade nessa faixa - principal motivo do motor AutoEq soar estranho.
- O gain pedido é limitado a 6 dB.
- O preamp acompanha o maior gain usado, o que evita distorções; menos reforço significa menos perda de volume.

### Limites

- A unidade medida pode ser diferente da sua. Além disso, o encaixe e [o ouvido de cada pessoa mudam os agudos](https://youtu.be/fwRmm7MDPiU?si=WVn2FQi4_tTZPBSZ).
- EQ não elimina distorção nem cria grave que o driver não entrega.
- A força da correção é uma escolha de projeto, não um número tirado de estudo - o intuito é levar qualquer fone catalogado ao seu gosto, de forma modular.
- O ajuste foi conferido por ouvido, em um número limitado de fones e alto-falantes - não é garantido que o seu fone de 5R$ soe melhor.
