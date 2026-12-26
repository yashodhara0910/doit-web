const TOKEN_KEY = 'pt2027_token';
const STORE_KEY = 'pt2027_store_v1';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export const CATEGORIES = [
  'Academics',
  'DSA',
  'Programming',
  'Development',
  'AI',
  'Career',
  'Fitness',
  'Personal',
];

export const PRIORITIES = ['HIGH', 'MEDIUM', 'LOW'];

function todayIST() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

function addDays(dateStr, delta) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

function daysInMonth(monthStr) {
  const [y, m] = monthStr.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function defaultStore() {
  return {
    nextId: 10,
    tasks: [],
    goals: [
      {
        id: 1,
        title: 'Solve 300 DSA Problems',
        category: 'DSA',
        targetDate: '2027-12-31',
        description: 'Build strong problem-solving consistency across arrays, trees, graphs, and DP.',
        progressPercent: 0,
        status: 'IN_PROGRESS',
      },
      {
        id: 2,
        title: 'Build 3 Full-Stack / AI Projects',
        category: 'Development',
        targetDate: '2027-10-31',
        description: 'Ship deployed, portfolio-ready applications with clean architecture.',
        progressPercent: 0,
        status: 'IN_PROGRESS',
      },
    ],
    habits: [
      { id: 3, name: 'Daily DSA Practice', category: 'DSA', completedDates: [] },
      { id: 4, name: 'Workout / Walk', category: 'Fitness', completedDates: [] },
      { id: 5, name: 'Read / Learn Tech', category: 'AI', completedDates: [] },
    ],
    reviews: {},
    settings: {
      ownerName: 'Yash',
      gmailRecipient: 'yashugowda617@gmail.com',
      gmailEnabled: false,
      oauthConfigured: false,
    },
  };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      const init = defaultStore();
      localStorage.setItem(STORE_KEY, JSON.stringify(init));
      return init;
    }
    return JSON.parse(raw);
  } catch {
    return defaultStore();
  }
}

function saveStore(store) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

function computeStreak(dates, today) {
  const set = new Set(dates || []);
  let currentStreak = 0;
  let cursor = set.has(today) ? today : addDays(today, -1);
  while (set.has(cursor)) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  const sorted = [...set].sort();
  let bestStreak = 0;
  let run = 0;
  let prev = null;
  for (const d of sorted) {
    if (prev && addDays(prev, 1) === d) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > bestStreak) bestStreak = run;
    prev = d;
  }
  return { currentStreak, bestStreak };
}

function getDateRange(baseDate, range) {
  if (range === 'week' || range === 'weekly') {
    const [y, m, d] = baseDate.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    const day = dt.getUTCDay();
    const diffToMon = (day + 6) % 7;
    const startDate = addDays(baseDate, -diffToMon);
    const endDate = addDays(startDate, 6);
    return { startDate, endDate };
  }
  if (range === 'month' || range === 'monthly') {
    const month = baseDate.slice(0, 7);
    return {
      startDate: `${month}-01`,
      endDate: `${month}-${String(daysInMonth(month)).padStart(2, '0')}`,
    };
  }
  return { startDate: baseDate, endDate: baseDate };
}

function pct(done, total) {
  return total > 0 ? Math.round((done / total) * 100) : 0;
}

function handleDashboard(store) {
  const today = todayIST();
  const todayTasks = store.tasks.filter((t) => t.taskDate === today);
  const todayCompleted = todayTasks.filter((t) => t.completed).length;

  const week = getDateRange(today, 'week');
  const weekTasks = store.tasks.filter((t) => t.taskDate >= week.startDate && t.taskDate <= week.endDate);
  const weekDone = weekTasks.filter((t) => t.completed).length;

  const month = getDateRange(today, 'month');
  const monthTasks = store.tasks.filter((t) => t.taskDate >= month.startDate && t.taskDate <= month.endDate);
  const monthDone = monthTasks.filter((t) => t.completed).length;

  const goalsCount = store.goals.length;
  const goalsCompleted = store.goals.filter((g) => g.status === 'COMPLETED' || g.progressPercent >= 100).length;
  const yearlyGoalPercent = goalsCount
    ? Math.round(store.goals.reduce((s, g) => s + Number(g.progressPercent || 0), 0) / goalsCount)
    : 0;

  return {
    ownerName: store.settings.ownerName || 'Yash',
    reviewSubmittedToday: Boolean(store.reviews[today]),
    todayTasks,
    todayCompleted,
    todayTotal: todayTasks.length,
    todayCompletionPercent: pct(todayCompleted, todayTasks.length),
    weeklyProgressPercent: pct(weekDone, weekTasks.length),
    monthlyProgressPercent: pct(monthDone, monthTasks.length),
    yearlyGoalPercent,
    goalsCompleted,
    goalsCount,
  };
}

