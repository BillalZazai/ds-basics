import * as d3 from "d3";
import type { Node, Link } from "./Graph";
import { Graph } from "./Graph";
import { ContextMenu } from "./ContextMenu";

// Hide menu when clicking elsewhere
window.addEventListener("click", () => contextMenu.hideContextMenu());

const width = document.getElementById("d3Graph")?.clientWidth || 928;
const height = document.getElementById("d3Graph")?.clientHeight || 680;

console.log(height, width);

const graph = new Graph();
graph.generateBasicGraph();
console.log(graph.toString());
console.log(graph.convertEdgesToLinks());
console.log(graph.removeEdge("1", "2"));
console.log(graph.removeEdge("2", "3"));
//graph.removeNode("2")
console.log(graph.toString());
console.log(graph.convertEdgesToLinks());

const contextMenu = new ContextMenu (graph);
contextMenu.init()
/**
 * Beginning of D3 logicß
 */
const d3GraphSvg = d3
  .select("#d3Graph")
  .attr("viewBox", [-width / 2, -height / 2, width, height])
  .attr("style", "max-width: 100%; height: 100%;");

/**
 * Defining arrow head SVG
 */
d3GraphSvg
  .append("defs")
  .append("marker")
  .attr("id", "triangle") // ID to reference in links
  .attr("viewBox", "0 0 10 10") // ViewBox for the triangle
  .attr("refX", 10) // Position to align the triangle
  .attr("refY", 5)
  .attr("orient", "auto") // Auto-align the triangle with the path
  .append("path")
  .attr("d", "M 0 0 L 10 5 L 0 10 Z") // Simple triangle shape
  .attr("fill", "#FFF"); // Color of the triangle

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
 * Node configuration
 */
const nodes = graph.getNodes();
const d3NodesConfig = d3GraphSvg
  .append("g")
  .attr("stroke-width", 1.5)
  .selectAll("g ")
  .data(nodes)
  .join("g")
  .on("contextmenu", (event: any, data: Node) => {
    if (event.shiftKey) {
      event.preventDefault();
      console.log(`Shift + Right Click`);
      console.log(event);
      console.log(data);
      contextMenu.setCurrentContextNode(data);
      contextMenu.showContextMenu(event);
    }
  });
/**
 * Add drag behabiour
 */
(d3NodesConfig as d3.Selection<SVGGElement, Node, SVGGElement, unknown>).call(
  d3
    .drag<SVGGElement, Node>()
    .on("start", dragstarted)
    .on("drag", dragged)
    .on("end", dragended)
); //hmmm? there has to be a better way? Look into this if critical

// Append circles to the group
d3NodesConfig
  .append("circle")
  .attr("r", 15)
  .attr("stroke", (nodeData: Node) => nodeData.color)
  .attr("fill", (nodeData: Node) => nodeData.color);
// Append text to the group
d3NodesConfig
  .append("text")
  .attr("dy", "0.31em") // Center the text vertically
  .attr("text-anchor", "middle") // Center the text horizontally
  .text((nodeData: Node) => nodeData.id) // Display the node's ID
  .attr("fill", "white")
  .attr("font-size", "16px")
  .attr("font-weight", "bold");
/**
 * Link configuration
 */
const links = graph.convertEdgesToLinks();
const d3LinksConfig = d3GraphSvg
  .append("g")
  .attr("stroke-opacity", 0.8)
  .attr("marker-end", "arrow")
  .selectAll("line")
  .data(links)
  .join("line")
  .attr("stroke-width", 5)
  .attr("stroke", (linkData: Link) => linkData.color || "white")
  .attr("marker-end", "url(#triangle)");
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
