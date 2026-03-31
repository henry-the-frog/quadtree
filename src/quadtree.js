// quadtree.js — Spatial indexing

export class Rect {
  constructor(x, y, w, h) { this.x = x; this.y = y; this.w = w; this.h = h; }
  contains(px, py) { return px >= this.x && px < this.x + this.w && py >= this.y && py < this.y + this.h; }
  intersects(other) { return !(other.x >= this.x + this.w || other.x + other.w <= this.x || other.y >= this.y + this.h || other.y + other.h <= this.y); }
}

export class QuadTree {
  constructor(boundary, capacity = 4) {
    this.boundary = boundary;
    this.capacity = capacity;
    this.points = [];
    this.divided = false;
    this.nw = null; this.ne = null; this.sw = null; this.se = null;
  }

  insert(x, y, data = null) {
    if (!this.boundary.contains(x, y)) return false;

    if (this.points.length < this.capacity && !this.divided) {
      this.points.push({ x, y, data });
      return true;
    }

    if (!this.divided) this._subdivide();

    return this.nw.insert(x, y, data) || this.ne.insert(x, y, data) ||
           this.sw.insert(x, y, data) || this.se.insert(x, y, data);
  }

  query(range) {
    const found = [];
    if (!this.boundary.intersects(range)) return found;

    for (const p of this.points) {
      if (range.contains(p.x, p.y)) found.push(p);
    }

    if (this.divided) {
      found.push(...this.nw.query(range), ...this.ne.query(range),
                 ...this.sw.query(range), ...this.se.query(range));
    }

    return found;
  }

  nearest(x, y, count = 1) {
    const all = this.all();
    all.sort((a, b) => dist(a, x, y) - dist(b, x, y));
    return all.slice(0, count);
  }

  all() {
    let result = [...this.points];
    if (this.divided) {
      result.push(...this.nw.all(), ...this.ne.all(), ...this.sw.all(), ...this.se.all());
    }
    return result;
  }

  get size() { return this.all().length; }

  _subdivide() {
    const { x, y, w, h } = this.boundary;
    const hw = w / 2, hh = h / 2;
    this.nw = new QuadTree(new Rect(x, y, hw, hh), this.capacity);
    this.ne = new QuadTree(new Rect(x + hw, y, hw, hh), this.capacity);
    this.sw = new QuadTree(new Rect(x, y + hh, hw, hh), this.capacity);
    this.se = new QuadTree(new Rect(x + hw, y + hh, hw, hh), this.capacity);
    this.divided = true;

    // Re-insert existing points
    for (const p of this.points) {
      this.nw.insert(p.x, p.y, p.data) || this.ne.insert(p.x, p.y, p.data) ||
      this.sw.insert(p.x, p.y, p.data) || this.se.insert(p.x, p.y, p.data);
    }
    this.points = [];
  }
}

function dist(p, x, y) { return Math.sqrt((p.x - x) ** 2 + (p.y - y) ** 2); }
