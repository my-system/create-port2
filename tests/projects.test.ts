import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PROJECTS } from '../src/data/projects';
import { en } from '../src/i18n/en';
import { id } from '../src/i18n/id';

test('projects catalog contains all 8 scenes without monolith projects and with unique ids', () => {
  assert.equal(PROJECTS.length, 8);
  const ids = new Set(PROJECTS.map((p) => p.id));
  assert.equal(ids.size, PROJECTS.length);
  assert.equal(ids.has('monolith-65'), false);
  assert.equal(ids.has('monolith-bi'), false);

  const validCategories = new Set(['product-cro', 'data-bi', 'creative-webgl']);
  for (const project of PROJECTS) {
    assert.ok(validCategories.has(project.category), `Unexpected category: ${project.category}`);
    assert.ok(project.title.length > 0);
    assert.ok(project.dossier.brief.en.length > 0);
    assert.ok(project.dossier.brief.id.length > 0);
  }
});

test('all 7 uploaded showcase videos are wired into PROJECTS and exist under public/', () => {
  const videoProjects = PROJECTS.filter((p) => Boolean(p.videoUrl));
  assert.equal(videoProjects.length, 7);

  for (const project of videoProjects) {
    assert.ok(project.videoUrl?.startsWith('/videos/'));
    assert.equal(project.videoUrl?.includes('monolith'), false);
    const diskPath = path.join(process.cwd(), 'public', project.videoUrl!.slice(1));
    assert.ok(fs.existsSync(diskPath), `Missing video asset on disk: ${diskPath}`);
    assert.ok(project.thumbnailUrl.startsWith('/images/projects/'));
    const posterPath = path.join(process.cwd(), 'public', project.thumbnailUrl.slice(1));
    assert.ok(fs.existsSync(posterPath), `Missing poster asset on disk: ${posterPath}`);
  }
});

test('filtering projects by category returns balanced subsets', () => {
  const productCro = PROJECTS.filter((p) => p.category === 'product-cro');
  const dataBi = PROJECTS.filter((p) => p.category === 'data-bi');
  const creativeWebgl = PROJECTS.filter((p) => p.category === 'creative-webgl');

  assert.equal(productCro.length, 2);
  assert.equal(dataBi.length, 2);
  assert.equal(creativeWebgl.length, 4);
  assert.equal(productCro.length + dataBi.length + creativeWebgl.length, PROJECTS.length);
});

test('i18n dictionaries (en and id) expose identical top-level sections and filter keys', () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(id).sort());
  assert.deepEqual(Object.keys(en.works.filters).sort(), Object.keys(id.works.filters).sort());
  assert.equal(en.contact.projectTypes.length, id.contact.projectTypes.length);
  assert.equal(en.contact.budgets.length, id.contact.budgets.length);
});
