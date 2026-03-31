import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { QuadTree, Rect } from '../src/index.js';

describe('Insert', () => {
  it('should insert points', () => {
    const qt = new QuadTree(new Rect(0, 0, 100, 100));
    assert.equal(qt.insert(50, 50, 'center'), true);
    assert.equal(qt.size, 1);
  });
  it('should reject out of bounds', () => {
    const qt = new QuadTree(new Rect(0, 0, 100, 100));
    assert.equal(qt.insert(150, 50), false);
  });
  it('should subdivide when full', () => {
    const qt = new QuadTree(new Rect(0, 0, 100, 100), 2);
    qt.insert(10, 10); qt.insert(20, 20); qt.insert(30, 30);
    assert.equal(qt.divided, true);
    assert.equal(qt.size, 3);
  });
});

describe('Query', () => {
  it('should find points in range', () => {
    const qt = new QuadTree(new Rect(0, 0, 100, 100));
    qt.insert(10, 10, 'a'); qt.insert(50, 50, 'b'); qt.insert(90, 90, 'c');
    const results = qt.query(new Rect(0, 0, 30, 30));
    assert.equal(results.length, 1);
    assert.equal(results[0].data, 'a');
  });
  it('should find multiple points', () => {
    const qt = new QuadTree(new Rect(0, 0, 100, 100));
    for (let i = 0; i < 10; i++) qt.insert(i * 10, i * 10);
    const results = qt.query(new Rect(0, 0, 50, 50));
    assert.ok(results.length >= 4);
  });
  it('should return empty for non-overlapping range', () => {
    const qt = new QuadTree(new Rect(0, 0, 100, 100));
    qt.insert(10, 10);
    assert.equal(qt.query(new Rect(50, 50, 10, 10)).length, 0);
  });
});

describe('Nearest', () => {
  it('should find nearest point', () => {
    const qt = new QuadTree(new Rect(0, 0, 100, 100));
    qt.insert(10, 10, 'close'); qt.insert(90, 90, 'far');
    const nearest = qt.nearest(12, 12, 1);
    assert.equal(nearest[0].data, 'close');
  });
  it('should find k nearest', () => {
    const qt = new QuadTree(new Rect(0, 0, 100, 100));
    for (let i = 0; i < 20; i++) qt.insert(i * 5, i * 5);
    const nearest = qt.nearest(0, 0, 3);
    assert.equal(nearest.length, 3);
  });
});

describe('Stress', () => {
  it('should handle 1000 points', () => {
    const qt = new QuadTree(new Rect(0, 0, 1000, 1000));
    for (let i = 0; i < 1000; i++) qt.insert(Math.random() * 1000, Math.random() * 1000, i);
    assert.equal(qt.size, 1000);
    const results = qt.query(new Rect(400, 400, 200, 200));
    assert.ok(results.length > 0);
  });
});
