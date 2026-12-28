const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

module.exports = function loadModule(relative, dependencies = {}, globals = {}) {
  const module = { exports: {} };
  const filename = path.resolve(__dirname, '../..', relative);
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), {
    module, exports: module.exports,
    require(name) {
      if (Object.hasOwn(dependencies, name)) return dependencies[name];
      if (name.startsWith('.')) return require(path.resolve(path.dirname(filename), name));
      return require(name);
    },
    console: { log() {}, warn() {}, error() {} }, process, Buffer,
    __dirname: path.dirname(filename), __filename: filename, ...globals,
  }, { filename });
  return module.exports;
};
