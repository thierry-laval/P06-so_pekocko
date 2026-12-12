const sanitizer = require('sanitizer');

module.exports = function sanitizeStringFields(schema) {
  const stringPaths = Object.keys(schema.paths)
    .filter(path => schema.path(path).instance === 'String');

  schema.pre('save', function() {
    for (const path of stringPaths) {
      if (typeof this[path] === 'string') {
        this[path] = sanitizer.escape(this[path]);
      }
    }
  });
};
