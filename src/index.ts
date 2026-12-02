const SECTION_TOPICS: Record<string, string[]> = {
  world: ['World', 'Politics', 'Defense', 'Trade'],
  'tech-ai': ['Technology', 'AI & Science', 'Cybersecurity', 'Space'],
  markets: ['Markets', 'Trade', 'Energy', 'Law'],
  climate: ['Climate', 'Energy', 'Cities']
};

interface StoryRow {
  id: string;
  issue_no: number;
  title: string;
  date: string;
  desk: string;
  reporter: string;
  topic: string;
  read_time: string;
  summary: string;
  views: number;
  is_trending: number;
  is_top_pick: number;
  sort_order: number;
}

interface DeskRow {
  id: string;
  name: string;
  stories_count: number;
  followers_count: string;
  followers_numeric: number;
  palette_start: string;
  palette_end: string;
  initials: string;
  sort_order: number;
}

function mapStory(row: StoryRow) {
  return {
    id: row.id,
    issueNo: row.issue_no,
    title: row.title,
    date: row.date,
    desk: row.desk,
    reporter: row.reporter,
    topic: row.topic,
    readTime: row.read_time,
    summary: row.summary,
    views: row.views,
    isTrending: row.is_trending === 1,
    isTopPick: row.is_top_pick === 1
  };
}

function formatFollowers(count: number): string {
  if (count >= 1000) {
    return (count / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return String(count);
}

function mapDesk(row: DeskRow) {
  return {
    id: row.id,
    name: row.name,
    storiesCount: row.stories_count,
    followersCount: row.followers_numeric > 0 ? formatFollowers(row.followers_numeric) : row.followers_count,
    followersNumeric: row.followers_numeric,
    palette: [row.palette_start, row.palette_end],
    initials: row.initials
  };
}

function jsonResponse(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store'
    }
  });
}

