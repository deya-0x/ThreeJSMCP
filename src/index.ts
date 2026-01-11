#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";

const THREEJS_DOCS_BASE = "https://threejs.org/docs/";
const THREEJS_API_BASE = "https://threejs.org/docs/index.html#api/en/";

interface ThreeJSCategory {
  name: string;
  path: string;
  description: string;
}

const THREEJS_CATEGORIES: ThreeJSCategory[] = [
  { name: "Animation", path: "animation", description: "Animation system and clips" },
  { name: "Audio", path: "audio", description: "Audio playback and analysis" },
  { name: "Cameras", path: "cameras", description: "Camera types and controls" },
  { name: "Constants", path: "constants", description: "Three.js constants and enums" },
  { name: "Core", path: "core", description: "Core functionality and base classes" },
  { name: "Geometries", path: "geometries", description: "Built-in geometry types" },
  { name: "Helpers", path: "helpers", description: "Visual debugging helpers" },
  { name: "Lights", path: "lights", description: "Light sources" },
  { name: "Loaders", path: "loaders", description: "Asset loaders" },
  { name: "Materials", path: "materials", description: "Material types and properties" },
  { name: "Math", path: "math", description: "Math utilities and classes" },
  { name: "Objects", path: "objects", description: "3D objects and primitives" },
  { name: "Renderers", path: "renderers", description: "Rendering engines" },
  { name: "Scenes", path: "scenes", description: "Scene management" },
  { name: "Textures", path: "textures", description: "Texture handling" },
];

