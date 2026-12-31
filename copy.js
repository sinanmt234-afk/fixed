// electron-builder drops "examples" folders from node_modules, so copy what the app needs into src/
const fs = require('fs');
fs.cpSync('node_modules/three/build/three.module.js', 'src/vendor/three.module.js');
fs.cpSync('node_modules/three/examples/jsm', 'src/vendor/addons', { recursive: true });
