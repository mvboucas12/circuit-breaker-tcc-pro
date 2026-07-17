# circuit-breaker-tcc-pro

Aplicação web estática para simulação didática de curvas tempo × corrente de disjuntores termomagnéticos B, C e D.

## Recursos

- gráfico log-log responsivo com Chart.js;
- comparação simultânea das curvas B, C e D;
- cálculo por corrente nominal e múltiplo I/In;
- tabela de pontos de referência;
- exportação em CSV e PNG;
- tema claro/escuro e interface acessível;
- arquitetura modular em HTML, CSS e JavaScript ES Modules.

## Execução local

Por usar módulos ES, sirva a pasta com um servidor HTTP local. Por exemplo:

```bash
python -m http.server 8000
```

Abra `http://localhost:8000`.

## GitHub Pages

Em **Settings → Pages**, selecione **Deploy from a branch**, escolha a branch `main` e a pasta `/ (root)`. Os caminhos relativos do projeto são compatíveis com Pages.

## Aviso

Este simulador é educacional. Consulte curvas oficiais do fabricante e normas técnicas no dimensionamento real.