async function handleApiRequest(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  console.log(JSON.stringify({ message: 'api request', method, path }));

  if (method === 'GET' && path === '/api/health') {
    const check = await env.DB.prepare('SELECT COUNT(*) AS story_count FROM stories').first<{ story_count: number }>();
    return jsonResponse({
      ok: true,
      database: 'meridian-news-db',
      storyCount: check?.story_count ?? 0
    });
  }

  if (method === 'GET' && path === '/api/stories') {
    const section = (url.searchParams.get('section') || 'read').toLowerCase();
    const topic = (url.searchParams.get('topic') || '').trim();
    const desk = (url.searchParams.get('desk') || '').trim();
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();

    const whereClauses: string[] = [];
    const params: (string | number)[] = [];

    const sectionTopics = SECTION_TOPICS[section];
    if (sectionTopics && sectionTopics.length > 0) {
      const placeholders = sectionTopics.map(() => '?').join(', ');
      whereClauses.push(`topic IN (${placeholders})`);
      params.push(...sectionTopics);
    }

    if (topic && topic !== 'All') {
      whereClauses.push('topic = ?');
      params.push(topic);
    }

    if (desk) {
      whereClauses.push('LOWER(desk) LIKE ?');
      params.push(`%${desk.toLowerCase()}%`);
    }

    if (q) {
      whereClauses.push('(LOWER(title) LIKE ? OR LOWER(desk) LIKE ? OR LOWER(reporter) LIKE ? OR LOWER(topic) LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
    const sql = `SELECT * FROM stories ${whereSql} ORDER BY sort_order ASC`;

    const stmt = params.length > 0 ? env.DB.prepare(sql).bind(...params) : env.DB.prepare(sql);
    const result = await stmt.all<StoryRow>();
    const stories = (result.results || []).map(mapStory);

    return jsonResponse({
      section,
      total: stories.length,
      stories
    });
  }

  const storyMatch = path.match(/^\/api\/stories\/([^/]+?)(?:\/(view))?$/);
  if (storyMatch) {
    const storyId = decodeURIComponent(storyMatch[1]);
    const isViewPost = storyMatch[2] === 'view';

    if (isViewPost && method === 'POST') {
      const updated = await env.DB.prepare(
        'UPDATE stories SET views = views + 1 WHERE id = ? RETURNING id, views'
      )
        .bind(storyId)
        .first<{ id: string; views: number }>();

      if (!updated) {
        return jsonResponse({ error: 'Story not found' }, 404);
      }
      return jsonResponse(updated);
    }

    if (!isViewPost && method === 'GET') {
      const row = await env.DB.prepare('SELECT * FROM stories WHERE id = ?').bind(storyId).first<StoryRow>();
      if (!row) {
        return jsonResponse({ error: 'Story not found' }, 404);
      }
      ctx.waitUntil(
        env.DB.prepare('UPDATE stories SET views = views + 1 WHERE id = ?').bind(storyId).run()
      );
      return jsonResponse({ story: mapStory({ ...row, views: row.views + 1 }) });
    }
  }

  if (method === 'GET' && path === '/api/desks') {
    const result = await env.DB.prepare('SELECT * FROM desks ORDER BY sort_order ASC').all<DeskRow>();
    return jsonResponse({
      desks: (result.results || []).map(mapDesk)
    });
  }

  const deskFollowMatch = path.match(/^\/api\/desks\/([^/]+)\/follow$/);
  if (deskFollowMatch && method === 'POST') {
    const deskId = decodeURIComponent(deskFollowMatch[1]);
    let body: { action?: string } = {};
    try {
      body = await request.json<{ action?: string }>();
    } catch {
      body = { action: 'follow' };
    }
    const delta = body.action === 'unfollow' ? -1 : 1;
    const updated = await env.DB.prepare(
      'UPDATE desks SET followers_numeric = MAX(0, followers_numeric + ?) WHERE id = ? RETURNING *'
    )
      .bind(delta, deskId)
      .first<DeskRow>();

    if (!updated) {
      return jsonResponse({ error: 'Desk not found' }, 404);
    }
    return jsonResponse({ desk: mapDesk(updated) });
  }

  if (method === 'GET' && path === '/api/about') {
    const [countRow, factsRes] = await Promise.all([
      env.DB.prepare('SELECT COUNT(*) AS count FROM stories').first<{ count: number }>(),
      env.DB.prepare('SELECT id, fact FROM newsroom_facts ORDER BY id ASC').all<{ id: number; fact: string }>()
    ]);
    return jsonResponse({
      storyCount: countRow?.count ?? 0,
      facts: (factsRes.results || []).map((r) => r.fact)
    });
  }

  if (method === 'GET' && path === '/api/facts/random') {
    const factRow = await env.DB.prepare('SELECT fact FROM newsroom_facts ORDER BY RANDOM() LIMIT 1').first<{ fact: string }>();
    return jsonResponse({ fact: factRow?.fact ?? '' });
  }

  if (method === 'POST' && path === '/api/tips') {
    let payload: { topic?: string; message?: string };
    try {
      payload = await request.json<{ topic?: string; message?: string }>();
    } catch {
      return jsonResponse({ error: 'Invalid JSON body' }, 400);
    }
    const tipTopic = (payload.topic || 'General').trim().slice(0, 60);
    const tipMessage = (payload.message || '').trim().slice(0, 1000);
    if (!tipMessage) {
      return jsonResponse({ error: 'Tip message is required' }, 400);
    }
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    await env.DB.prepare('INSERT INTO news_tips (id, topic, message, created_at) VALUES (?, ?, ?, ?)')
      .bind(id, tipTopic, tipMessage, createdAt)
      .run();

    return jsonResponse({ id, topic: tipTopic, createdAt }, 201);
  }

  return jsonResponse({ error: 'API route not found' }, 404);
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApiRequest(request, env, ctx);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error(JSON.stringify({ message: 'api error', path: url.pathname, error: message }));
        return jsonResponse({ error: 'Internal server error' }, 500);
      }
    }

    return env.ASSETS.fetch(request);
  }
} satisfies ExportedHandler<Env>;
