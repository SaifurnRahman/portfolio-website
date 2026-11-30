import { useEffect, useState } from 'react';
import data from '../data/portfolio.json';
import { selectRows, supabaseReady } from './supabase';

// Projects and testimonials load from Supabase. The JSON file is the fallback,
// so the site still shows content if the database is unreachable.
const cache = {};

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
      .catch(() => src.fallback);
  }
  return cache[table];
}

export function useContent(table) {
  const [items, setItems] = useState(sources[table].fallback);
  useEffect(() => {
    let alive = true;
    load(table).then((rows) => alive && setItems(rows));
    return () => { alive = false; };
  }, [table]);
  return items;
}
