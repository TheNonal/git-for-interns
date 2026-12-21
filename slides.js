const homeworkSteps = [
  'Склонируйте репозиторий и создайте ветку с вашей фамилией от основной ветки (<code>main</code> или <code>master</code>).',
  'Добавьте свои данные в <code>FIO.txt</code>.',
  'Создайте файл со своим именем и произвольным текстом.',
  'Проверьте <code>git status</code>, добавьте изменения в индекс и создайте коммит.',
  'Отправьте ветку в GitLab и откройте merge request в основную ветку.'
];

const quizQuestions = [
  {
    question: 'Проект уже склонирован. Как получить изменения коллег?',
    options: ['git clone', 'git pull', 'git push'],
    correct: 1,
    explanation: 'git pull получает изменения из удалённого репозитория и интегрирует их в текущую локальную ветку.'
  },
  {
    question: 'Какая команда помещает изменения в индекс?',
    options: ['git commit', 'git log', 'git add'],
    correct: 2,
    explanation: 'git add добавляет выбранную версию файла в индекс. Следующий коммит фиксирует содержимое индекса.'
  },
  {
    question: 'Вы на main. Как создать ветку feature/task-1 и перейти на неё?',
    options: ['git checkout -b feature/task-1', 'git branch feature/task-1', 'git merge feature/task-1'],
    correct: 0,
    explanation: 'git checkout -b создаёт ветку и сразу переключает на неё. Также подходит git switch -c feature/task-1.'
  },
  {
    question: 'Как в GitLab предложить изменения для слияния?',
    options: ['Создать новый репозиторий', 'Создать merge request', 'Сделать локальный коммит'],
    correct: 1,
    explanation: 'Merge request связывает исходную и целевую ветки и позволяет запустить проверки и ревью.'
  }
];

const code = lines => '<pre><code>' + lines.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;') + '</code></pre>';

const terms = rows => '<dl class="terms">' + rows.map(([term, definition]) =>
  '<div><dt>' + term + '</dt><dd>' + definition + '</dd></div>'
).join('') + '</dl>';

const screenshot = (source, alt) => '<figure class="lecture-figure">' +
  '<button class="image-zoom" type="button" aria-label="Увеличить снимок: ' + alt + '">' +
  '<img src="assets/' + source + '" alt="' + alt + '" loading="lazy">' +
  '<span>Увеличить →</span></button></figure>';

const reveal = (question, answer) => '<details class="reveal"><summary>' + question + '</summary>' + answer + '</details>';

