// seedQuestions.js — run once with: node seedQuestions.js
require("dotenv").config();
const mongoose = require("mongoose");
const Question = require("./models/Question");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/interviewace";

const questions = [

  // ─── SOFTWARE ENGINEER ──────────────────────────────────────────
  { role: "software-engineer", difficulty: "easy",   keywords: ["oop","class","object","inheritance","polymorphism"], questionText: "Explain OOP concepts with a real-world example." },
  { role: "software-engineer", difficulty: "easy",   keywords: ["array","linked list","stack","queue","tree"], questionText: "What is the difference between a stack and a queue? When would you use each?" },
  { role: "software-engineer", difficulty: "medium", keywords: ["rest","api","http","get","post","status code"], questionText: "How does a RESTful API work? Explain the common HTTP methods." },
  { role: "software-engineer", difficulty: "medium", keywords: ["git","branch","merge","conflict","pull request"], questionText: "Walk me through your Git workflow when working on a feature." },
  { role: "software-engineer", difficulty: "medium", keywords: ["database","sql","nosql","mongodb","postgres"], questionText: "When would you choose SQL over NoSQL?" },
  { role: "software-engineer", difficulty: "medium", keywords: ["big o","complexity","time","space","algorithm"], questionText: "Explain Big O notation and give examples of O(n), O(n²), and O(log n)." },
  { role: "software-engineer", difficulty: "hard",   keywords: ["design pattern","singleton","factory","observer"], questionText: "Describe a design pattern you have used and why you chose it." },
  { role: "software-engineer", difficulty: "hard",   keywords: ["microservices","monolith","service","scalability"], questionText: "What are microservices and what problems do they solve?" },
  { role: "software-engineer", difficulty: "hard",   keywords: ["concurrency","thread","race condition","mutex","lock"], questionText: "How do you handle concurrency issues in your code?" },
  { role: "software-engineer", difficulty: "medium", keywords: ["testing","unit test","integration","tdd","jest"], questionText: "What is the difference between unit testing and integration testing?" },
  { role: "software-engineer", difficulty: "easy",   keywords: ["agile","scrum","sprint","standup","kanban"], questionText: "Describe the Agile development process." },
  { role: "software-engineer", difficulty: "medium", keywords: ["cache","redis","performance","latency"], questionText: "How does caching improve application performance?" },
  { role: "software-engineer", difficulty: "hard",   keywords: ["system design","load balancer","cdn","database sharding"], questionText: "How would you design a URL shortener like bit.ly?" },
  { role: "software-engineer", difficulty: "medium", keywords: ["security","sql injection","xss","authentication","token"], questionText: "What are common web security vulnerabilities and how do you prevent them?" },
  { role: "software-engineer", difficulty: "easy",   keywords: ["debugging","log","error","fix","reproduce"], questionText: "Walk me through how you debug a production issue." },
  { role: "software-engineer", difficulty: "medium", keywords: ["ci cd","pipeline","deployment","docker","jenkins"], questionText: "What is CI/CD and why is it important?" },
  { role: "software-engineer", difficulty: "hard",   keywords: ["indexing","query optimization","explain","slow query"], questionText: "How do you optimize a slow database query?" },
  { role: "software-engineer", difficulty: "easy",   keywords: ["code review","pull request","feedback","best practice"], questionText: "What do you look for when reviewing someone else's code?" },

  // ─── FULL STACK ──────────────────────────────────────────────────
  { role: "full-stack", difficulty: "easy",   keywords: ["frontend","backend","html","css","javascript","react","node"], questionText: "Explain the difference between frontend and backend development." },
  { role: "full-stack", difficulty: "easy",   keywords: ["dom","virtual dom","react","rendering"], questionText: "What is the Virtual DOM and how does React use it?" },
  { role: "full-stack", difficulty: "medium", keywords: ["rest api","express","node","route","middleware"], questionText: "How do you build and structure a RESTful API in Node.js?" },
  { role: "full-stack", difficulty: "medium", keywords: ["state","redux","context","prop","component"], questionText: "How do you manage global state in a React application?" },
  { role: "full-stack", difficulty: "medium", keywords: ["authentication","jwt","session","cookie","oauth"], questionText: "Explain JWT-based authentication and how it flows from frontend to backend." },
  { role: "full-stack", difficulty: "hard",   keywords: ["websocket","real time","socket.io","event"], questionText: "How would you implement real-time notifications in a web app?" },
  { role: "full-stack", difficulty: "medium", keywords: ["cors","cross origin","header","preflight"], questionText: "What is CORS and how do you handle it in a full-stack app?" },
  { role: "full-stack", difficulty: "easy",   keywords: ["responsive","css","media query","flexbox","grid"], questionText: "How do you make a web application responsive?" },
  { role: "full-stack", difficulty: "medium", keywords: ["database","orm","mongoose","sequelize","query"], questionText: "What is an ORM and when would you use one?" },
  { role: "full-stack", difficulty: "hard",   keywords: ["performance","lazy load","code split","webpack","bundle"], questionText: "How do you optimize the performance of a React application?" },
  { role: "full-stack", difficulty: "medium", keywords: ["docker","containerize","environment","deploy","nginx"], questionText: "How would you containerize and deploy a full-stack MERN application?" },
  { role: "full-stack", difficulty: "easy",   keywords: ["hooks","useeffect","usestate","lifecycle"], questionText: "Explain React hooks and how they replace class component lifecycle methods." },
  { role: "full-stack", difficulty: "hard",   keywords: ["ssr","csr","next.js","seo","hydration"], questionText: "What is server-side rendering and when would you choose it over CSR?" },
  { role: "full-stack", difficulty: "medium", keywords: ["testing","cypress","jest","react testing library"], questionText: "How do you test a full-stack application end-to-end?" },
  { role: "full-stack", difficulty: "medium", keywords: ["typescript","type","interface","generics"], questionText: "How does TypeScript improve the quality of a full-stack codebase?" },
  { role: "full-stack", difficulty: "hard",   keywords: ["graphql","query","mutation","subscription","apollo"], questionText: "Compare GraphQL and REST — when would you choose GraphQL?" },

  // ─── FRONTEND ────────────────────────────────────────────────────
  { role: "frontend", difficulty: "easy",   keywords: ["html","semantic","div","accessibility","aria"], questionText: "What is semantic HTML and why does it matter for accessibility?" },
  { role: "frontend", difficulty: "easy",   keywords: ["css","box model","margin","padding","border"], questionText: "Explain the CSS box model." },
  { role: "frontend", difficulty: "easy",   keywords: ["flexbox","grid","layout","align","justify"], questionText: "When would you use CSS Grid vs Flexbox?" },
  { role: "frontend", difficulty: "medium", keywords: ["javascript","closure","scope","hoisting","event loop"], questionText: "Explain closures in JavaScript with an example." },
  { role: "frontend", difficulty: "medium", keywords: ["promise","async","await","callback","fetch"], questionText: "How does async/await work in JavaScript? How does it differ from promises?" },
  { role: "frontend", difficulty: "medium", keywords: ["react","component","props","state","lifecycle"], questionText: "Explain the React component lifecycle." },
  { role: "frontend", difficulty: "medium", keywords: ["performance","lighthouse","lcp","fid","cls","core web vitals"], questionText: "What are Core Web Vitals and how do you improve them?" },
  { role: "frontend", difficulty: "hard",   keywords: ["bundle","webpack","vite","tree shaking","code split"], questionText: "How does webpack bundle your application and what is tree shaking?" },
  { role: "frontend", difficulty: "medium", keywords: ["accessibility","wcag","screen reader","keyboard","focus"], questionText: "How do you ensure a web app is accessible to all users?" },
  { role: "frontend", difficulty: "hard",   keywords: ["animation","gsap","framer","css transition","performance"], questionText: "How do you build smooth animations without hurting performance?" },
  { role: "frontend", difficulty: "easy",   keywords: ["browser","storage","localstorage","sessionstorage","cookie"], questionText: "What is the difference between localStorage, sessionStorage, and cookies?" },
  { role: "frontend", difficulty: "medium", keywords: ["typescript","types","interface","prop types","safety"], questionText: "How does TypeScript benefit frontend development?" },
  { role: "frontend", difficulty: "hard",   keywords: ["micro frontend","module federation","monorepo","turborepo"], questionText: "What are micro frontends and when would you use them?" },
  { role: "frontend", difficulty: "medium", keywords: ["seo","meta","og","sitemap","robots","structured data"], questionText: "What frontend techniques improve SEO?" },
  { role: "frontend", difficulty: "easy",   keywords: ["responsive","mobile first","breakpoint","viewport"], questionText: "What is mobile-first design and how do you implement it?" },
  { role: "frontend", difficulty: "medium", keywords: ["testing","jest","testing library","snapshot","mock"], questionText: "How do you write and structure tests for React components?" },

  // ─── BACKEND ─────────────────────────────────────────────────────
  { role: "backend", difficulty: "easy",   keywords: ["server","client","http","request","response","status"], questionText: "Explain the client-server model and the HTTP request lifecycle." },
  { role: "backend", difficulty: "easy",   keywords: ["rest","endpoint","crud","get","post","put","delete"], questionText: "Design a RESTful API for a blog platform with posts and comments." },
  { role: "backend", difficulty: "medium", keywords: ["middleware","express","pipeline","next","route"], questionText: "What is middleware in Express.js and how does it work?" },
  { role: "backend", difficulty: "medium", keywords: ["authentication","authorization","jwt","role","permission"], questionText: "What is the difference between authentication and authorization?" },
  { role: "backend", difficulty: "medium", keywords: ["database","index","query","optimization","explain"], questionText: "How do database indexes work and when should you add them?" },
  { role: "backend", difficulty: "hard",   keywords: ["transaction","acid","rollback","commit","isolation"], questionText: "Explain ACID properties in databases." },
  { role: "backend", difficulty: "hard",   keywords: ["message queue","rabbitmq","kafka","async","event driven"], questionText: "How do message queues improve backend architecture?" },
  { role: "backend", difficulty: "medium", keywords: ["rate limiting","throttle","ddos","protection","api"], questionText: "How do you protect a backend API from abuse?" },
  { role: "backend", difficulty: "hard",   keywords: ["horizontal scale","vertical scale","load balancer","stateless"], questionText: "How do you scale a Node.js backend horizontally?" },
  { role: "backend", difficulty: "medium", keywords: ["cache","redis","invalidation","ttl","hit rate"], questionText: "How do you implement caching in a backend service?" },
  { role: "backend", difficulty: "easy",   keywords: ["error handling","try catch","middleware","status code","logging"], questionText: "What is your approach to error handling in a backend application?" },
  { role: "backend", difficulty: "medium", keywords: ["docker","container","environment variable","port","deploy"], questionText: "How do you containerize a Node.js application with Docker?" },
  { role: "backend", difficulty: "hard",   keywords: ["grpc","rest","graphql","protocol","serialization"], questionText: "Compare REST, GraphQL, and gRPC — which would you use for a microservice?" },
  { role: "backend", difficulty: "medium", keywords: ["webhook","event","callback","http post","payload"], questionText: "What are webhooks and how do they differ from polling?" },
  { role: "backend", difficulty: "easy",   keywords: ["logging","monitoring","alerts","observability","tracing"], questionText: "How do you monitor and observe a backend service in production?" },
  { role: "backend", difficulty: "hard",   keywords: ["distributed system","cap theorem","consistency","availability","partition"], questionText: "Explain the CAP theorem and its practical implications." },

  // ─── DATA ANALYST ────────────────────────────────────────────────
  { role: "data-analyst", difficulty: "easy",   keywords: ["sql","select","join","group by","aggregate","filter"], questionText: "Write a SQL query to find the top 5 customers by revenue." },
  { role: "data-analyst", difficulty: "easy",   keywords: ["data cleaning","null","missing","duplicate","outlier"], questionText: "How do you handle missing values in a dataset?" },
  { role: "data-analyst", difficulty: "medium", keywords: ["kpi","metric","dashboard","visualization","tableau","power bi"], questionText: "How do you decide which KPIs to track for a business?" },
  { role: "data-analyst", difficulty: "medium", keywords: ["python","pandas","numpy","dataframe","analysis"], questionText: "Walk me through how you'd use Pandas to analyze a sales dataset." },
  { role: "data-analyst", difficulty: "medium", keywords: ["a/b test","hypothesis","p value","statistical significance"], questionText: "Explain how you'd design and analyze an A/B test." },
  { role: "data-analyst", difficulty: "hard",   keywords: ["regression","correlation","causation","model","prediction"], questionText: "What is the difference between correlation and causation?" },
  { role: "data-analyst", difficulty: "easy",   keywords: ["chart","bar","line","pie","visualization","insight"], questionText: "What type of chart would you use to show revenue over time and why?" },
  { role: "data-analyst", difficulty: "medium", keywords: ["cohort","retention","churn","funnel","user"], questionText: "How would you measure and improve user retention?" },
  { role: "data-analyst", difficulty: "hard",   keywords: ["etl","pipeline","airflow","transformation","warehouse"], questionText: "Describe the ETL process and how you'd build a data pipeline." },
  { role: "data-analyst", difficulty: "easy",   keywords: ["excel","pivot table","vlookup","formula","report"], questionText: "How do pivot tables help in data analysis?" },
  { role: "data-analyst", difficulty: "medium", keywords: ["normalization","standardization","feature","preprocessing"], questionText: "When would you normalize vs standardize your data?" },
  { role: "data-analyst", difficulty: "hard",   keywords: ["time series","seasonality","trend","forecasting","arima"], questionText: "How would you forecast monthly sales using historical data?" },
  { role: "data-analyst", difficulty: "medium", keywords: ["storytelling","stakeholder","presentation","business","insight"], questionText: "How do you present data findings to non-technical stakeholders?" },
  { role: "data-analyst", difficulty: "hard",   keywords: ["window function","rank","row number","partition","lag"], questionText: "Explain SQL window functions and when you'd use them." },
  { role: "data-analyst", difficulty: "easy",   keywords: ["data integrity","validation","accuracy","consistency"], questionText: "How do you ensure the accuracy and integrity of your data?" },

  // ─── PRODUCT MANAGER ─────────────────────────────────────────────
  { role: "product-manager", difficulty: "easy",   keywords: ["roadmap","feature","prioritize","backlog","sprint"], questionText: "How do you prioritize features on a product roadmap?" },
  { role: "product-manager", difficulty: "easy",   keywords: ["user story","acceptance criteria","epic","persona"], questionText: "How do you write a good user story?" },
  { role: "product-manager", difficulty: "medium", keywords: ["metrics","success","kpi","north star","engagement"], questionText: "How would you define and measure the success of a new feature?" },
  { role: "product-manager", difficulty: "medium", keywords: ["user research","interview","survey","feedback","insight"], questionText: "How do you gather and validate user requirements?" },
  { role: "product-manager", difficulty: "hard",   keywords: ["go to market","launch","strategy","segment","positioning"], questionText: "Walk me through a product launch you've led or would lead." },
  { role: "product-manager", difficulty: "medium", keywords: ["competitor","market","analysis","swot","differentiation"], questionText: "How do you conduct a competitive analysis for your product?" },
  { role: "product-manager", difficulty: "easy",   keywords: ["stakeholder","communication","alignment","executive","update"], questionText: "How do you keep stakeholders aligned with the product vision?" },
  { role: "product-manager", difficulty: "hard",   keywords: ["tradeoff","scope","deadline","resource","decision"], questionText: "Describe a time you had to make a difficult product tradeoff." },
  { role: "product-manager", difficulty: "medium", keywords: ["a/b test","experiment","hypothesis","data","decision"], questionText: "How do you use A/B testing in product decisions?" },
  { role: "product-manager", difficulty: "easy",   keywords: ["agile","scrum","sprint","planning","retrospective"], questionText: "How do you run an effective sprint planning session?" },
  { role: "product-manager", difficulty: "hard",   keywords: ["technical debt","engineering","balance","speed","quality"], questionText: "How do you balance shipping speed with technical debt?" },
  { role: "product-manager", difficulty: "medium", keywords: ["pricing","monetization","freemium","subscription","revenue"], questionText: "How would you decide on a pricing strategy for a SaaS product?" },
  { role: "product-manager", difficulty: "easy",   keywords: ["vision","mission","strategy","goal","okr"], questionText: "How do OKRs help product teams stay focused?" },
  { role: "product-manager", difficulty: "hard",   keywords: ["pivot","failure","learning","iteration","feedback loop"], questionText: "Describe a product that failed and what you'd do differently." },
  { role: "product-manager", difficulty: "medium", keywords: ["design","ux","wireframe","prototype","usability"], questionText: "How do you collaborate with designers and engineers to ship a feature?" },

  // ─── PRODUCT DESIGNER ────────────────────────────────────────────
  { role: "product-designer", difficulty: "easy",   keywords: ["ux","ui","user experience","interface","design"], questionText: "What is the difference between UX and UI design?" },
  { role: "product-designer", difficulty: "easy",   keywords: ["wireframe","prototype","mockup","figma","sketch"], questionText: "Walk me through your design process from idea to final mockup." },
  { role: "product-designer", difficulty: "medium", keywords: ["user research","interview","persona","journey map","empathy"], questionText: "How do you conduct user research to inform your designs?" },
  { role: "product-designer", difficulty: "medium", keywords: ["usability","heuristic","test","5 users","feedback"], questionText: "How do you conduct a usability test?" },
  { role: "product-designer", difficulty: "hard",   keywords: ["design system","component","token","consistency","documentation"], questionText: "How do you build and maintain a design system?" },
  { role: "product-designer", difficulty: "medium", keywords: ["accessibility","wcag","contrast","aria","inclusive"], questionText: "How do you design for accessibility?" },
  { role: "product-designer", difficulty: "easy",   keywords: ["typography","spacing","hierarchy","color","layout"], questionText: "Explain the visual hierarchy principles you follow." },
  { role: "product-designer", difficulty: "hard",   keywords: ["animation","motion","microinteraction","transition","feel"], questionText: "How do you use motion and micro-interactions to improve UX?" },
  { role: "product-designer", difficulty: "medium", keywords: ["stakeholder","feedback","critique","defend","rationale"], questionText: "How do you handle design feedback from stakeholders?" },
  { role: "product-designer", difficulty: "easy",   keywords: ["iteration","feedback","revise","improve","version"], questionText: "How do you iterate on a design based on user feedback?" },
  { role: "product-designer", difficulty: "hard",   keywords: ["conversion","funnel","cro","landing page","retention"], questionText: "How would you redesign an onboarding flow to improve conversion?" },
  { role: "product-designer", difficulty: "medium", keywords: ["cross functional","developer","pm","handoff","spec"], questionText: "How do you collaborate with developers during design handoff?" },
  { role: "product-designer", difficulty: "easy",   keywords: ["portfolio","case study","process","impact","outcome"], questionText: "Walk me through your strongest design case study." },
  { role: "product-designer", difficulty: "medium", keywords: ["dark pattern","ethical design","trust","user"],     questionText: "What are dark patterns in design and how do you avoid them?" },
  { role: "product-designer", difficulty: "hard",   keywords: ["data driven","analytics","heatmap","ab test","metrics"], questionText: "How do you use data and analytics to improve your designs?" },

  // ─── DEVOPS ──────────────────────────────────────────────────────
  { role: "devops", difficulty: "easy",   keywords: ["ci cd","pipeline","jenkins","github actions","build"], questionText: "Explain what a CI/CD pipeline is and why it's important." },
  { role: "devops", difficulty: "easy",   keywords: ["docker","container","image","dockerfile","compose"], questionText: "What is Docker and how does containerization work?" },
  { role: "devops", difficulty: "medium", keywords: ["kubernetes","pod","deployment","service","cluster","orchestration"], questionText: "What problems does Kubernetes solve over plain Docker?" },
  { role: "devops", difficulty: "medium", keywords: ["terraform","iac","infrastructure","aws","provision"], questionText: "What is Infrastructure as Code and how do you use Terraform?" },
  { role: "devops", difficulty: "hard",   keywords: ["zero downtime","blue green","canary","rolling","deployment"], questionText: "Explain blue-green deployments and canary releases." },
  { role: "devops", difficulty: "medium", keywords: ["monitoring","prometheus","grafana","alert","metrics"], questionText: "How do you set up monitoring and alerting for a production system?" },
  { role: "devops", difficulty: "easy",   keywords: ["linux","command","shell","bash","process","file"], questionText: "What Linux commands do you use most as a DevOps engineer?" },
  { role: "devops", difficulty: "hard",   keywords: ["secret","vault","env","security","rotation","k8s"], questionText: "How do you manage secrets in a Kubernetes environment?" },
  { role: "devops", difficulty: "medium", keywords: ["network","vpc","subnet","security group","firewall"], questionText: "Explain VPCs, subnets, and security groups in AWS." },
  { role: "devops", difficulty: "hard",   keywords: ["incident","runbook","postmortem","sla","on call"], questionText: "How do you handle a production incident from detection to postmortem?" },
  { role: "devops", difficulty: "medium", keywords: ["ansible","puppet","chef","configuration","idempotent"], questionText: "What is configuration management and when would you use Ansible?" },
  { role: "devops", difficulty: "easy",   keywords: ["git","branch","tag","release","version control"], questionText: "How do you manage releases and versioning in a DevOps workflow?" },
  { role: "devops", difficulty: "hard",   keywords: ["cost","optimization","rightsizing","reserved","spot"], questionText: "How do you optimize cloud infrastructure costs?" },
  { role: "devops", difficulty: "medium", keywords: ["log","elk","kibana","splunk","aggregation","centralized"], questionText: "How do you implement centralized logging for distributed services?" },
  { role: "devops", difficulty: "easy",   keywords: ["backup","disaster recovery","rto","rpo","restore"], questionText: "What is disaster recovery and how do RTO and RPO guide your strategy?" },

  // ─── CYBERSECURITY ───────────────────────────────────────────────
  { role: "cybersecurity", difficulty: "easy",   keywords: ["cia","confidentiality","integrity","availability","triad"], questionText: "Explain the CIA triad in cybersecurity." },
  { role: "cybersecurity", difficulty: "easy",   keywords: ["phishing","social engineering","attack","email","credential"], questionText: "What is phishing and how do you protect an organization from it?" },
  { role: "cybersecurity", difficulty: "medium", keywords: ["firewall","ids","ips","network","traffic","packet"], questionText: "What is the difference between a firewall, IDS, and IPS?" },
  { role: "cybersecurity", difficulty: "medium", keywords: ["penetration testing","ethical hacking","vulnerability","scope"], questionText: "What steps are involved in a penetration test?" },
  { role: "cybersecurity", difficulty: "hard",   keywords: ["zero day","exploit","patch","cve","vulnerability management"], questionText: "How do you handle a zero-day vulnerability disclosure?" },
  { role: "cybersecurity", difficulty: "medium", keywords: ["encryption","aes","rsa","ssl","tls","certificate"], questionText: "Explain symmetric vs asymmetric encryption with examples." },
  { role: "cybersecurity", difficulty: "easy",   keywords: ["mfa","password","authentication","2fa","biometric"], questionText: "Why is multi-factor authentication important?" },
  { role: "cybersecurity", difficulty: "hard",   keywords: ["siem","soc","log","detection","threat","alert"], questionText: "How does a SIEM system help a SOC team detect threats?" },
  { role: "cybersecurity", difficulty: "medium", keywords: ["incident response","contain","eradicate","recover","forensic"], questionText: "Walk me through your incident response process." },
  { role: "cybersecurity", difficulty: "hard",   keywords: ["owasp","sql injection","xss","csrf","top 10"], questionText: "What are the OWASP Top 10 vulnerabilities?" },
  { role: "cybersecurity", difficulty: "medium", keywords: ["privilege","least privilege","rbac","access control","zero trust"], questionText: "Explain the principle of least privilege and zero trust." },
  { role: "cybersecurity", difficulty: "easy",   keywords: ["vpn","tunnel","remote","secure","network"], questionText: "How does a VPN protect remote workers?" },
  { role: "cybersecurity", difficulty: "hard",   keywords: ["ransomware","malware","lateral movement","c2","kill chain"], questionText: "Explain the cyber kill chain model." },
  { role: "cybersecurity", difficulty: "medium", keywords: ["gdpr","compliance","data protection","policy","regulation"], questionText: "How do GDPR and other regulations affect security practices?" },
  { role: "cybersecurity", difficulty: "easy",   keywords: ["backup","recovery","ransomware","immutable","restore"], questionText: "Why are immutable backups critical against ransomware?" },

  // ─── HR / MANAGERIAL ─────────────────────────────────────────────
  { role: "hr-managerial", difficulty: "easy",   keywords: ["team","leadership","motivate","inspire","culture"], questionText: "How do you motivate a team that is feeling burnt out?" },
  { role: "hr-managerial", difficulty: "easy",   keywords: ["conflict","resolve","mediate","disagree","communication"], questionText: "Describe how you handle conflict between two team members." },
  { role: "hr-managerial", difficulty: "medium", keywords: ["performance","review","feedback","kpi","goal","pip"], questionText: "How do you conduct a performance review conversation?" },
  { role: "hr-managerial", difficulty: "medium", keywords: ["hiring","interview","screen","culture fit","assessment"], questionText: "What is your process for hiring the right candidate?" },
  { role: "hr-managerial", difficulty: "hard",   keywords: ["change management","resistance","stakeholder","adoption","communication"], questionText: "How do you manage organizational change that faces resistance?" },
  { role: "hr-managerial", difficulty: "medium", keywords: ["delegation","trust","ownership","accountability","micromanage"], questionText: "How do you effectively delegate tasks without micromanaging?" },
  { role: "hr-managerial", difficulty: "easy",   keywords: ["culture","value","diversity","inclusion","belonging"], questionText: "How do you build a healthy and inclusive team culture?" },
  { role: "hr-managerial", difficulty: "hard",   keywords: ["budget","resource","headcount","justification","roi"], questionText: "How would you justify a budget increase for your team to senior leadership?" },
  { role: "hr-managerial", difficulty: "medium", keywords: ["onboarding","new hire","ramp","integration","training"], questionText: "Describe your ideal employee onboarding process." },
  { role: "hr-managerial", difficulty: "easy",   keywords: ["goal","okr","smart","align","quarterly"], questionText: "How do you set and track team goals?" },
  { role: "hr-managerial", difficulty: "hard",   keywords: ["underperforming","coaching","difficult conversation","pip","support"], questionText: "How do you handle a consistently underperforming employee?" },
  { role: "hr-managerial", difficulty: "medium", keywords: ["remote","hybrid","collaboration","async","trust"], questionText: "How do you manage and engage a remote or hybrid team effectively?" },
  { role: "hr-managerial", difficulty: "medium", keywords: ["policy","compliance","grievance","legal","hr process"], questionText: "How do you handle an employee grievance or complaint?" },
  { role: "hr-managerial", difficulty: "easy",   keywords: ["retention","turnover","engagement","career","growth"], questionText: "What strategies do you use to improve employee retention?" },
  { role: "hr-managerial", difficulty: "hard",   keywords: ["succession planning","talent","pipeline","promote","develop"], questionText: "How do you identify and develop high-potential employees for leadership?" },
  { role: "hr-managerial", difficulty: "medium", keywords: ["meeting","agenda","decision","outcome","facilitate"], questionText: "How do you run effective team meetings?" },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    await Question.deleteMany({});
    console.log("Cleared existing questions");

    await Question.insertMany(questions);
    console.log(`✅ Seeded ${questions.length} questions across ${[...new Set(questions.map(q => q.role))].length} roles`);

    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
}

seed();