function handleReports(store, range) {
  const today = todayIST();
  const { startDate, endDate } = getDateRange(today, range);
  const tasks = store.tasks.filter((t) => t.taskDate >= startDate && t.taskDate <= endDate);
  const tasksCompleted = tasks.filter((t) => t.completed).length;
  const tasksMissed = tasks.length - tasksCompleted;

  const dates = [];
  let cur = startDate;
  while (cur <= endDate) {
    dates.push(cur);
    cur = addDays(cur, 1);
  }

  let dsaProblemsSolved = 0;
  let productiveHours = 0;
  let exerciseSessions = 0;

  const dailySeries = dates.map((d) => {
    const rev = store.reviews[d];
    const hours = Number(rev?.productiveHours || 0);
    dsaProblemsSolved += Number(rev?.dsaCount || 0);
    productiveHours += hours;
    if (rev?.exercised) exerciseSessions += 1;

    const doneCount = tasks.filter((t) => t.taskDate === d && t.completed).length;
    return {
      date: d,
      label: range === 'weekly' ? d.slice(5) : d.slice(8),
      tasksCompleted: doneCount,
      hours,
    };
  });

  const elapsedDates = dates.filter((d) => d <= today);
  const totalDays = Math.max(elapsedDates.length, 1);
  const habitSummary = store.habits.map((h) => {
    const set = new Set(h.completedDates || []);
    const completedDays = elapsedDates.filter((d) => set.has(d)).length;
    return {
      id: h.id,
      name: h.name,
      category: h.category,
      completedDays,
      totalDays,
      percent: pct(completedDays, totalDays),
    };
  });

  const habitConsistencyPercent = habitSummary.length
    ? Math.round(habitSummary.reduce((s, h) => s + h.percent, 0) / habitSummary.length)
    : 0;
  const avgGoalProgress = store.goals.length
    ? Math.round(store.goals.reduce((s, g) => s + Number(g.progressPercent || 0), 0) / store.goals.length)
    : 0;

  return {
    startDate,
    endDate,
    tasksCompleted,
    tasksMissed,
    taskCompletionPercent: pct(tasksCompleted, tasks.length),
    dsaProblemsSolved,
    productiveHours: Number(productiveHours.toFixed(1)),
    exerciseSessions,
    habitConsistencyPercent,
    avgGoalProgress,
    dailySeries,
    tasks,
    habitSummary,
    goals: store.goals,
  };
}

