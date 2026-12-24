import { Lang } from '@/data/content';

interface PdfJob {
  projects: string[];
  tasks: string[];
  stack: string;
  achievements: string[];
}

interface PdfAchievement {
  label: string;
}

interface PdfLangData {
  jobs: PdfJob[];
  personalAchievements: PdfAchievement[];
}

const ru: PdfLangData = {
  jobs: [
    {
      projects: [
        'Маршруты взаимодействия пользователей по заложенной бизнес-логике',
        'Гибкие маршруты обработки, подписания и согласования документов',
        'AI транскрибатор встреч',
      ],
      tasks: [
        'Собирал и описал ФТ и НФТ для 3 проектов в микросервисной архитектуре',
        'Разработал системную карту взаимодействий для core-сервиса: статусная модель, ролевая модель, BPMN (AS IS+TO BE), описал маппинги и изменения БД',
        'Настроил аналитические дашборды в Apache Superset (SQL-запросы к PostgreSQL)',
        'Сопровождал разработку, проводил приёмку макетов, описывал критерии приёмки и метрики успеха KPI (SDLC)',
        'Взаимодействовал с модулями микросервисной системы, аналитика REST API (Swagger)',
        'Продуктовая проверка гипотез перед разработкой новых решений',
      ],
      stack: 'BPMN 2.0, SQL, Miro, Outlook, YouTrack, Figma, Apache Superset, Use Case, User Story, Metric Tree, North Star Metric, MoSCoW, SMART, Perplexity, CJM, Swagger, Postman, PostgreSQL, UML, REST API',
      achievements: [],
    },
    {
      projects: [
        'Внедрение eTMF (Flex)',
        'Адоптация и развитие ECM-платформы (OpenText)',
        'Развитие DICOM-системы (Slice Vault)',
      ],
      tasks: [
        'Провёл сбор и анализ требований для внедрения и развития 3 ИТ-систем в клинических исследованиях',
        'Конфигурировал проекты в ECM-системе по модели CRUD для 1500+ пользователей',
        'Организовывал пользовательское тестирование, обучал работе с новой системой (онлайн-обучение)',
        'Написал 10+ пользовательских инструкций, снизив количество обращений в ТП на 35%+',
        'Описывал бизнес-процессы в нотациях BPMN AS IS/TO BE и SIPOC, вёл документацию в Confluence',
        'Выявил неточности в валидационных пакетах вендора и инициировал их исправление',
      ],
      stack: 'BPMN 2.0 (Bizagi Modeler), SIPOC, Miro, SharePoint, VK Teams, Outlook, Jira, Confluence, OpenText, Slice Vault, Flex eTMF',
      achievements: [],
    },
    {
      projects: [
        'Разработка мобильного приложения для осуществления платежей по местоположению',
      ],
      tasks: [
        'Разработал дорожную карту приложения, описал Use-case и Sequence диаграммы, ER-диаграмму для БД',
        'Провёл проблемные интервью с потенциальными пользователями, проанализировал результаты, скорректировал UX/UI дизайн',
        'Готовил и проводил презентации для инвесторов (включая первых лиц ЦБ и НСПК)',
        'Проводил переговоры с контрагентами: банками, представителями платёжной системы и транспортными операторами',
        'Создал лендинг на Tilda для презентации проекта',
        'Проект привлёк грантовое финансирование (Фонд содействия инновациям), вышел в суперфинал Junior PayTech Forum 2023',
      ],
      stack: 'UML, BPMN 2.0 (StormBPMN), Tilda, Figma, Miro, WEEK, СБИС, SWOT, Use-case, Sequence diagram, ER, User Story, CustDev, Pitch Deck',
      achievements: [],
    },
  ],
  personalAchievements: [
    { label: 'Суперфиналист Junior PayTech Forum 2023' },
    { label: 'Победитель Кейс-чемпионата FINOPOLIS.365' },
    { label: 'Получатель гранта Фонда содействия инновациям («Студенческий стартап»)' },
    { label: 'Представлял проект первым лицам ЦБ РФ на FINOPOLIS 2023' },
  ],
};

const en: PdfLangData = {
  jobs: [
    {
      projects: [
        'User interaction routes based on embedded business logic',
        'Flexible routes for processing, signing and approving documents',
        'AI meeting transcriber',
      ],
      tasks: [
        'Collected and described FRs and NFRs for 3 projects in microservices architecture',
        'Developed system interaction map for the core service: status model, role model, BPMN (AS IS+TO BE), described mappings and DB changes',
        'Set up analytical dashboards in Apache Superset (SQL queries to PostgreSQL)',
        'Supported development, reviewed mockups, described acceptance criteria and KPI success metrics (SDLC)',
        'Worked with microservices system modules, REST API analytics (Swagger)',
        'Product hypothesis validation before developing new solutions',
      ],
      stack: 'BPMN 2.0, SQL, Miro, Outlook, YouTrack, Figma, Apache Superset, Use Case, User Story, Metric Tree, North Star Metric, MoSCoW, SMART, Perplexity, CJM, Swagger, Postman, PostgreSQL, UML, REST API',
      achievements: [],
    },
    {
      projects: [
        'eTMF implementation (Flex)',
        'ECM platform adoption and development (OpenText)',
        'DICOM system development (Slice Vault)',
      ],
      tasks: [
        'Collected and analyzed requirements for implementing and developing 3 IT systems in clinical trials',
        'Configured projects in the ECM system using CRUD model for 1500+ users',
        'Organized user testing, trained users on the new system (online training)',
        'Wrote 10+ user manuals, reducing support requests by 35%+',
        'Described business processes in BPMN AS IS/TO BE and SIPOC notation, maintained documentation in Confluence',
        'Identified inaccuracies in vendor validation packages and initiated their correction',
      ],
      stack: 'BPMN 2.0 (Bizagi Modeler), SIPOC, Miro, SharePoint, VK Teams, Outlook, Jira, Confluence, OpenText, Slice Vault, Flex eTMF',
      achievements: [],
    },
    {
      projects: [
        'Development of a mobile app for location-based payments',
      ],
      tasks: [
        'Developed the application roadmap, described Use-case and Sequence diagrams, ER diagram for the DB',
        'Conducted problem interviews with potential users, analyzed results, adjusted UX/UI design',
        'Prepared and delivered presentations for investors (including top officials of CBR and NSPK)',
        'Conducted negotiations with counterparties: banks, payment system representatives, and transport operators',
        'Created a Tilda landing page to present the project',
        'Project attracted grant funding (Innovation Support Fund), reached the superfinal of Junior PayTech Forum 2023',
      ],
      stack: 'UML, BPMN 2.0 (StormBPMN), Tilda, Figma, Miro, WEEK, СБИС, SWOT, Use-case, Sequence diagram, ER, User Story, CustDev, Pitch Deck',
      achievements: [],
    },
  ],
  personalAchievements: [
    { label: 'Superfinalist of Junior PayTech Forum 2023' },
    { label: 'Winner of FINOPOLIS.365 Case Championship' },
    { label: 'Grant recipient from the Innovation Support Fund ("Student Startup")' },
    { label: 'Presented the project to top officials of the Central Bank of Russia at FINOPOLIS 2023' },
  ],
};

export const pdfContent: Record<Lang, PdfLangData> = { ru, en };
