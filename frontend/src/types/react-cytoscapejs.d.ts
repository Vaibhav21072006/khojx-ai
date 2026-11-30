declare module 'react-cytoscapejs' {
  import { Component, CSSProperties } from 'react';
  import cytoscape, { Core, ElementDefinition } from 'cytoscape';

  export interface CytoscapeComponentProps {
    id?: string;
    elements: ElementDefinition[];
    style?: CSSProperties;
    stylesheet?: cytoscape.StylesheetStyle[] | any;
    className?: string;
    layout?: cytoscape.LayoutOptions | any;
    pan?: { x: number; y: number };
    zoom?: number;
    cy?: (cy: Core) => void;
    userPanningEnabled?: boolean;
    userZoomingEnabled?: boolean;
    boxSelectionEnabled?: boolean;
    autoungrabify?: boolean;
    autounselectify?: boolean;
    maxZoom?: number;
    minZoom?: number;
    wheelSensitivity?: number;
  }

  export default class CytoscapeComponent extends Component<CytoscapeComponentProps> {
    cy: Core;
  }
}