export async function api(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const url = new URL(path, 'http://localhost');
  const pathname = url.pathname;
  const params = url.searchParams;
  const store = loadStore();
  const today = todayIST();

  if (pathname === '/api/auth/status') {
    return {
      ownerName: store.settings.ownerName || 'Yash',
      authenticated: true,
      passwordRequired: false,
    };
  }
  if (pathname === '/api/auth/login') {
    return { token: 'local-session', authenticated: true };
  }
  if (pathname === '/api/auth/logout') {
    return null;
  }

  if (pathname === '/api/dashboard') {
    return handleDashboard(store);
  }

  if (pathname === '/api/tasks' && method === 'GET') {
    const date = params.get('date') || today;
    const range = params.get('range') || 'day';
    const { startDate, endDate } = getDateRange(date, range);
    return store.tasks.filter((t) => t.taskDate >= startDate && t.taskDate <= endDate);
  }
  if (pathname === '/api/tasks' && method === 'POST') {
    const task = {
      id: store.nextId++,
      title: body.title,
      category: body.category || 'DSA',
      priority: body.priority || 'MEDIUM',
      dueDate: body.dueDate || null,
      taskDate: body.taskDate || today,
      completed: false,
    };
    store.tasks.unshift(task);
    saveStore(store);
    return task;
  }
  const taskToggleMatch = pathname.match(/^\/api\/tasks\/(\d+)\/toggle$/);
  if (taskToggleMatch && method === 'PATCH') {
    const id = Number(taskToggleMatch[1]);
    const task = store.tasks.find((t) => t.id === id);
    if (task) task.completed = !task.completed;
    saveStore(store);
    return task || null;
  }
  const taskIdMatch = pathname.match(/^\/api\/tasks\/(\d+)$/);
  if (taskIdMatch && method === 'PUT') {
    const id = Number(taskIdMatch[1]);
    const idx = store.tasks.findIndex((t) => t.id === id);
    if (idx !== -1) {
      store.tasks[idx] = { ...store.tasks[idx], ...body };
      saveStore(store);
      return store.tasks[idx];
    }
    return null;
  }
  if (taskIdMatch && method === 'DELETE') {
    const id = Number(taskIdMatch[1]);
    store.tasks = store.tasks.filter((t) => t.id !== id);
    saveStore(store);
    return null;
  }

  if (pathname === '/api/goals' && method === 'GET') {
    return store.goals;
  }
  if (pathname === '/api/goals' && method === 'POST') {
    const goal = { id: store.nextId++, ...body };
    store.goals.push(goal);
    saveStore(store);
    return goal;
  }
  const goalIdMatch = pathname.match(/^\/api\/goals\/(\d+)$/);
  if (goalIdMatch && method === 'PUT') {
    const id = Number(goalIdMatch[1]);
    const idx = store.goals.findIndex((g) => g.id === id);
    if (idx !== -1) {
      store.goals[idx] = { ...store.goals[idx], ...body };
      saveStore(store);
      return store.goals[idx];
    }
    return null;
  }
  if (goalIdMatch && method === 'DELETE') {
    const id = Number(goalIdMatch[1]);
    store.goals = store.goals.filter((g) => g.id !== id);
    saveStore(store);
    return null;
  }

  if (pathname === '/api/habits' && method === 'GET') {
    const month = params.get('month') || today.slice(0, 7);
    const totalDays = daysInMonth(month);
    return {
      month,
      today,
      daysInMonth: totalDays,
      habits: store.habits.map((h) => {
        const dates = h.completedDates || [];
        const { currentStreak, bestStreak } = computeStreak(dates, today);
        return {
          id: h.id,
          name: h.name,
          category: h.category,
          completedDates: dates,
          completedToday: dates.includes(today),
          monthCount: dates.filter((d) => d.startsWith(month)).length,
          currentStreak,
          bestStreak,
        };
      }),
    };
  }
  if (pathname === '/api/habits' && method === 'POST') {
    const habit = { id: store.nextId++, name: body.name, category: body.category || 'Personal', completedDates: [] };
    store.habits.push(habit);
    saveStore(store);
    return habit;
  }
  const habitToggleMatch = pathname.match(/^\/api\/habits\/(\d+)\/toggle$/);
  if (habitToggleMatch && method === 'POST') {
    const id = Number(habitToggleMatch[1]);
    const date = params.get('date') || today;
    const habit = store.habits.find((h) => h.id === id);
    if (habit) {
      const set = new Set(habit.completedDates || []);
      if (set.has(date)) set.delete(date);
      else set.add(date);
      habit.completedDates = [...set];
      saveStore(store);
    }
    return habit || null;
  }

  if (pathname === '/api/reviews' && method === 'GET') {
    const date = params.get('date') || today;
    return { review: store.reviews[date] || null };
  }
  if (pathname === '/api/reviews' && method === 'PUT') {
    const date = body.reviewDate || today;
    store.reviews[date] = { ...body, reviewDate: date };
    saveStore(store);
    return { review: store.reviews[date] };
  }

  if (pathname === '/api/reports' && method === 'GET') {
    return handleReports(store, params.get('range') || 'weekly');
  }

  if (pathname === '/api/settings' && method === 'GET') {
    return {
      ...store.settings,
      emailSubject: `2027 Progress Tracker — Daily Check-in (${today})`,
      emailBody: `Hi ${store.settings.ownerName || 'Yash'},\n\nTime for your 10:00 PM IST nightly review! Log your completed tasks, DSA problems, and tomorrow's focus.`,
    };
  }
  if (pathname === '/api/settings' && method === 'PUT') {
    store.settings = { ...store.settings, ...body };
    saveStore(store);
    return {
      ...store.settings,
      emailSubject: `2027 Progress Tracker — Daily Check-in (${today})`,
      emailBody: `Hi ${store.settings.ownerName || 'Yash'},\n\nTime for your 10:00 PM IST nightly review! Log your completed tasks, DSA problems, and tomorrow's focus.`,
    };
  }
  if (pathname === '/api/settings/test-email' && method === 'POST') {
    return {
      message: 'Local browser mode: use Google Apps Script (gmail-reminder) for automated 10:00 PM IST emails.',
    };
  }

  return null;
}
