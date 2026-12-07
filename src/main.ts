import * as d3 from "d3";
import type { Node, Link } from "./Graph";
import { Graph } from "./Graph";
import { ContextMenu } from "./ContextMenu";
import { addNodeConfigToD3, addArrowSVGToD3, addLinkConfigToD3 } from "./D3Utils";
// Hide menu when clicking elsewhere
window.addEventListener("click", () => contextMenu.hideContextMenu());

const width = document.getElementById("d3Graph")?.clientWidth || 928;
const height = document.getElementById("d3Graph")?.clientHeight || 680;

console.log(height, width);

const graph = new Graph();
graph.generateBasicGraph();
console.log(graph.toString());
console.log(graph.convertEdgesToLinks());
// console.log(graph.removeEdge("1", "2"));
// console.log(graph.removeEdge("2", "3"));
//graph.removeNode("2")
console.log(graph.toString());
console.log(graph.convertEdgesToLinks());

const contextMenu = new ContextMenu(graph, () => render());
contextMenu.init();
/**
 * Beginning of D3 logic
 */
const d3GraphSvg = d3
  .select("#d3Graph")
  .attr("viewBox", [-width / 2, -height / 2, width, height])
  .attr("style", "max-width: 100%; height: 100%;");

/**
 * Defining arrow head SVG
 */
addArrowSVGToD3(d3GraphSvg);

/**
 * Node configuration
*/
const nodes: Node[] = graph.getNodes();
const d3NodesConfig = addNodeConfigToD3(nodes, d3GraphSvg);
d3NodesConfig.on("contextmenu", (event: any, data: Node) => {
    event.preventDefault();
    console.log(event);
    console.log(data);
    contextMenu.setCurrentContextNode(data);
    contextMenu.showContextMenu(event);
});

/**
 * Link configuration
 */
const links = graph.convertEdgesToLinks();
const d3LinksConfig = addLinkConfigToD3(links, d3GraphSvg)

/**
 * Drag functions
 */
// Reheat the simulation when drag starts, and fix the subject position.
function dragstarted(event: any): void {
  if (!event.active) simulation.alphaTarget(0.3).restart();
  event.subject.fx = event.subject.x;
  event.subject.fy = event.subject.y;
}

// Update the subject (dragged node) position during drag.
function dragged(event: any): void {
  event.subject.fx = event.x;
  event.subject.fy = event.y;
}

// Restore the target alpha so the simulation cools after dragging ends.
// Unfix the subject position now that it’s no longer being dragged.
function dragended(event: any): void {
  if (!event.active) simulation.alphaTarget(0);
  event.subject.fx = null;
  event.subject.fy = null;
}

/**
 * Layers: links are drawn first so they sit underneath the nodes
 */
const linkLayer = d3GraphSvg.append("g").attr("stroke-opacity", 0.8);
const nodeLayer = d3GraphSvg.append("g").attr("stroke-width", 1.5);

let d3LinksConfig = linkLayer.selectAll<SVGLineElement, any>("line");
let d3NodesConfig = nodeLayer.selectAll<SVGGElement, Node>("g");

/**
 * Simulation config (nodes and links are supplied by render())
 */
const simulation = d3
  .forceSimulation<Node>()
  .force(
    "link",
    d3.forceLink<Node, any>().id((nodeData) => nodeData.id)
  )
  .force("charge", d3.forceManyBody())
  .force("center", d3.forceCenter())
  .force("collide", d3.forceCollide(50))
  .force("x", d3.forceX())
  .force("y", d3.forceY());

/**
 * Draws the current state of `graph`. Call it again whenever the graph changes.
 */
function render(): void {
  const nodes = graph.getNodes();
  const links: Link[] = graph.convertEdgesToLinks();

  // Nodes are keyed by id so existing nodes keep their position across renders
  d3NodesConfig = nodeLayer
    .selectAll<SVGGElement, Node>("g")
    .data(nodes, (nodeData: Node) => nodeData.id)
    .join((enter) => {
      const group = enter.append("g");
      group
        .append("circle")
        .attr("r", 15)
        .attr("stroke", (nodeData: Node) => nodeData.color)
        .attr("fill", (nodeData: Node) => nodeData.color);
      group
        .append("text")
        .attr("dy", "0.31em") // Center the text vertically
        .attr("text-anchor", "middle") // Center the text horizontally
        .text((nodeData: Node) => nodeData.id) // Display the node's ID
        .attr("fill", "white")
        .attr("font-size", "16px")
        .attr("font-weight", "bold");
      group.on("contextmenu", (event: MouseEvent, data: Node) => {
        if (event.shiftKey) {
          event.preventDefault();
          contextMenu.setCurrentContextNode(data);
          contextMenu.showContextMenu(event);
        }
      });
      group.call(
        d3
          .drag<SVGGElement, Node>()
          .on("start", dragstarted)
          .on("drag", dragged)
          .on("end", dragended)
      );
      return group;
    });

  d3LinksConfig = linkLayer
    .selectAll<SVGLineElement, any>("line")
    .data(links)
    .join("line")
    .attr("stroke-width", 5)
    .attr("stroke", (linkData: Link) => linkData.color || "white")
    .attr("marker-end", "url(#triangle)");

  simulation.nodes(nodes);
  simulation.force<d3.ForceLink<Node, any>>("link")?.links(links);
  simulation.alpha(0.5).restart();
}

// Offsets a link endpoint by the node radius so arrows stop at the circle's edge
const NODE_RADIUS = 15;
function edgeOffset(linkData: any): { ox: number; oy: number } {
  const dx = linkData.target.x - linkData.source.x;
  const dy = linkData.target.y - linkData.source.y;
  const distance = Math.sqrt(dx * dx + dy * dy) || 1; // avoid dividing by 0 when nodes overlap
  return { ox: (dx / distance) * NODE_RADIUS, oy: (dy / distance) * NODE_RADIUS };
}

// Set the position attributes of links and nodes each time the simulation ticks.
simulation.on("tick", () => {
  d3LinksConfig
    .attr("x1", (linkData: any) => linkData.source.x + edgeOffset(linkData).ox)
    .attr("y1", (linkData: any) => linkData.source.y + edgeOffset(linkData).oy)
    .attr("x2", (linkData: any) => linkData.target.x - edgeOffset(linkData).ox)
    .attr("y2", (linkData: any) => linkData.target.y - edgeOffset(linkData).oy);
  d3NodesConfig.attr(
    "transform",
    (nodeData: Node) => `translate(${nodeData.x}, ${nodeData.y})`
  );
});

// "Add Node" button at the top of the page adds an unconnected node
document.getElementById("addNode")?.addEventListener("click", () => {
  graph.createNode();
  render();
});

render();
