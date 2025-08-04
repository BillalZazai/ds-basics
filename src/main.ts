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

const contextMenu = new ContextMenu(graph);
contextMenu.init()
contextMenu.setUpdateGraphCallback(updateGraph)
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
 * Add drag behaviour
 */
d3NodesConfig.call(
  d3
    .drag<SVGGElement, Node>()
    .on("start", dragstarted)
    .on("drag", dragged)
    .on("end", dragended)
);
/**
 * Updates D3 simulation
 */
function updateGraph() {
  const nodes = graph.getNodes();
  const links = graph.convertEdgesToLinks();

  simulation.nodes(nodes);
  (simulation.force("link") as d3.ForceLink<Node, Link>).links(links);
  simulation.alpha(1).restart();
}



/**
 * Simlation Config
 */
const simulation = d3
  .forceSimulation(nodes)
  .force(
    "link",
    d3.forceLink(links).id((nodeData) => (nodeData as Node).id)
  )
  .force("charge", d3.forceManyBody())
  .force("center", d3.forceCenter())
  .force("collide", d3.forceCollide(50))
  .force("x", d3.forceX())
  .force("y", d3.forceY());

// Set the position attributes of links and nodes each time the simulation ticks.
simulation.on("tick", () => {
  d3LinksConfig
    .attr("x1", (linkData: any) => {
      const dx = linkData.target.x - linkData.source.x;
      const dy = linkData.target.y - linkData.source.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const radius = 15; // Radius of the node circle
      const offsetX = (dx / distance) * radius; // Adjust X by the radius
      return linkData.source.x + offsetX; // Move the start point forward
    })
    .attr("y1", (linkData: any) => {
      const dx = linkData.target.x - linkData.source.x;
      const dy = linkData.target.y - linkData.source.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const radius = 15; // Radius of the node circle
      const offsetY = (dy / distance) * radius; // Adjust Y by the radius
      return linkData.source.y + offsetY; // Move the start point forward
    })
    .attr("x2", (linkData: any) => {
      const dx = linkData.target.x - linkData.source.x;
      const dy = linkData.target.y - linkData.source.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const radius = 15; // Radius of the node circle
      const offsetX = (dx / distance) * radius; // Adjust X by the radius
      return linkData.target.x - offsetX; // Move the endpoint back
    })
    .attr("y2", (linkData: any) => {
      const dx = linkData.target.x - linkData.source.x;
      const dy = linkData.target.y - linkData.source.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const radius = 15; // Radius of the node circle
      const offsetY = (dy / distance) * radius; // Adjust Y by the radius
      return linkData.target.y - offsetY; // Move the endpoint back
    });
  d3NodesConfig.attr(
    "transform",
    (nodeData: Node) => `translate(${nodeData.x}, ${nodeData.y})`
  );
});