const slides = [
  {
    title: 'Git', intro: 'Система контроля версий',
    body: '<p>Практическая лекция для стажёров.</p>'
  },
  {
    title: 'Что такое система контроля версий?',
    prompt: 'Зачем команде хранить историю изменений?',
    body: '<p>VCS (Version Control System) отслеживает изменения файлов проекта и сохраняет историю версий. Git может хранить код, текст, XML, скрипты, изображения и другие файлы.</p>' + terms([
      ['История', 'Можно посмотреть, кто и когда изменил файл, или вернуться к предыдущей версии.'],
      ['Командная работа', 'Несколько разработчиков могут независимо работать над проектом.'],
      ['CI/CD', 'Изменения могут запускать автоматические сборки и проверки.']
    ])
  },
  {
    title: 'Какие системы контроля версий бывают',
    prompt: 'Чем распределённая VCS отличается от централизованной?',
    body: terms([
      ['Централизованные', 'Единая история хранится на сервере. Примеры: CVS, Subversion (SVN), TFVC.'],
      ['Распределённые', 'Обычный клон содержит собственную историю. Можно создавать коммиты локально. Примеры: Git и Mercurial.']
    ]) + '<p>Команда, работающая с Git, также может использовать один общий удалённый репозиторий.</p>'
  },
  {
    title: 'Локальный и удалённый репозиторий',
    intro: 'Репозиторий хранит файлы проекта и историю их изменений. Локальный находится на вашем компьютере, удалённый может быть размещён в GitLab.',
    body: reveal('Как впервые получить проект?', '<p><code>git clone</code> создаёт локальную копию и обычно добавляет удалённый репозиторий <code>origin</code>.</p>') +
          reveal('Как отправить свои коммиты?', '<p><code>git push</code> отправляет коммиты в удалённый репозиторий.</p>') +
          reveal('Как получить изменения коллег?', '<p><code>git pull</code> получает изменения и интегрирует их в текущую ветку. Повторно клонировать проект не нужно.</p>')
  },
  {
    title: 'Платформы для работы с репозиториями',
    prompt: 'Git и GitLab — одно и то же?',
    body: '<p>Git — система контроля версий. GitLab, GitHub и Bitbucket размещают репозитории и дают команде инструменты для совместной работы.</p>' + terms([
      ['GitHub', 'Хостинг, pull request и проверки.'],
      ['GitLab', 'Хостинг, merge request и CI/CD. Renue использует GitLab.'],
      ['Bitbucket', 'Хостинг и pull request.']
    ])
  },
  {
    title: 'Интерфейсы для работы с Git',
    body: terms([
      ['Командная строка', 'CMD и PowerShell позволяют вводить команды напрямую.'],
      ['Графические инструменты', 'Git Extensions и GitKraken Desktop управляют репозиториями в графическом интерфейсе. GitLab позволяет работать с удалённым проектом через браузер.'],
      ['Среда разработки', 'В IntelliJ IDEA и VS Code изменения и история доступны рядом с кодом.']
    ])
  },
  {
    title: 'Git в IntelliJ IDEA: клонирование',
    intro: 'Откройте Get from VCS (Clone Repository), введите URL проекта, выберите локальную папку и нажмите Clone. Для закрытого проекта потребуется доступ.',
    body: screenshot('idea-clone.png', 'Диалог клонирования в IntelliJ IDEA с полем URL и кнопкой Clone')
  },
  {
    title: 'Git в IntelliJ IDEA: изменения и история',
    body: terms([
      ['Текущая ветка', 'Отображается в верхней панели IDE.'],
      ['Changes', 'Список изменённых файлов.'],
      ['Git Log', 'Ветки, коммиты, авторы и даты.'],
      ['Commit details', 'Файлы и изменения выбранного коммита.']
    ]) + screenshot('idea-log.png', 'Экран IntelliJ IDEA с текущей веткой, Git Log и сведениями о коммите')
  },
  {
    title: 'Git в IntelliJ IDEA: сравнение изменений',
    intro: 'Выберите коммит в Git Log и откройте нужный файл. В двухпанельном сравнении слева обычно находится старая версия, справа — новая. Заголовки панелей подскажут, какие версии открыты.',
    body: screenshot('idea-diff.png', 'Двухпанельное сравнение старой и новой версии файла в IntelliJ IDEA')
  },
  {
    title: 'Практика: подготовка локального репозитория',
    prompt: 'Какими командами проверим Git и начнём работу?',
    body: '<p>Откройте терминал в папке <code>example-project</code> с файлом <code>main.txt</code>.</p>' +
          code('git --version\ngit config --list\ngit config --global user.name "Имя Фамилия"\ngit config --global user.email "name@example.com"\ngit init -b main') +
          '<p>Укажите имя и почту, если автор коммитов ещё не настроен. <code>--global</code> меняет настройки всех ваших репозиториев. Для доступа к удалённому серверу используется отдельная авторизация.</p>'
  },
  {
    title: 'Практика: первый коммит',
    prompt: 'Почему после изменения файла недостаточно просто вызвать git commit?',
    body: '<ol class="flow"><li>Рабочая папка</li><li>Индекс (staging area)</li><li>История репозитория</li></ol>' +
          code('git status\ngit add main.txt\ngit status\ngit commit -m "initial commit"') +
          '<p>Первый <code>git status</code> покажет <em>Untracked files</em>. После <code>git add</code> файл окажется в разделе <em>Changes to be committed</em>. Коммит сохранит версию файла из индекса.</p>'
  },
  {
    title: 'Практика: изменение файла и история',
    prompt: 'Мы изменили main.txt после первого коммита. Что делать дальше?',
    body: code('git status\ngit add main.txt\ngit commit -m "edit main.txt"\ngit show\ngit log --oneline') +
          '<p><code>git show</code> покажет последний коммит и его изменения. <code>git log --oneline</code> выведет краткую историю.</p>' +
          '<a class="text-link" href="#practice">Открыть тренажёр ↓</a>'
  },
  {
    title: 'Ветки: параллельная работа команды',
    prompt: 'Как работать над задачей, не меняя основную ветку?',
    body: '<p>Ветка указывает на последний коммит линии разработки. Коммиты в <code>develop</code> сохраняются отдельно от <code>main</code> до слияния.</p>' +
          '<pre class="branch-graph" aria-label="Ветки main и develop расходятся после общего коммита"><code>●──●────●  main\n    ╲\n     ●──●  develop</code></pre>' +
          code('git checkout -b develop\ngit branch') +
          '<p>Первая команда создаёт ветку и переключает на неё. Вторая показывает локальные ветки.</p>'
  },
  {
    title: 'Слияние веток',
    prompt: 'Мы переносим изменения из develop в main. На какой ветке нужно находиться?',
    body: '<pre class="branch-graph" aria-label="Ветка develop сливается в main"><code>●──●────●────●  main\n    ╲        ╱\n     ●──────●  develop</code></pre>' +
          code('git checkout main\ngit merge develop') +
          '<p>Переключитесь на целевую ветку <code>main</code> и влейте в неё <code>develop</code>. Схема показывает merge-коммит. В последовательной истории Git может просто передвинуть указатель ветки (fast-forward).</p>'
  },
  {
    title: 'Merge request: проверка перед слиянием',
    prompt: 'Что происходит между git push и попаданием изменений в main?',
    body: terms([
      ['Merge request (MR)', 'Автор открывает запрос на перенос изменений из исходной ветки в целевую. На GitHub это pull request (PR).'],
      ['CI/CD и code review', 'Автоматические проверки и ревью коллег.'],
      ['Merge', 'После нужных проверок и approvals ответственный выполняет слияние.']
    ]) + screenshot('gitlab-mr.png', 'Пример merge request в GitLab с исходной и целевой ветками и кнопкой Merge')
  },
  {
    title: 'Конфликты при слиянии',
    prompt: 'Что делать, если два человека изменили одну и ту же строку?',
    body: code('main:      Привет, мир!\ndevelop:   Привет, Git!') +
          '<p>Если Git не может однозначно объединить изменения, он останавливает слияние. Посмотрите обе версии, согласуйте итоговую строку с командой, сохраните файл и завершите слияние.</p>'
  },
  {
    title: 'Модель ветвления Git Flow',
    intro: 'Один из вариантов организации работы с ветками. У команды могут быть свои соглашения.',
    body: terms([
      ['<code>main</code> / <code>master</code>', 'Стабильный код.'],
      ['<code>hotfix/*</code>', 'Срочные исправления от main с возвратом в main и develop.'],
      ['<code>release/*</code>', 'Подготовка релиза от develop с последующим слиянием в main и develop.'],
      ['<code>develop</code>', 'Интеграция задач.'],
      ['<code>feature/*</code>', 'Ветка отдельной задачи, которую создают от develop и вливают обратно.']
    ])
  },
  {
    title: 'Как называть ветки',
    prompt: 'Какое имя помогает понять, для какой задачи создана ветка?',
    body: terms([
      ['<code>feature/TTS-28-login</code>', 'Новая функция по задаче TTS-28.'],
      ['<code>hotfix/TTS-52-timeout</code>', 'Срочное исправление ошибки.'],
      ['<code>release/2.1.0</code>', 'Подготовка конкретного релиза.']
    ]) + '<p>Используйте латиницу, цифры и дефисы, добавляйте номер или название задачи. Ориентируйтесь на соглашения команды.</p>'
  },
  {
    title: 'Что помещать в коммит',
    prompt: 'Что лучше: один коммит на неделю или несколько небольших?',
    body: '<p>В коммит включайте одну задачу или логически завершённую часть работы. Короткое сообщение должно объяснять, что изменилось и зачем.</p>' + terms([
      ['Понятное сообщение', '<code>TTS-28 Add login validation</code>'],
      ['Сообщения без контекста', '<code>fixes</code>, <code>changes</code>, <code>update</code>']
    ])
  },
  {
    title: 'Проверим себя',
    body: quizQuestions.map(item =>
      reveal(item.question, '<p><strong>' + item.options[item.correct] + '</strong></p><p>' + item.explanation + '</p>')
    ).join('') + '<a class="text-link" href="#quiz">Пройти мини-тест ↓</a>'
  },
  {
    title: 'Практика и домашнее задание',
    intro: 'Задание: создать merge request в учебном проекте.',
    body: '<ol class="task-steps">' + homeworkSteps.map(step => '<li>' + step + '</li>').join('') +
          '</ol><a class="text-link" href="#homework">Ссылки на репозиторий и Learn Git Branching ↓</a>'
  }
];
