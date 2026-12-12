const assert = require('node:assert/strict');
const test = require('node:test');
const sanitizeStringFields = require('../plugins/sanitize-string-fields');

test('sanitizes string fields in a Mongoose-compatible save hook', async () => {
  let saveHook;
  const schema = {
    paths: {
      name: { instance: 'String' },
      description: { instance: 'String' },
      heat: { instance: 'Number' },
      usersLiked: { instance: 'Array' }
    },
    path(name) {
      return this.paths[name];
    },
    pre(name, hook) {
      assert.equal(name, 'save');
      saveHook = hook;
    }
  };
  const document = {
    name: '<b>Hot</b>',
    description: 'Sweet & spicy',
    heat: 3,
    usersLiked: ['user-123']
  };

  sanitizeStringFields(schema);
  await saveHook.call(document);

  assert.equal(document.name, '&lt;b&gt;Hot&lt;/b&gt;');
  assert.equal(document.description, 'Sweet &amp; spicy');
  assert.equal(document.heat, 3);
  assert.deepEqual(document.usersLiked, ['user-123']);
});
