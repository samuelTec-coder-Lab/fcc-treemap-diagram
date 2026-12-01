const url = 'https://cdn.freecodecamp.org/testable-projects-fcc/data/tree_map/video-game-sales-data.json';

const width = 960;
const height = 570;

const svg = d3.select('#grafica')
  .append('svg')
  .attr('width', width)
  .attr('height', height);

const tooltip = d3.select('#tooltip');

const paletaColores = [
  '#4e79a7', '#f28e2c', '#e15759', '#76b7b2', '#59a14f',
  '#edc949', '#af7aa1', '#ff9da7', '#9c755f', '#bab0ab',
  '#6b9ac4', '#f4a261', '#e76f51', '#2a9d8f', '#8ab17d',
  '#e9c46a', '#b5838d', '#f28482'
];

d3.json(url).then(datos => {
  const categorias = datos.children.map(d => d.name);

  const colorScale = d3.scaleOrdinal()
    .domain(categorias)
    .range(paletaColores);

  const root = d3.hierarchy(datos)
    .eachBefore(d => {
      d.data.id = (d.parent ? d.parent.data.id + '.' : '') + d.data.name;
    })
    .sum(d => d.value)
    .sort((a, b) => b.height - a.height || b.value - a.value);

  d3.treemap()
    .size([width, height])
    .paddingInner(1)(root);

  const celdas = svg.selectAll('g')
    .data(root.leaves())
    .enter()
    .append('g')
    .attr('transform', d => `translate(${d.x0}, ${d.y0})`);

  celdas.append('rect')
    .attr('class', 'tile')
    .attr('data-name', d => d.data.name)
    .attr('data-category', d => d.data.category)
    .attr('data-value', d => d.data.value)
    .attr('width', d => d.x1 - d.x0)
    .attr('height', d => d.y1 - d.y0)
    .attr('fill', d => colorScale(d.data.category))
    .on('mouseover', (event, d) => {
      tooltip
        .style('opacity', 0.95)
        .attr('data-value', d.data.value)
        .html(
          `<strong>${d.data.name}</strong><br>` +
          `Consola: ${d.data.category}<br>` +
          `Ventas: ${d.data.value}M`
        )
        .style('left', `${event.pageX + 12}px`)
        .style('top', `${event.pageY - 28}px`);
    })
    .on('mouseout', () => {
      tooltip.style('opacity', 0);
    });

  celdas.append('text')
    .attr('class', 'etiqueta-tile')
    .selectAll('tspan')
    .data(d => d.data.name.split(/(?=[A-Z][^A-Z])/g))
    .enter()
    .append('tspan')
    .attr('x', 4)
    .attr('y', (d, i) => 12 + i * 10)
    .text(d => d);

  const legendWidth = 600;
  const legendHeight = 140;
  const columnas = 3;
  const anchoColumna = legendWidth / columnas;

  const legend = d3.select('#leyenda-contenedor')
    .append('svg')
    .attr('id', 'legend')
    .attr('width', legendWidth)
    .attr('height', legendHeight);

  const itemsLeyenda = legend.selectAll('g')
    .data(categorias)
    .enter()
    .append('g')
    .attr('transform', (d, i) => {
      const col = i % columnas;
      const fila = Math.floor(i / columnas);
      return `translate(${col * anchoColumna + 20}, ${fila * 22 + 10})`;
    });

  itemsLeyenda.append('rect')
    .attr('class', 'legend-item')
    .attr('width', 15)
    .attr('height', 15)
    .attr('fill', d => colorScale(d));

  itemsLeyenda.append('text')
    .attr('x', 22)
    .attr('y', 12)
    .style('font-size', '0.8rem')
    .text(d => d);
});