const server = new Server(
  {
    name: "threejs-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  const tools: Tool[] = [
    {
      name: "search_threejs_docs",
      description: "Search Three.js documentation for specific classes, methods, or concepts. Returns relevant documentation URLs and descriptions.",
      inputSchema: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Search query (e.g., 'PerspectiveCamera', 'BoxGeometry', 'WebGLRenderer')",
          },
        },
        required: ["query"],
      },
    },
    {
      name: "get_threejs_class_info",
      description: "Get detailed information about a specific Three.js class including its constructor, properties, and methods.",
      inputSchema: {
        type: "object",
        properties: {
          className: {
            type: "string",
            description: "The Three.js class name (e.g., 'PerspectiveCamera', 'BoxGeometry', 'MeshStandardMaterial')",
          },
        },
        required: ["className"],
      },
    },
    {
      name: "list_threejs_categories",
      description: "List all major categories in Three.js documentation (Cameras, Geometries, Materials, etc.)",
      inputSchema: {
        type: "object",
        properties: {},
      },
    },
    {
      name: "get_threejs_category",
      description: "Get information about a specific Three.js category and list common classes in that category.",
      inputSchema: {
        type: "object",
        properties: {
          category: {
            type: "string",
            description: "Category name (e.g., 'cameras', 'geometries', 'materials', 'lights')",
          },
        },
        required: ["category"],
      },
    },
    {
      name: "get_threejs_getting_started",
      description: "Get links and information about getting started with Three.js, including setup guides and first scene tutorials.",
      inputSchema: {
        type: "object",
        properties: {},
      },
    },
    {
      name: "explain_threejs_concept",
      description: "Get explanation of common Three.js concepts like the scene graph, rendering pipeline, coordinate systems, etc.",
      inputSchema: {
        type: "object",
        properties: {
          concept: {
            type: "string",
            description: "The concept to explain (e.g., 'scene graph', 'materials', 'lights', 'cameras', 'rendering')",
          },
        },
        required: ["concept"],
      },
    },
  ];

  return { tools };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (!args) {
    return {
      content: [
        {
          type: "text",
          text: "Error: Missing arguments",
        },
      ],
      isError: true,
    };
  }

  try {
    switch (name) {
      case "search_threejs_docs": {
        const query = String(args.query).toLowerCase();
        const results: Array<{ name: string; url: string; category: string; description: string }> = [];

        for (const category of THREEJS_CATEGORIES) {
          if (
            category.name.toLowerCase().includes(query) ||
            category.description.toLowerCase().includes(query)
          ) {
            results.push({
              name: category.name,
              url: `${THREEJS_API_BASE}${category.path}/`,
              category: "Category",
              description: category.description,
            });
          }
        }

        const classMatches = [
          { name: "PerspectiveCamera", category: "cameras", description: "Camera that uses perspective projection" },
          { name: "OrthographicCamera", category: "cameras", description: "Camera that uses orthographic projection" },
          { name: "BoxGeometry", category: "geometries", description: "Geometry for a rectangular box" },
          { name: "SphereGeometry", category: "geometries", description: "Geometry for a sphere" },
          { name: "PlaneGeometry", category: "geometries", description: "Geometry for a plane" },
          { name: "CylinderGeometry", category: "geometries", description: "Geometry for a cylinder" },
          { name: "MeshBasicMaterial", category: "materials", description: "Basic material without lighting" },
          { name: "MeshStandardMaterial", category: "materials", description: "PBR material with metalness and roughness" },
          { name: "MeshPhongMaterial", category: "materials", description: "Material for shiny surfaces" },
          { name: "WebGLRenderer", category: "renderers", description: "WebGL rendering engine" },
          { name: "Scene", category: "scenes", description: "Container for all 3D objects" },
          { name: "Mesh", category: "objects", description: "3D object combining geometry and material" },
          { name: "DirectionalLight", category: "lights", description: "Light from a distant source" },
          { name: "PointLight", category: "lights", description: "Light from a single point" },
          { name: "AmbientLight", category: "lights", description: "Globally illuminates all objects equally" },
          { name: "SpotLight", category: "lights", description: "Light emitted from a single point in one direction" },
          { name: "Vector3", category: "math", description: "3D vector class" },
          { name: "Vector2", category: "math", description: "2D vector class" },
          { name: "Quaternion", category: "math", description: "Quaternion for rotations" },
          { name: "Matrix4", category: "math", description: "4x4 matrix" },
          { name: "GLTFLoader", category: "loaders", description: "Loader for glTF 2.0 assets" },
          { name: "TextureLoader", category: "loaders", description: "Loader for image textures" },
          { name: "AnimationMixer", category: "animation", description: "Player for animations on objects" },
          { name: "Clock", category: "core", description: "Object for tracking time" },
          { name: "Raycaster", category: "core", description: "Ray casting for mouse picking" },
          { name: "BufferGeometry", category: "core", description: "Efficient geometry representation" },
          { name: "Group", category: "objects", description: "Container for grouping objects" },
        ];

        for (const classInfo of classMatches) {
          if (classInfo.name.toLowerCase().includes(query) || classInfo.description.toLowerCase().includes(query)) {
            results.push({
              name: classInfo.name,
              url: `${THREEJS_API_BASE}${classInfo.category}/${classInfo.name}`,
              category: classInfo.category,
              description: classInfo.description,
            });
          }
        }

        if (results.length === 0) {
          return {
            content: [
              {
                type: "text",
                text: `No results found for "${args.query}". Try searching for:\n- Class names (e.g., "PerspectiveCamera", "BoxGeometry")\n- Categories (e.g., "cameras", "materials", "lights")\n- Concepts (e.g., "geometry", "material", "renderer")`,
              },
            ],
          };
        }

        const resultText = results
          .map(
            (r) =>
              `**${r.name}** (${r.category})\n${r.description}\n${r.url}`
          )
          .join("\n\n");

        return {
          content: [
            {
              type: "text",
              text: `Found ${results.length} result(s) for "${args.query}":\n\n${resultText}`,
            },
          ],
        };
      }

      case "get_threejs_class_info": {
        const className = String(args.className);
        const classExamples: Record<string, { category: string; description: string; constructor: string; keyMethods: string[] }> = {
          PerspectiveCamera: {
            category: "cameras",
            description: "Camera that uses perspective projection to simulate human eye vision.",
            constructor: "new THREE.PerspectiveCamera(fov, aspect, near, far)",
            keyMethods: [
              "updateProjectionMatrix() - Updates the camera projection matrix",
              "setViewOffset() - Sets an offset in a larger viewing frustum",
            ],
          },
          OrthographicCamera: {
            category: "cameras",
            description: "Camera that uses orthographic projection (no perspective distortion).",
            constructor: "new THREE.OrthographicCamera(left, right, top, bottom, near, far)",
            keyMethods: ["updateProjectionMatrix() - Updates the camera projection matrix"],
          },
          BoxGeometry: {
            category: "geometries",
            description: "Geometry for a rectangular box.",
            constructor: "new THREE.BoxGeometry(width, height, depth, widthSegments, heightSegments, depthSegments)",
            keyMethods: [],
          },
          SphereGeometry: {
            category: "geometries",
            description: "Geometry for a sphere.",
            constructor: "new THREE.SphereGeometry(radius, widthSegments, heightSegments, phiStart, phiLength, thetaStart, thetaLength)",
            keyMethods: [],
          },
          MeshStandardMaterial: {
            category: "materials",
            description: "Standard PBR material using Metallic-Roughness workflow.",
            constructor: "new THREE.MeshStandardMaterial(parameters)",
            keyMethods: [
              "copy(material) - Copy parameters from another material",
              "dispose() - Free GPU resources",
            ],
          },
          WebGLRenderer: {
            category: "renderers",
            description: "The WebGL renderer displays your scenes using WebGL.",
            constructor: "new THREE.WebGLRenderer(parameters)",
            keyMethods: [
              "render(scene, camera) - Render a scene using a camera",
              "setSize(width, height, updateStyle) - Resizes the output canvas",
              "setPixelRatio(value) - Sets device pixel ratio",
            ],
          },
          Scene: {
            category: "scenes",
            description: "Container that holds all objects, lights, and cameras in the scene graph.",
            constructor: "new THREE.Scene()",
            keyMethods: [
              "add(object) - Adds an object to the scene",
              "remove(object) - Removes an object from the scene",
            ],
          },
          Mesh: {
            category: "objects",
            description: "Class representing triangular polygon mesh based objects.",
            constructor: "new THREE.Mesh(geometry, material)",
            keyMethods: [
              "raycast(raycaster, intersects) - Get intersections with a ray",
            ],
          },
          DirectionalLight: {
            category: "lights",
            description: "Light that gets emitted in a specific direction (like sunlight).",
            constructor: "new THREE.DirectionalLight(color, intensity)",
            keyMethods: [],
          },
          GLTFLoader: {
            category: "loaders",
            description: "Loader for glTF 2.0 resources.",
            constructor: "new THREE.GLTFLoader()",
            keyMethods: [
              "load(url, onLoad, onProgress, onError) - Load a glTF file",
              "parse(data, path, onLoad, onError) - Parse glTF data",
            ],
          },
          Vector3: {
            category: "math",
            description: "Class representing a 3D vector with x, y, z components.",
            constructor: "new THREE.Vector3(x, y, z)",
            keyMethods: [
              "set(x, y, z) - Sets components",
              "add(v) - Adds vector v",
              "sub(v) - Subtracts vector v",
              "normalize() - Normalizes the vector",
              "cross(v) - Cross product with v",
              "dot(v) - Dot product with v",
              "length() - Computes length",
            ],
          },
          Raycaster: {
            category: "core",
            description: "Used for mouse picking and collision detection via raycasting.",
            constructor: "new THREE.Raycaster(origin, direction, near, far)",
            keyMethods: [
              "setFromCamera(coords, camera) - Updates ray from camera and mouse position",
              "intersectObject(object, recursive) - Checks intersections with an object",
              "intersectObjects(objects, recursive) - Checks intersections with objects array",
            ],
          },
        };

        const info = classExamples[className];
        if (!info) {
          return {
            content: [
              {
                type: "text",
                text: `Class "${className}" not found in database. Try using search_threejs_docs to find the correct class name.\n\nDocumentation URL: ${THREEJS_DOCS_BASE}`,
              },
            ],
          };
        }

        const methodsText = info.keyMethods.length > 0
          ? `\n\n**Key Methods:**\n${info.keyMethods.map((m) => `- ${m}`).join("\n")}`
          : "";

        return {
          content: [
            {
              type: "text",
              text: `**${className}**\n\n${info.description}\n\n**Constructor:**\n\`\`\`javascript\n${info.constructor}\n\`\`\`${methodsText}\n\n**Documentation:** ${THREEJS_API_BASE}${info.category}/${className}`,
            },
          ],
        };
      }

      case "list_threejs_categories": {
        const categoryList = THREEJS_CATEGORIES.map(
          (cat) => `**${cat.name}** - ${cat.description}\n${THREEJS_API_BASE}${cat.path}/`
        ).join("\n\n");

        return {
          content: [
            {
              type: "text",
              text: `Three.js Documentation Categories:\n\n${categoryList}`,
            },
          ],
        };
      }

      case "get_threejs_category": {
        const category = String(args.category).toLowerCase();
        const categoryInfo = THREEJS_CATEGORIES.find(
          (c) => c.name.toLowerCase() === category || c.path.toLowerCase() === category
        );

        if (!categoryInfo) {
          return {
            content: [
              {
                type: "text",
                text: `Category "${args.category}" not found. Use list_threejs_categories to see available categories.`,
              },
            ],
          };
        }

        const commonClasses: Record<string, string[]> = {
          cameras: ["PerspectiveCamera", "OrthographicCamera", "ArrayCamera"],
          geometries: ["BoxGeometry", "SphereGeometry", "PlaneGeometry", "CylinderGeometry", "TorusGeometry", "BufferGeometry"],
          materials: ["MeshBasicMaterial", "MeshStandardMaterial", "MeshPhongMaterial", "MeshPhysicalMaterial", "ShaderMaterial"],
          lights: ["DirectionalLight", "PointLight", "SpotLight", "AmbientLight", "HemisphereLight"],
          loaders: ["GLTFLoader", "TextureLoader", "ObjectLoader", "FileLoader"],
          renderers: ["WebGLRenderer", "WebGL1Renderer"],
          math: ["Vector3", "Vector2", "Matrix4", "Quaternion", "Euler", "Box3"],
          objects: ["Mesh", "Group", "Line", "Points", "Sprite"],
        };

        const classes = commonClasses[categoryInfo.path] || [];
        const classList = classes.length > 0
          ? `\n\n**Common Classes:**\n${classes.map((c) => `- ${c}`).join("\n")}`
          : "";

        return {
          content: [
            {
              type: "text",
              text: `**${categoryInfo.name}**\n\n${categoryInfo.description}${classList}\n\n**Documentation:** ${THREEJS_API_BASE}${categoryInfo.path}/`,
            },
          ],
        };
      }

      case "get_threejs_getting_started": {
        return {
          content: [
            {
              type: "text",
              text: `**Getting Started with Three.js**

**Installation:**
\`\`\`bash
npm install three
\`\`\`

**Basic Scene Setup:**
\`\`\`javascript
import * as THREE from 'three';

// Create scene
const scene = new THREE.Scene();

// Create camera
const camera = new THREE.PerspectiveCamera(
  75, // Field of view
  window.innerWidth / window.innerHeight, // Aspect ratio
  0.1, // Near clipping plane
  1000 // Far clipping plane
);
camera.position.z = 5;

// Create renderer
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Create a cube
const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

// Add light
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 5, 5);
scene.add(light);

// Animation loop
function animate() {
  requestAnimationFrame(animate);
  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;
  renderer.render(scene, camera);
}
animate();
\`\`\`

**Resources:**
- Creating a scene: https://threejs.org/docs/#manual/en/introduction/Creating-a-scene
- Installation: https://threejs.org/docs/#manual/en/introduction/Installation
- Drawing lines: https://threejs.org/docs/#manual/en/introduction/Drawing-lines
- Official examples: https://threejs.org/examples/

**Main Documentation:** ${THREEJS_DOCS_BASE}`,
            },
          ],
        };
      }

      case "explain_threejs_concept": {
        const concept = String(args.concept).toLowerCase();
        const concepts: Record<string, string> = {
          "scene graph": `**Scene Graph**

The scene graph is a tree structure that represents the spatial relationships between objects in your 3D scene. In Three.js:

- **Scene** is the root node
- Objects can be added to the scene or to other objects
- Child objects inherit transformations (position, rotation, scale) from their parents
- Use **Group** to organize related objects together

Example:
\`\`\`javascript
const scene = new THREE.Scene();
const group = new THREE.Group();
scene.add(group);

const cube1 = new THREE.Mesh(geometry, material);
const cube2 = new THREE.Mesh(geometry, material);
group.add(cube1);
group.add(cube2);

// Rotating the group rotates both cubes
group.rotation.y = Math.PI / 4;
\`\`\``,

          materials: `**Materials**

Materials define how surfaces appear when rendered. Three.js offers several material types:

- **MeshBasicMaterial** - No lighting, flat color
- **MeshLambertMaterial** - Diffuse lighting only (matte surfaces)
- **MeshPhongMaterial** - Specular highlights (shiny surfaces)
- **MeshStandardMaterial** - PBR material (physically-based rendering)
- **MeshPhysicalMaterial** - Advanced PBR with clearcoat, transmission
- **ShaderMaterial** - Custom GLSL shaders

Most materials need lights to be visible (except MeshBasicMaterial).`,

          lights: `**Lights**

Lights illuminate your scene. Different types serve different purposes:

- **AmbientLight** - Global illumination, no direction
- **DirectionalLight** - Parallel rays (like sunlight)
- **PointLight** - Emits from a point in all directions
- **SpotLight** - Cone of light with direction
- **HemisphereLight** - Sky/ground color gradient

Materials like MeshBasicMaterial don't react to lights. Use MeshStandardMaterial or MeshPhongMaterial for lit surfaces.`,

          cameras: `**Cameras**

Cameras define the view into your 3D scene:

- **PerspectiveCamera** - Mimics human eye, objects shrink with distance
- **OrthographicCamera** - No perspective, objects same size regardless of distance

The camera is positioned and oriented in 3D space like any other object. Common setup:
\`\`\`javascript
const camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
camera.position.set(0, 5, 10);
camera.lookAt(0, 0, 0);
\`\`\``,

          rendering: `**Rendering Pipeline**

The rendering process in Three.js:

1. **Setup**: Create renderer with \`new THREE.WebGLRenderer()\`
2. **Animation Loop**: Use requestAnimationFrame for smooth rendering
3. **Render Call**: \`renderer.render(scene, camera)\` draws the scene

Example:
\`\`\`javascript
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);

function animate() {
  requestAnimationFrame(animate);
  // Update objects here
  renderer.render(scene, camera);
}
animate();
\`\`\`

The renderer uses WebGL to draw to a canvas element.`,

          coordinates: `**Coordinate System**

Three.js uses a right-handed coordinate system:

- **X-axis**: Right (positive) / Left (negative)
- **Y-axis**: Up (positive) / Down (negative)
- **Z-axis**: Toward camera (positive) / Away (negative)

Units are arbitrary but consistent. Position, rotation, and scale properties control object transformation.`,

          geometry: `**Geometry**

Geometries define the shape of 3D objects:

- **BufferGeometry** - Efficient base class storing vertex data in GPU buffers
- **Built-in geometries**: BoxGeometry, SphereGeometry, PlaneGeometry, etc.
- **Custom geometries**: Define vertices, faces, UVs manually

Combine geometry with material to create a Mesh:
\`\`\`javascript
const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshStandardMaterial();
const mesh = new THREE.Mesh(geometry, material);
\`\`\`

Dispose of geometries when done: \`geometry.dispose()\``,
        };

        const explanation = concepts[concept];
        if (!explanation) {
          const availableConcepts = Object.keys(concepts).join(", ");
          return {
            content: [
              {
                type: "text",
                text: `Concept "${args.concept}" not found. Available concepts: ${availableConcepts}`,
              },
            ],
          };
        }

        return {
          content: [
            {
              type: "text",
              text: explanation,
            },
          ],
        };
      }

      default:
        return {
          content: [
            {
              type: "text",
              text: `Unknown tool: ${name}`,
            },
          ],
          isError: true,
        };
    }
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Three.js MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
