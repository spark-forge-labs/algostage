import type { Roadmap } from '../types';

// Original roadmap text for AlgoStage.

export const WEB_DEV_ROADMAP: Roadmap = {
  id: 'web-dev',
  title: 'Full-stack web development',
  tagline: 'From your first HTML page to a deployed full-stack app with a React front end, a Node API and a real database.',
  description:
    'For beginners and self-taught developers who want to build and ship complete web applications. You will learn semantic HTML, modern CSS layout and JavaScript, build interfaces in React, write a REST API with Node and Express, store data in PostgreSQL, add secure authentication, and deploy it all. Each stage has a project, and the roadmap ends with a full-stack capstone you can show to employers.',
  estimatedWeeks: 22,
  stages: [
    {
      id: 'html-css',
      title: 'HTML & CSS fundamentals',
      description: 'Structure content meaningfully and lay it out so it works on every screen size.',
      nodes: [
        {
          id: 'semantic-html',
          title: 'Semantic HTML and accessibility',
          kind: 'concept',
          summary:
            'HTML describes what content is, not how it looks. Using the right elements (headings, lists, buttons, forms, landmarks like nav and main) gives you keyboard support, screen-reader support and better search results for free. Accessibility is much easier to build in from the start than to retrofit.',
          outcomes: [
            'Structure a page with landmarks and a logical heading hierarchy',
            'Build accessible forms with labels, input types and validation attributes',
            'Write useful alt text and know when an image should have empty alt',
            'Navigate your own page using only the keyboard',
          ],
          estimatedHours: 8,
          resources: [
            { title: 'MDN: HTML', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML', type: 'Docs' },
            { title: 'web.dev: Learn HTML', url: 'https://web.dev/learn/html', type: 'Course' },
            { title: 'web.dev: Learn Accessibility', url: 'https://web.dev/learn/accessibility', type: 'Course' },
          ],
        },
        {
          id: 'css-layout',
          title: 'CSS layout and responsive design',
          kind: 'concept',
          summary:
            'CSS controls presentation through the cascade, specificity and the box model. Flexbox handles one-dimensional layouts like nav bars, and Grid handles two-dimensional page layouts. Design mobile-first, then use media queries and flexible units so the layout adapts to larger screens.',
          outcomes: [
            'Explain the cascade, specificity and the box model',
            'Lay out components with Flexbox and pages with CSS Grid',
            'Build a mobile-first responsive layout with media queries',
            'Use custom properties (CSS variables) for a consistent theme',
          ],
          estimatedHours: 12,
          resources: [
            { title: 'MDN: CSS', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS', type: 'Docs' },
            { title: 'web.dev: Learn CSS', url: 'https://web.dev/learn/css', type: 'Course' },
          ],
        },
        {
          id: 'landing-page-project',
          title: 'Project: responsive landing page',
          kind: 'project',
          summary: 'Build a polished, accessible marketing page with only HTML and CSS.',
          outcomes: ['Ship a responsive, accessible static page'],
          estimatedHours: 8,
          resources: [{ title: 'MDN: Accessibility', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility', type: 'Docs' }],
          projectBrief: {
            goal: 'Build a landing page for an imaginary product using only HTML and CSS, and publish it on a free static host.',
            requirements: [
              'The layout works without horizontal scrolling from 320px to 1440px wide',
              'The page uses header, nav, main and footer landmarks and a single h1',
              'Every interactive element is reachable and visibly focused with the keyboard',
              'A contact form has labelled fields and uses built-in validation (required, type="email")',
              'Colors and spacing are defined once as CSS custom properties',
            ],
            stretch: ['Add a dark theme using prefers-color-scheme', 'Score 90+ on accessibility in Lighthouse'],
          },
        },
        {
          id: 'html-css-quiz',
          title: 'HTML & CSS quiz',
          kind: 'quiz',
          summary: 'Check your understanding of structure, layout and accessibility.',
          outcomes: ['Choose the right element and layout tool'],
          estimatedHours: 0.5,
          resources: [{ title: 'MDN: CSS', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS', type: 'Docs' }],
          quiz: [
            {
              question: 'Which element should you use for a control that submits a form or triggers an action?',
              options: ['<div onclick="...">', '<span>', '<button>', '<a> with no href'],
              answer: 2,
              explanation: 'A button is focusable, keyboard-operable and announced correctly by screen readers without extra work.',
            },
            {
              question: 'You need a page layout with a header, sidebar, main area and footer arranged in rows and columns. Which tool fits best?',
              options: ['CSS Grid', 'Floats', 'Tables', 'Absolute positioning'],
              answer: 0,
              explanation: 'Grid is designed for two-dimensional layouts; Flexbox is better for arranging items along a single axis.',
            },
            {
              question: 'What does "mobile-first" CSS mean?',
              options: [
                'Only supporting phones',
                'Writing separate stylesheets per device',
                'Hiding content on small screens',
                'Writing base styles for small screens and adding min-width media queries for larger ones',
              ],
              answer: 3,
              explanation: 'Starting small keeps the default simple and layers on complexity only where there is room.',
            },
            {
              question: 'Two rules target the same element: `.card p { color: red }` and `p { color: blue }`. Which color wins?',
              options: ['Blue, because it is simpler', 'Red, because the selector is more specific', 'Whichever is written last, always', 'Neither, the browser default applies'],
              answer: 1,
              explanation: 'Specificity is compared before source order, and a class plus element beats an element alone.',
            },
          ],
        },
      ],
    },
    {
      id: 'javascript',
      title: 'JavaScript essentials',
      description: 'Learn the language of the browser, how to update the page, and how to work with asynchronous data.',
      nodes: [
        {
          id: 'js-core',
          title: 'Core JavaScript',
          kind: 'concept',
          summary:
            'JavaScript is the programming layer of the web, and later the language of your backend too. Get solid on variables with let and const, functions and closures, arrays and objects, and the array methods map, filter and reduce. Modern modules with import and export keep code organised.',
          outcomes: [
            'Use let/const, functions, arrow functions and closures confidently',
            'Transform data with map, filter, reduce, destructuring and spread',
            'Explain value vs reference for objects and arrays',
            'Split code into ES modules',
          ],
          estimatedHours: 15,
          resources: [
            { title: 'MDN: JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', type: 'Docs' },
            { title: 'The Modern JavaScript Tutorial', url: 'https://javascript.info/', type: 'Course' },
          ],
        },
        {
          id: 'dom-async',
          title: 'The DOM, events and async code',
          kind: 'concept',
          summary:
            'The DOM is the live tree of elements the browser builds from your HTML, and JavaScript can read and change it in response to events. Network requests are asynchronous, so learn promises and async/await, and use fetch to call APIs. Always handle loading and error states, not just success.',
          outcomes: [
            'Select elements, update content and handle events with addEventListener',
            'Use event delegation for lists of dynamic items',
            'Fetch JSON with async/await and handle errors with try/catch',
            'Explain the event loop at a high level',
          ],
          estimatedHours: 10,
          resources: [
            { title: 'MDN: Document Object Model', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model', type: 'Docs' },
            { title: 'MDN: Fetch API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API', type: 'Docs' },
            { title: 'MDN: Promise', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise', type: 'Docs' },
          ],
        },
        {
          id: 'vanilla-app-project',
          title: 'Project: API-powered search app',
          kind: 'project',
          summary: 'Build an interactive app in plain JavaScript that searches a free public API.',
          outcomes: ['Build a dynamic, data-driven page without a framework'],
          estimatedHours: 10,
          resources: [{ title: 'MDN: Using the Fetch API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch', type: 'Docs' }],
          projectBrief: {
            goal: 'Build a search page in vanilla JavaScript that queries a free public API (for example, a books or weather API) and displays results.',
            requirements: [
              'Results render from fetched JSON, with a visible loading state and a friendly error message on failure',
              'Searching while a previous request is still in flight never shows stale results',
              'Clicking a result shows a detail view, using event delegation on the results list',
              'The last five searches are saved in localStorage and can be re-run with one click',
            ],
            stretch: ['Debounce the search input', 'Sync the search term to the URL so results can be shared'],
          },
        },
        {
          id: 'javascript-quiz',
          title: 'JavaScript quiz',
          kind: 'quiz',
          summary: 'Check your grasp of the language and async behaviour.',
          outcomes: ['Predict what JavaScript code will do'],
          estimatedHours: 0.5,
          resources: [{ title: 'The Modern JavaScript Tutorial', url: 'https://javascript.info/', type: 'Course' }],
          quiz: [
            {
              question: 'What does `[1, 2, 3].map(x => x * 2)` return?',
              options: ['6', '[1, 2, 3]', 'undefined', '[2, 4, 6]'],
              answer: 3,
              explanation: 'map returns a new array with the callback applied to each element, leaving the original unchanged.',
            },
            {
              question: 'Inside an async function, what does `await fetch(url)` give you?',
              options: [
                'The parsed JSON body',
                'A Response object, whose body you still need to read (e.g. with response.json())',
                'A string of HTML',
                'It throws if the status is 404',
              ],
              answer: 1,
              explanation: 'fetch resolves to a Response, and it only rejects on network failure; you must check response.ok for HTTP errors.',
            },
            {
              question: 'Which declaration prevents the variable from being reassigned?',
              options: ['const', 'let', 'var', 'function'],
              answer: 0,
              explanation: 'const blocks reassignment of the binding, although the contents of a const object or array can still change.',
            },
          ],
        },
      ],
    },
    {
      id: 'react',
      title: 'React',
      description: 'Build interfaces from components, and keep the UI in sync with state.',
      nodes: [
        {
          id: 'react-components-state',
          title: 'Components, props and state',
          kind: 'concept',
          summary:
            'React lets you describe the UI as a function of state, and re-renders the right parts when state changes. Break the screen into components, pass data down through props, and keep each piece of state in the closest common parent of the components that need it. Lists need stable keys so React can track items.',
          outcomes: [
            'Write function components with JSX and props',
            'Manage local state with useState and update it immutably',
            'Lift state up to share it between sibling components',
            'Render lists with stable keys and handle controlled form inputs',
          ],
          estimatedHours: 12,
          resources: [
            { title: 'React: Learn', url: 'https://react.dev/learn', type: 'Docs' },
            { title: 'React: Thinking in React', url: 'https://react.dev/learn/thinking-in-react', type: 'Docs' },
          ],
        },
        {
          id: 'react-effects-data',
          title: 'Effects, data fetching and routing',
          kind: 'concept',
          summary:
            'Effects synchronise a component with something outside React, such as a network request or a timer. Many bugs come from effects that are not needed at all, so learn when to compute values during render instead. Add client-side routing to build multi-page apps, and set up projects with a fast build tool like Vite.',
          outcomes: [
            'Use useEffect with correct dependencies and cleanup',
            'Fetch data with loading and error states and avoid race conditions',
            'Recognise when an effect is unnecessary',
            'Set up a project with Vite and add client-side routes',
          ],
          estimatedHours: 10,
          resources: [
            { title: 'React: Synchronizing with Effects', url: 'https://react.dev/learn/synchronizing-with-effects', type: 'Docs' },
            { title: 'React: You Might Not Need an Effect', url: 'https://react.dev/learn/you-might-not-need-an-effect', type: 'Docs' },
            { title: 'Vite: Getting Started', url: 'https://vite.dev/guide/', type: 'Docs' },
          ],
        },
        {
          id: 'react-project',
          title: 'Project: kanban task board',
          kind: 'project',
          summary: 'Build a multi-column task board in React with persistent state.',
          outcomes: ['Build a stateful, multi-component React app'],
          estimatedHours: 14,
          resources: [{ title: 'React: Managing State', url: 'https://react.dev/learn/managing-state', type: 'Docs' }],
          projectBrief: {
            goal: 'Build a kanban board with To do, In progress and Done columns where tasks can be created, edited, moved and deleted.',
            requirements: [
              'Tasks are stored in one state structure and every column renders from it',
              'Tasks can be moved between columns with buttons or drag and drop, and the move is reflected immediately',
              'The board is saved to localStorage and restored on reload',
              'Empty task titles are rejected with an inline error message',
              'At least three component tests cover adding, moving and deleting a task',
            ],
            stretch: ['Add filtering by tag with the filter stored in the URL', 'Make drag and drop keyboard accessible'],
          },
        },
        {
          id: 'react-quiz',
          title: 'React quiz',
          kind: 'quiz',
          summary: 'Check your understanding of React rendering and state.',
          outcomes: ['Avoid the most common React bugs'],
          estimatedHours: 0.5,
          resources: [{ title: 'React: Learn', url: 'https://react.dev/learn', type: 'Docs' }],
          quiz: [
            {
              question: 'You call `items.push(newItem)` and then `setItems(items)`. Why might the UI not update?',
              options: [
                'push is not allowed in React',
                'setItems only accepts strings',
                'The array reference did not change, so React may skip the re-render; create a new array instead',
                'You must call forceUpdate after every state change',
              ],
              answer: 2,
              explanation: 'React compares state by reference, so mutate-then-set looks like no change. Use setItems([...items, newItem]).',
            },
            {
              question: 'Two sibling components need the same piece of state. Where should it live?',
              options: [
                'In their closest common parent, passed down as props',
                'Duplicated in both siblings',
                'In a global variable',
                'In localStorage only',
              ],
              answer: 0,
              explanation: 'Lifting state up gives a single source of truth that both siblings read from.',
            },
            {
              question: 'Why does React need a `key` prop on items rendered from a list?',
              options: [
                'For CSS styling',
                'To sort the list',
                'Keys are required for accessibility',
                'To match items between renders so state and DOM nodes stay with the right item',
              ],
              answer: 3,
              explanation: 'Stable keys (like database ids) let React reorder, insert and remove items correctly; array indexes break when order changes.',
            },
            {
              question: 'You want fullName derived from firstName and lastName state. What is the best approach?',
              options: [
                'Store fullName in state and update it in a useEffect',
                'Compute it directly during render',
                'Store it in a ref',
                'Fetch it from the server',
              ],
              answer: 1,
              explanation: 'Derived values should be calculated during render; syncing them through an effect adds an extra render and risks inconsistency.',
            },
          ],
        },
      ],
    },
    {
      id: 'backend-node',
      title: 'Backend with Node & Express',
      description: 'Understand HTTP and build a REST API that your front end can call.',
      nodes: [
        {
          id: 'http-rest',
          title: 'HTTP and REST API design',
          kind: 'concept',
          summary:
            'Every web app talks over HTTP: a method, a URL, headers and a body go out, and a status code, headers and a body come back. REST is a convention for designing APIs around resources with predictable URLs and methods. Good status codes and consistent error bodies make your API much easier to use and debug.',
          outcomes: [
            'Explain HTTP methods, status codes and headers',
            'Design resource URLs for create, read, update and delete operations',
            'Choose correct status codes such as 200, 201, 204, 400, 401, 403, 404 and 500',
            'Inspect requests in the browser network tab',
          ],
          estimatedHours: 5,
          resources: [
            { title: 'MDN: HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP', type: 'Docs' },
            { title: 'MDN: HTTP response status codes', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status', type: 'Docs' },
          ],
        },
        {
          id: 'node-express',
          title: 'Node.js and Express',
          kind: 'concept',
          summary:
            'Node runs JavaScript on the server, and Express is a small framework for routing requests to handler functions. Middleware functions run in order for each request and handle cross-cutting concerns like parsing JSON, logging and errors. Validate every input that arrives from the outside world.',
          outcomes: [
            'Set up a Node project with npm scripts and environment variables',
            'Define routes and route parameters in Express',
            'Write middleware for logging, JSON parsing and centralised error handling',
            'Validate request bodies and return helpful 400 errors',
          ],
          estimatedHours: 10,
          resources: [
            { title: 'Node.js: Learn', url: 'https://nodejs.org/en/learn', type: 'Docs' },
            { title: 'Express: Routing', url: 'https://expressjs.com/en/guide/routing.html', type: 'Docs' },
            { title: 'Express: Using middleware', url: 'https://expressjs.com/en/guide/using-middleware.html', type: 'Docs' },
          ],
        },
        {
          id: 'rest-api-project',
          title: 'Project: REST API for a notes app',
          kind: 'project',
          summary: 'Build and test a JSON API with full create, read, update and delete support.',
          outcomes: ['Ship a well-behaved, tested REST API'],
          estimatedHours: 12,
          resources: [{ title: 'Express: Error handling', url: 'https://expressjs.com/en/guide/error-handling.html', type: 'Docs' }],
          projectBrief: {
            goal: 'Build an Express API for notes (title, body, tags) stored in memory for now, with full CRUD endpoints.',
            requirements: [
              'GET /notes, GET /notes/:id, POST /notes, PATCH /notes/:id and DELETE /notes/:id all work as documented',
              'Invalid bodies return 400 with a JSON error that names the bad field; unknown ids return 404',
              'Successful creation returns 201 with the created note; deletion returns 204',
              'All errors pass through one error-handling middleware with a consistent JSON shape',
              'Automated tests cover every endpoint, including at least one failure case each',
            ],
            stretch: ['Add pagination and filtering by tag', 'Write an OpenAPI description of the API'],
          },
        },
        {
          id: 'backend-quiz',
          title: 'Backend quiz',
          kind: 'quiz',
          summary: 'Check your HTTP and Express knowledge.',
          outcomes: ['Pick correct methods, status codes and middleware order'],
          estimatedHours: 0.5,
          resources: [{ title: 'MDN: HTTP response status codes', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status', type: 'Docs' }],
          quiz: [
            {
              question: 'A client sends a POST with a missing required field. Which status code fits?',
              options: ['200 OK', '500 Internal Server Error', '404 Not Found', '400 Bad Request'],
              answer: 3,
              explanation: 'The request itself is invalid, which is a client error described by 400.',
            },
            {
              question: 'What is Express middleware?',
              options: [
                'A database driver',
                'A function that runs during request handling and can modify the request or response, end it, or call next()',
                'A front-end framework',
                'A type of HTTP header',
              ],
              answer: 1,
              explanation: 'Middleware runs in registration order, which is why body parsing must be registered before routes that read req.body.',
            },
            {
              question: 'Which HTTP method is conventionally used to partially update an existing resource?',
              options: ['PATCH', 'GET', 'POST', 'DELETE'],
              answer: 0,
              explanation: 'PATCH sends only the fields to change, while PUT usually replaces the whole resource.',
            },
          ],
        },
      ],
    },
    {
      id: 'databases',
      title: 'Databases',
      description: 'Model data in a relational database and query it safely from your API.',
      nodes: [
        {
          id: 'sql-modeling',
          title: 'SQL and relational data modelling',
          kind: 'concept',
          summary:
            'Relational databases store data in tables linked by keys, and SQL lets you query them declaratively. Learn to design tables with primary and foreign keys, express one-to-many and many-to-many relationships, and use joins and aggregates. Constraints and indexes keep data correct and queries fast.',
          outcomes: [
            'Write SELECT queries with WHERE, JOIN, GROUP BY and ORDER BY',
            'Design a normalised schema with primary keys, foreign keys and constraints',
            'Model many-to-many relationships with a join table',
            'Add an index and explain when it helps',
          ],
          estimatedHours: 12,
          resources: [
            { title: 'PostgreSQL Tutorial (official docs)', url: 'https://www.postgresql.org/docs/current/tutorial.html', type: 'Docs' },
            { title: 'SQLBolt interactive lessons', url: 'https://sqlbolt.com/', type: 'Course' },
            { title: 'PostgreSQL: Indexes', url: 'https://www.postgresql.org/docs/current/indexes.html', type: 'Docs' },
          ],
        },
        {
          id: 'db-from-node',
          title: 'Using a database from Node',
          kind: 'concept',
          summary:
            'Your API talks to the database through a driver or query builder over a connection pool. Always use parameterised queries so user input can never change the SQL itself. Manage schema changes with migrations checked into version control, and use transactions when several writes must succeed or fail together.',
          outcomes: [
            'Connect to PostgreSQL from Node with a connection pool',
            'Write parameterised queries and explain how they prevent SQL injection',
            'Create and run schema migrations',
            'Wrap related writes in a transaction',
          ],
          estimatedHours: 6,
          resources: [
            { title: 'PostgreSQL: Transactions', url: 'https://www.postgresql.org/docs/current/tutorial-transactions.html', type: 'Docs' },
            {
              title: 'OWASP: SQL Injection Prevention Cheat Sheet',
              url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html',
              type: 'Article',
            },
          ],
        },
        {
          id: 'database-project',
          title: 'Project: persist the notes API in PostgreSQL',
          kind: 'project',
          summary: 'Replace the in-memory store from the previous project with a real database.',
          outcomes: ['Back an API with a properly designed relational schema'],
          estimatedHours: 10,
          resources: [{ title: 'PostgreSQL: Constraints', url: 'https://www.postgresql.org/docs/current/ddl-constraints.html', type: 'Docs' }],
          projectBrief: {
            goal: 'Move the notes API onto PostgreSQL, with tags modelled as their own table.',
            requirements: [
              'The schema is created by migration files, and running them on an empty database produces a working app',
              'Notes and tags have a many-to-many relationship through a join table with foreign keys',
              'Every query that includes user input is parameterised',
              'Creating a note with tags happens in a single transaction, so a failure leaves no partial data',
              'The existing endpoint tests pass against a test database',
            ],
            stretch: ['Add full-text search over note titles and bodies', 'Seed the database with sample data via a script'],
          },
        },
        {
          id: 'databases-quiz',
          title: 'Databases quiz',
          kind: 'quiz',
          summary: 'Check your SQL and data-modelling understanding.',
          outcomes: ['Design and query schemas safely'],
          estimatedHours: 0.5,
          resources: [{ title: 'SQLBolt interactive lessons', url: 'https://sqlbolt.com/', type: 'Course' }],
          quiz: [
            {
              question: 'Students can enrol in many courses and courses have many students. How do you model this?',
              options: [
                'A comma-separated list of course ids in the students table',
                'One table with a row per student per course and all their details repeated',
                'A join table with student_id and course_id foreign keys',
                'Store students inside the courses table as JSON',
              ],
              answer: 2,
              explanation: 'A join table models many-to-many cleanly and lets the database enforce referential integrity.',
            },
            {
              question: 'Why are parameterised queries safer than building SQL with string concatenation?',
              options: [
                'User input is sent separately from the SQL, so it can never be executed as SQL code',
                'They run faster',
                'They encrypt the data',
                'They remove the need for indexes',
              ],
              answer: 0,
              explanation: 'With placeholders, input is always treated as a value, which blocks SQL injection.',
            },
            {
              question: 'What does a transaction guarantee for a group of writes?',
              options: [
                'They run in parallel',
                'They are cached in memory',
                'They are automatically indexed',
                'Either all of them take effect or none do',
              ],
              answer: 3,
              explanation: 'Atomicity means a failure part-way through rolls back the earlier writes in the transaction.',
            },
          ],
        },
      ],
    },
    {
      id: 'auth-security',
      title: 'Authentication & security',
      description: 'Let users sign in safely and defend your app against the most common attacks.',
      nodes: [
        {
          id: 'authentication',
          title: 'Authentication and authorization',
          kind: 'concept',
          summary:
            'Authentication proves who a user is; authorization decides what they may do. Store passwords only as slow, salted hashes, and keep users signed in with either server-side sessions in secure cookies or signed tokens. Check permissions on the server for every request, never just by hiding buttons in the UI.',
          outcomes: [
            'Hash and verify passwords with a slow algorithm such as bcrypt or argon2',
            'Implement session-based login with HttpOnly, Secure, SameSite cookies',
            'Explain how signed tokens (JWTs) work and their trade-offs versus sessions',
            'Enforce per-resource authorization on the server',
          ],
          estimatedHours: 8,
          resources: [
            {
              title: 'OWASP: Password Storage Cheat Sheet',
              url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
              type: 'Article',
            },
            {
              title: 'OWASP: Session Management Cheat Sheet',
              url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html',
              type: 'Article',
            },
            { title: 'MDN: Using HTTP cookies', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies', type: 'Docs' },
          ],
        },
        {
          id: 'web-security',
          title: 'Web security essentials',
          kind: 'concept',
          summary:
            'A handful of vulnerabilities cause most real-world breaches. Learn how cross-site scripting, cross-site request forgery, injection and broken access control work, and the standard defences for each. Understand CORS as a browser rule about which origins may read your responses, not as an authentication mechanism.',
          outcomes: [
            'Explain XSS, CSRF and injection and how to prevent each',
            'Configure CORS for a known front-end origin',
            'Keep secrets out of source control using environment variables',
            'Walk through the OWASP Top 10 and map each item to your own app',
          ],
          estimatedHours: 5,
          resources: [
            { title: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/', type: 'Article' },
            { title: 'MDN: CORS', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS', type: 'Docs' },
          ],
        },
        {
          id: 'auth-project',
          title: 'Project: add accounts to the notes app',
          kind: 'project',
          summary: 'Add sign-up, login and per-user data to your notes API.',
          outcomes: ['Secure an API with real authentication and authorization'],
          estimatedHours: 8,
          resources: [
            {
              title: 'OWASP: Authentication Cheat Sheet',
              url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
              type: 'Article',
            },
          ],
          projectBrief: {
            goal: 'Add user accounts to the notes API so each user can only see and change their own notes.',
            requirements: [
              'Passwords are stored only as bcrypt or argon2 hashes; the plain password never reaches logs or the database',
              'Login sets a session cookie with HttpOnly, Secure and SameSite attributes; logout invalidates the session',
              "Requests for another user's note return 404 (or 403), verified by an automated test",
              'Repeated failed logins are rate-limited',
            ],
            stretch: ['Add a password reset flow with single-use, expiring tokens', 'Add role-based access for an admin user'],
          },
        },
        {
          id: 'auth-security-quiz',
          title: 'Auth & security quiz',
          kind: 'quiz',
          summary: 'Check your understanding of secure authentication and common attacks.',
          outcomes: ['Spot insecure patterns in a code review'],
          estimatedHours: 0.5,
          resources: [{ title: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/', type: 'Article' }],
          quiz: [
            {
              question: 'How should passwords be stored?',
              options: [
                'In plain text in a private table',
                'Encrypted with a key stored next to the database',
                'As a fast SHA-256 hash',
                'As a salted hash from a deliberately slow algorithm like bcrypt or argon2',
              ],
              answer: 3,
              explanation: 'Slow, salted hashes make large-scale guessing expensive even if the database leaks; fast hashes do not.',
            },
            {
              question: 'What does the HttpOnly flag on a cookie do?',
              options: [
                'Sends the cookie only over HTTP, never HTTPS',
                'Prevents JavaScript on the page from reading the cookie',
                'Makes the cookie expire when the tab closes',
                'Encrypts the cookie value',
              ],
              answer: 1,
              explanation: 'Hiding the session cookie from scripts limits what an XSS bug can steal.',
            },
            {
              question: 'The "Delete" button is hidden for users who do not own a note. Is the delete endpoint secure?',
              options: [
                'Yes, hidden buttons cannot be clicked',
                'Yes, if the page uses HTTPS',
                'No, the server must check ownership on every request because anyone can call the API directly',
                'No, unless the button is also disabled',
              ],
              answer: 2,
              explanation: 'UI checks are a convenience; authorization must be enforced by the server.',
            },
            {
              question: 'What does a CORS policy control?',
              options: [
                'Which other origins a browser lets read responses from your server',
                'Who is allowed to log in',
                'Whether the database is encrypted',
                'How fast the server responds',
              ],
              answer: 0,
              explanation: 'CORS relaxes the browser same-origin policy for chosen origins; it does not authenticate users or stop non-browser clients.',
            },
          ],
        },
      ],
    },
    {
      id: 'ship-it',
      title: 'Testing, deployment & capstone',
      description: 'Make changes with confidence, put your app on the internet, and build something end to end.',
      nodes: [
        {
          id: 'testing-ci',
          title: 'Testing and continuous integration',
          kind: 'concept',
          summary:
            'Automated tests let you change code without fear. Write fast unit tests for logic, integration tests for API endpoints against a real test database, and a few end-to-end browser tests for the most important user flows. Run them on every push with a CI service so broken code never reaches the main branch.',
          outcomes: [
            'Write unit and component tests with a modern test runner',
            'Write API integration tests against a test database',
            'Write an end-to-end test for a critical flow such as sign-up',
            'Run tests and type checks automatically on every push',
          ],
          estimatedHours: 6,
          resources: [
            { title: 'Vitest: Getting Started', url: 'https://vitest.dev/guide/', type: 'Docs' },
            { title: 'Playwright: Installation', url: 'https://playwright.dev/docs/intro', type: 'Docs' },
            { title: 'GitHub Actions documentation', url: 'https://docs.github.com/en/actions', type: 'Docs' },
          ],
        },
        {
          id: 'deployment',
          title: 'Deployment and operations',
          kind: 'concept',
          summary:
            'Deploying means running your app somewhere other people can reach it, reliably. Configure everything through environment variables, build the front end into static files, run the API as a process or container, and use a managed database. Add HTTPS, health checks and logs so you can tell when something breaks.',
          outcomes: [
            'Configure an app for different environments using environment variables',
            'Package an API in a Docker container',
            'Deploy a front end, an API and a managed database to free or low-cost hosts',
            'Add a health-check endpoint and read production logs',
          ],
          estimatedHours: 6,
          resources: [
            { title: 'Docker: Get started', url: 'https://docs.docker.com/get-started/', type: 'Docs' },
            { title: 'The Twelve-Factor App', url: 'https://12factor.net/', type: 'Article' },
          ],
        },
        {
          id: 'full-stack-capstone',
          title: 'Capstone: deployed full-stack application',
          kind: 'project',
          summary: 'Design, build, test and deploy your own full-stack app from scratch.',
          outcomes: ['Ship a complete, portfolio-ready web application'],
          estimatedHours: 30,
          resources: [
            { title: 'Full Stack Open (University of Helsinki)', url: 'https://fullstackopen.com/en/', type: 'Course' },
            { title: 'web.dev', url: 'https://web.dev/', type: 'Article' },
          ],
          projectBrief: {
            goal: 'Build and deploy an original full-stack app (for example, a habit tracker, a recipe sharing site or a small team task board) with a React front end, an Express API and PostgreSQL.',
            requirements: [
              'Users can sign up, log in and log out, and can only modify their own data',
              'At least two related resources with full create, read, update and delete support, stored in PostgreSQL via migrations',
              'The UI is responsive, keyboard accessible, and shows loading and error states for every request',
              'CI runs linting, type checks and tests on every push, and the main branch is green',
              'The app is live on a public URL with HTTPS, and the README covers setup, architecture and known limitations',
            ],
            stretch: [
              'Add file uploads to object storage',
              'Add real-time updates with WebSockets or server-sent events',
              'Reach a Lighthouse performance score of 90+ on mobile',
            ],
          },
        },
        {
          id: 'ship-it-quiz',
          title: 'Testing & deployment quiz',
          kind: 'quiz',
          summary: 'Check your understanding of shipping software safely.',
          outcomes: ['Plan a testing and deployment setup for a new app'],
          estimatedHours: 0.5,
          resources: [{ title: 'The Twelve-Factor App', url: 'https://12factor.net/', type: 'Article' }],
          quiz: [
            {
              question: 'Where should a production database password be kept?',
              options: [
                'Hard-coded in the source code',
                'In a committed .env file',
                'In an environment variable or secret manager provided by the host',
                'In the front-end bundle',
              ],
              answer: 2,
              explanation: 'Secrets belong in the environment, outside version control and never shipped to the browser.',
            },
            {
              question: 'Which kind of test is best for checking that the sign-up flow works across browser, API and database?',
              options: ['An end-to-end test', 'A unit test of the password validator', 'A CSS snapshot', 'A type check'],
              answer: 0,
              explanation: 'End-to-end tests drive the real UI against the running stack, so they catch integration problems that unit tests miss.',
            },
            {
              question: 'What is the main benefit of running tests in CI on every push?',
              options: [
                'It makes the app run faster in production',
                'It replaces code review',
                'It removes the need for local testing',
                'Problems are caught automatically before code is merged or deployed',
              ],
              answer: 3,
              explanation: 'CI gives every change the same automatic checks, so regressions are found early and cheaply.',
            },
          ],
        },
      ],
    },
  ],
};
