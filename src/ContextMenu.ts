import type { Graph, Node } from "./Graph";
interface ContextMenuOption {
  title: string;
  action: Function;
}
export class ContextMenu {
  currentContextMenuNode: Node | null = null;
  contextMenuOptions: ContextMenuOption[] = [
    {
      title: "Add Node",
      action: (element: any, data: any, index: number) => {
        console.log("You clicked the add button!", element);
        console.log("The data for this circle is: " + data);
        console.log(this.currentContextMenuNode);
        console.log(this.graph);
        const newNode: Node = this.graph.generateNextNode()     
        this.graph.addNode(newNode)
        if (this.currentContextMenuNode) {
          this.graph.addEdge(this.currentContextMenuNode, newNode, Math.random() * 100, "white")

        }
        console.log(this.graph)
        this.hideContextMenu();
        if (this.updateGraphCallback) {
          this.updateGraphCallback();
        }
      },
    },
    {
      title: "Remove Node",
      action: (element: any, data: any, index: number) => {
        console.log("You have clicked the remove button!", element);
        console.log("The data for this circle is: " + data);
        console.log(this.currentContextMenuNode);
        console.log(this.graph);
        this.hideContextMenu();
        if (this.updateGraphCallback) {
          this.updateGraphCallback();
        }
      },
    },
  ];
  graph: Graph;

  constructor(graph: Graph) {
    this.graph = graph;
  }
  resetCurrentContextNode() {
    this.currentContextMenuNode = null;
  }
  setCurrentContextNode(node: Node | null) {
    this.currentContextMenuNode = node;
  }

  generateContextMenuHTMLList(): HTMLElement[] {
    return this.contextMenuOptions.map((contextMenuElement: any) => {
      const listElement: HTMLElement = document.createElement("li");
      listElement.innerHTML = `<button class='w-full px-4 py-2 text-left hover:bg-gray-200' >${contextMenuElement.title}</button>`;
      listElement.addEventListener("click", contextMenuElement.action);
      return listElement;
    });
  }

  showContextMenu(event: MouseEvent) {
    const { clientX, clientY } = event;
    console.log(clientX, clientY);
    const contextMenu = document.getElementById("context-menu");
    if (contextMenu) {
      contextMenu.style.left = `${event.clientX}px`;
      contextMenu.style.top = `${event.clientY}px`;
      contextMenu.style.display = "block";
    }
  }

  hideContextMenu() {
    const contextMenu = document.getElementById("context-menu");
    if (contextMenu) {
      contextMenu.style.display = "none";
      this.resetCurrentContextNode();
      //contextMenu.currentNode = null;
    }
  }


  updateGraphCallback: (() => void) | null = null;

  setUpdateGraphCallback(callback: () => void) {
    this.updateGraphCallback = callback;
  }

  init() {
    //TODO: add a fail safe check to see if the elements .context-menu or .context-menu-list have been added to html
    document
      .getElementById("context-menu-list")
      ?.append(...this.generateContextMenuHTMLList());
  }
}
