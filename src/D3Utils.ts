import type { Selection, BaseType } from "d3";
import type { Link, Node } from "./Graph";

const addNodeConfigToD3 = (nodes: Node[], d3GraphInstance: Selection<BaseType, unknown, HTMLElement, any>) : Selection<SVGGElement, Node, SVGGElement, unknown>  => {
    const d3NodesConfig = d3GraphInstance.append("g")
        .attr("stroke-width", 1.5)
        .selectAll("g")
        .data(nodes)
        .join("g")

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

    return (d3NodesConfig as Selection<SVGGElement, Node, SVGGElement, unknown>);
}

const addLinkConfigToD3 = (links : Link [], d3GraphInstance: Selection<BaseType, unknown, HTMLElement, any> ) : Selection<SVGLineElement, Link, SVGGElement, unknown> => {
    const d3LinksConfig =  d3GraphInstance.append("g")
    .attr("stroke-opacity", 0.8)
    .attr("marker-end", "arrow")
    .selectAll("line")
    .data(links)
    .join("line")
    .attr("stroke-width", 5)
    .attr("stroke", (linkData: Link) => linkData.color || "white")
    .attr("marker-end", "url(#triangle)");
    return d3LinksConfig as Selection<SVGLineElement, Link, SVGGElement, unknown> ;
}

const addArrowSVGToD3 = (d3GraphInstance: Selection<BaseType, unknown, HTMLElement, any>) => {
    d3GraphInstance.append("defs")
        .append("marker")
        .attr("id", "triangle") // ID to reference in links
        .attr("viewBox", "0 0 10 10") // ViewBox for the triangle
        .attr("refX", 10) // Position to align the triangle
        .attr("refY", 5)
        .attr("orient", "auto") // Auto-align the triangle with the path
        .append("path")
        .attr("d", "M 0 0 L 10 5 L 0 10 Z") // Simple triangle shape
        .attr("fill", "#FFF"); // Color of the triangle
}

export { addArrowSVGToD3, addNodeConfigToD3, addLinkConfigToD3 }