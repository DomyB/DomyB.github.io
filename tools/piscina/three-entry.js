// The entry point of piscina/vendor/three.min.js (see build-three.sh).
// Only what the pool scene uses is exported, so the rest of three.js is left
// out of the file. build-three.sh checks that no name used in piscina/js is
// missing here.
export {
  AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry,
  CanvasTexture, CircleGeometry, Color, ConeGeometry, CylinderGeometry,
  DirectionalLight, DoubleSide, Euler, ExtrudeGeometry, Float32BufferAttribute,
  Group, HalfFloatType, HemisphereLight, IcosahedronGeometry, InstancedMesh,
  LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, MOUSE,
  NeutralToneMapping, Path, PCFShadowMap, PerspectiveCamera, Plane,
  PlaneGeometry, PMREMGenerator, PointLight, Quaternion, Raycaster,
  RepeatWrapping, RingGeometry, Scene, ShaderMaterial, Shape, ShapeGeometry,
  SphereGeometry, SRGBColorSpace, TorusGeometry, TOUCH, Vector2, Vector3,
  Vector4, WebGLRenderer, WebGLRenderTarget,
} from "three";
export { OrbitControls } from "three/addons/controls/OrbitControls.js";
export { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
