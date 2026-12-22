import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const { data } = JSON.parse(readFileSync(
  new URL('../.evidence/acceptance/evidence-acceptance.json', import.meta.url), 'utf8',
));

function writes(id) {
  const flow = data.flows.find(flow => flow.id === id);
  assert.ok(flow, 'Missing flow ' + id);
  return Object.fromEntries(flow.steps
    .filter(step => step.route.method.toUpperCase() === 'POST')
    .map(step => {
      const example = data.examples[step.exampleRef];
      return [example.origin.stepRef, example.value];
    }));
}

test('two distinct accepted stories satisfy the committed sprint backlog', () => {
  const s = writes('complete-sprint-stories');
  assert.equal(s.committed.request_id, s.backlog.id);
  const stories = [s.search, s.save];
  for (const story of stories) assert.equal(story.backlog_id, s.committed.id);
  assert.equal(new Set(stories.map(story => story.story_key)).size, 2);
  assert.equal(s.accepted.accepted_count, stories.length);
  assert.equal(s.accepted.accepted_count, s.backlog.required_count);
});
