import { useEffect, useState } from 'react';
import data from '../data/portfolio.json';
import { selectRows, supabaseReady } from './supabase';

// Projects and testimonials load from Supabase. The JSON file is the fallback,
// so the site still shows content if the database is unreachable.
const cache = {};
const resolved = {};

const sources = {
  projects: {
    query: 'select=*&published=eq.true&order=sort_order.asc,id.asc',
    fallback: data.projects,
    map: (r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      description: r.description,
      image: r.image,
      tech: r.tech || [],
      liveUrl: r.live_url,
      githubUrl: r.github_url,
    }),
  },
  testimonials: {
    query: 'select=*&published=eq.true&order=sort_order.asc,id.asc',
    fallback: data.testimonials,
    map: (r) => ({
      id: r.id,
      name: r.name,
      role: r.role,
      content: r.content,
      rating: r.rating,
      project: r.project,
    }),
  },
};

function load(table) {
  const src = sources[table];
  if (!supabaseReady) return Promise.resolve(src.fallback);
  if (!cache[table]) {
    cache[table] = selectRows(table, src.query)
      .then((rows) => (rows.length ? rows.map(src.map) : src.fallback))
      .catch(() => src.fallback)
      .then((rows) => (resolved[table] = rows));
  }
  return cache[table];
}

// `wait: true` returns null until the real rows are known, so a list never
// shows the fallback first and then jumps when the database answers.
export function useContent(table, { wait = false } = {}) {
  const initial = resolved[table] || (!supabaseReady ? sources[table].fallback : wait ? null : sources[table].fallback);
  const [items, setItems] = useState(initial);
  useEffect(() => {
    let alive = true;
    load(table).then((rows) => alive && setItems(rows));
    return () => { alive = false; };
  }, [table]);
  return items;
}
